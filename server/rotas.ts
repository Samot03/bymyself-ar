// ByMyself API routes, following the sequence diagrams in docs/srs.md (section 5, DS1 to DS6).
// Nothing is stored and no user content is logged (RNF03, NFR-12, NFR-20).
import { Router, type NextFunction, type Request, type Response } from 'express';
import { obterExcertos } from './baseLegal.ts';
import {
  contextoMinuta,
  contextoPergunta,
  contextoReavaliacao,
  contextoRelatorio,
  contextoTraducao,
} from './contexto.ts';
import { pedirJSON, type GeradorIA } from './gemini.ts';
import {
  esquemaRespostaMinuta,
  lerPedido,
  MAX_PERGUNTAS,
  normalizarClassificacao,
  pedidoMinuta,
  pedidoPergunta,
  pedidoReavaliacao,
  pedidoRelatorio,
  pedidoTraducao,
  respostaIAClassificacao,
  respostaIAPergunta,
  respostaIARelatorio,
  resolucaoSemFundamento,
  respostaIATraducao,
  substituirIdsInternos,
  sugestoesPara,
} from './validacao.ts';

export const ERRO_PEDIDO = { erro: 'PEDIDO_INVALIDO', mensagem: 'O pedido não é válido.' };
export const ERRO_IAG = {
  erro: 'GENAI_UNAVAILABLE',
  mensagem: 'Não foi possível obter uma resposta. Tenta novamente.',
};

type Handler = (req: Request, res: Response) => Promise<unknown>;
const assincrono = (h: Handler) => (req: Request, res: Response, next: NextFunction) => h(req, res).catch(next);

export function criarRotas(gerador: GeradorIA, timeoutMs?: number): Router {
  const rotas = Router();

  // SRS 5.1 / 5.2 — UC-002, UC-003: next interview question (RF02, RF03.2, RNF04, RNF08)
  rotas.post(
    '/entrevista/pergunta',
    assincrono(async (req, res) => {
      const p = lerPedido(pedidoPergunta, req.body);
      if (!p.ok) return res.status(400).json(ERRO_PEDIDO);
      const { tipoContrato, respostas, continuar = false } = p.dados;
      const maximo = MAX_PERGUNTAS;
      if (respostas.length >= maximo) {
        // limit of 12 questions reached: no GenAI call (NFR-06)
        return res.json({ informacaoSuficiente: true, progresso: { atual: maximo, maximo } });
      }
      // The first question is always required; so is the next one when the user said there are more clauses (U1).
      const esquema = respostaIAPergunta.refine((r) => (respostas.length > 0 && !continuar) || !r.informacaoSuficiente, {
        message: 'É obrigatória uma pergunta',
      });
      const r = await pedirJSON(gerador, {
        rota: 'entrevista/pergunta',
        ...contextoPergunta(tipoContrato, respostas, continuar),
        esquema,
        timeoutMs,
      });
      if (r.informacaoSuficiente) {
        return res.json({ informacaoSuficiente: true, progresso: { atual: respostas.length, maximo } });
      }
      res.json({
        informacaoSuficiente: false,
        clausula: r.clausula.trim(),
        pergunta: r.pergunta.trim(),
        ajuda: r.ajuda.trim(),
        exemplo: r.exemplo.trim(),
        respostasRapidas: r.respostasRapidas.map((s) => s.trim()),
        progresso: { atual: respostas.length + 1, maximo },
      });
    }),
  );

  // SRS 5.3 — UC-004: risk report (RF04 to RF08)
  rotas.post(
    '/relatorio',
    assincrono(async (req, res) => {
      const p = lerPedido(pedidoRelatorio, req.body);
      if (!p.ok) return res.status(400).json(ERRO_PEDIDO);
      const { tipoContrato, clausulas } = p.dados;
      const esquema = respostaIARelatorio.refine((r) => r.clausulas.length === clausulas.length, {
        message: 'Número de cláusulas diferente do pedido',
      });
      const r = await pedirJSON(gerador, { rota: 'relatorio', ...contextoRelatorio(tipoContrato, clausulas), esquema, timeoutMs });
      res.json({
        clausulas: clausulas.map((c, i) => {
          const classificacao = normalizarClassificacao(r.clausulas[i], tipoContrato);
          return {
            titulo: c.clausula, // the title comes from the request, not from the model
            ...classificacao,
            respostasBase: c.respostas, // RF08
            sugestoesReavaliacao: sugestoesPara(classificacao.nivel, r.clausulas[i].sugestoesReavaliacao),
          };
        }),
      });
    }),
  );

  // SRS 5.4 — UC-004 FA1: re-evaluate one clause (RF09.1)
  rotas.post(
    '/relatorio/reavaliar',
    assincrono(async (req, res) => {
      const p = lerPedido(pedidoReavaliacao, req.body);
      if (!p.ok) return res.status(400).json(ERRO_PEDIDO);
      const { tipoContrato, clausula, respostasOriginais, informacaoAdicional } = p.dados;
      const r = await pedirJSON(gerador, {
        rota: 'relatorio/reavaliar',
        ...contextoReavaliacao(tipoContrato, { clausula, respostasOriginais, informacaoAdicional }),
        esquema: respostaIAClassificacao,
        timeoutMs,
      });
      res.json({ titulo: clausula.titulo, ...normalizarClassificacao(r, tipoContrato) });
    }),
  );

  // SRS 5.5 — UC-005: translate one clause (RF10); the result is not saved
  rotas.post(
    '/traducao',
    assincrono(async (req, res) => {
      const p = lerPedido(pedidoTraducao, req.body);
      if (!p.ok) return res.status(400).json(ERRO_PEDIDO);
      const { tipoContrato, texto } = p.dados;
      const r = await pedirJSON(gerador, {
        rota: 'traducao',
        ...contextoTraducao(tipoContrato, texto),
        esquema: respostaIATraducao,
        timeoutMs,
      });
      // R09, NFR-09: text that is not a contract clause is refused, with no level or reference
      if (!r.clausulaContrato) return res.json({ recusado: true });
      const classificacao = normalizarClassificacao(r, tipoContrato);
      const resolucao = r.resolucao.trim();
      res.json({
        recusado: false,
        ...classificacao,
        // H1: a clause the legal base does not cover still gets a possible resolution
        resolucao: resolucao ? substituirIdsInternos(resolucao) : resolucaoSemFundamento(tipoContrato),
      });
    }),
  );

  // SRS 5.6 — UC-006: draft (RF12.1, NFR-21 to NFR-25); never stored or sent (DC-15, NFR-23)
  rotas.post(
    '/minuta',
    assincrono(async (req, res) => {
      const p = lerPedido(pedidoMinuta, req.body); // includes checkReferences (400 if any is invalid)
      if (!p.ok) return res.status(400).json(ERRO_PEDIDO);
      const { tipoContrato, formato, clausulas } = p.dados;
      const ids = new Set(clausulas.map((c) => c.referenciaId));
      const excertos = obterExcertos(tipoContrato).filter((e) => ids.has(e.id));
      const r = await pedirJSON(gerador, {
        rota: 'minuta',
        ...contextoMinuta(tipoContrato, formato, clausulas, excertos),
        esquema: esquemaRespostaMinuta(formato, excertos.map((e) => e.artigo)),
        timeoutMs,
      });
      res.json(formato === 'email' ? { formato, assunto: r.assunto.trim(), corpo: r.corpo.trim() } : { formato, corpo: r.corpo.trim() });
    }),
  );

  return rotas;
}
