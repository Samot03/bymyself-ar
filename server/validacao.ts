// Validation of requests and of GenAI responses (NFR-07, SRS 4.2, 4.3).
import { z } from 'zod';
import {
  existeExcerto,
  obterReferencia,
  referenciaValida,
  TIPOS_CONTRATO,
  type Referencia,
  type TipoContrato,
} from './baseLegal.ts';

export const NIVEIS = ['verde', 'amarelo', 'vermelho', 'sem_fundamento'] as const; // RN06, DC-08
export type Nivel = (typeof NIVEIS)[number];
const NIVEIS_CLASSIFICADOS: readonly string[] = ['verde', 'amarelo', 'vermelho'];

export const MAX_PERGUNTAS = 12; // RNF08, NFR-06, DC-04
export const MAX_CARATERES_TEXTO = 1000; // RNF08, NFR-06, DC-05
export const MAX_PALAVRAS_PERGUNTA = 30; // RNF04, NFR-03
export const LIMITES_MINUTA = { email: 2000, mensagem: 700, assunto: 150 }; // NFR-25, DC-14

/** Explanation used when a classification is replaced by "sem fundamento suficiente" (RF07). */
export const EXPLICACAO_SEM_FUNDAMENTO =
  'A base legal disponível não permite classificar esta cláusula com segurança.';

// ---------- Requests from the app ----------

const tipoContrato = z.enum(TIPOS_CONTRATO);
const textoUtilizador = z.string().trim().min(1).max(MAX_CARATERES_TEXTO); // DC-05
const nomeClausula = z.string().trim().min(1).max(100); // data dictionary: title 1 to 100
const textoGerado = z.string().trim().min(1).max(2000);
const nivel = z.enum(NIVEIS);

const respostaEntrevista = z.object({
  clausula: nomeClausula,
  pergunta: z.string().trim().min(1).max(500),
  resposta: textoUtilizador,
});

export const pedidoPergunta = z.object({
  tipoContrato,
  respostas: z.array(respostaEntrevista).max(MAX_PERGUNTAS),
  // usability test U1: the user said there are more clauses, so the interview must go on
  continuar: z.boolean().optional(),
});

export const pedidoRelatorio = z
  .object({
    tipoContrato,
    clausulas: z
      .array(
        z.object({
          clausula: nomeClausula,
          respostas: z.array(respostaEntrevista.omit({ clausula: true })).min(1),
        }),
      )
      .min(1),
  })
  .superRefine((p, ctx) => {
    const total = p.clausulas.reduce((n, c) => n + c.respostas.length, 0);
    if (total > MAX_PERGUNTAS) ctx.addIssue({ code: 'custom', message: `No máximo ${MAX_PERGUNTAS} respostas` });
    const nomes = p.clausulas.map((c) => c.clausula.toLowerCase());
    if (new Set(nomes).size !== nomes.length) ctx.addIssue({ code: 'custom', message: 'Cláusulas repetidas' });
  });

export const pedidoReavaliacao = z.object({
  tipoContrato,
  clausula: z.object({ titulo: nomeClausula, nivel, explicacao: textoGerado }),
  // the answers the clause was based on (RF08); a clause can rest on more than one answer
  respostasOriginais: z.array(respostaEntrevista.omit({ clausula: true })).min(1).max(MAX_PERGUNTAS),
  informacaoAdicional: textoUtilizador,
});

export const pedidoTraducao = z.object({ tipoContrato, texto: textoUtilizador });

export const pedidoMinuta = z
  .object({
    tipoContrato,
    formato: z.enum(['email', 'mensagem']), // RF11.2
    clausulas: z
      .array(z.object({ titulo: nomeClausula, nivel, explicacao: textoGerado, referenciaId: z.string() }))
      .min(1) // RN-05, DC-13
      .max(MAX_PERGUNTAS),
  })
  .superRefine((p, ctx) => {
    // RF11.1, RN-05, DC-13: only vermelho and amarelo clauses enter a draft.
    // SRS 5.6 checkReferences; NFR-21: every clause in a draft cites its legal reference. DC-09, RN-08.
    p.clausulas.forEach((c, i) => {
      if (c.nivel !== 'vermelho' && c.nivel !== 'amarelo')
        ctx.addIssue({ code: 'custom', path: ['clausulas', i, 'nivel'], message: 'Só cláusulas vermelhas ou amarelas entram na minuta' });
      else if (!referenciaValida(c.referenciaId, p.tipoContrato))
        ctx.addIssue({ code: 'custom', path: ['clausulas', i, 'referenciaId'], message: 'Referência legal inexistente' });
    });
  });

export type PedidoPergunta = z.infer<typeof pedidoPergunta>;
export type PedidoRelatorio = z.infer<typeof pedidoRelatorio>;
export type PedidoReavaliacao = z.infer<typeof pedidoReavaliacao>;
export type PedidoTraducao = z.infer<typeof pedidoTraducao>;
export type PedidoMinuta = z.infer<typeof pedidoMinuta>;

// ---------- Responses from the GenAI (structure checked before use, NFR-07) ----------

export function contarPalavras(texto: string): number {
  return texto.trim().split(/\s+/).filter(Boolean).length;
}

export const respostaIAPergunta = z
  .object({
    informacaoSuficiente: z.boolean(),
    clausula: z.string(),
    pergunta: z.string(),
    ajuda: z.string(),
    exemplo: z.string(),
    respostasRapidas: z.array(z.string().trim().min(1)),
  })
  .superRefine((r, ctx) => {
    if (r.informacaoSuficiente) return;
    if (!r.pergunta.trim()) ctx.addIssue({ code: 'custom', message: 'Pergunta vazia' });
    if (contarPalavras(r.pergunta) > MAX_PALAVRAS_PERGUNTA)
      ctx.addIssue({ code: 'custom', message: `Pergunta com mais de ${MAX_PALAVRAS_PERGUNTA} palavras` });
    if (!r.clausula.trim() || r.clausula.trim().length > 100) ctx.addIssue({ code: 'custom', message: 'Cláusula inválida' });
    if (!r.ajuda.trim() || !r.exemplo.trim()) ctx.addIssue({ code: 'custom', message: 'Ajuda ou exemplo em falta' });
  });

// The level is read as free text on purpose: an unknown level is not a format error,
// it turns the clause into sem_fundamento (SRS 5.3 note, RF07).
const classificacaoIA = z.object({
  nivel: z.string(),
  explicacao: z.string(),
  referenciaId: z.string(),
});

/**
 * H1: a classified clause (verde, amarelo, vermelho) must explain itself. A sem_fundamento clause may come
 * back with an empty explanation; it then gets EXPLICACAO_SEM_FUNDAMENTO instead of failing (RF07).
 */
function exigirExplicacao(r: { nivel: string; explicacao: string }, ctx: z.RefinementCtx) {
  if (NIVEIS_CLASSIFICADOS.includes(r.nivel) && !r.explicacao.trim())
    ctx.addIssue({ code: 'custom', message: 'Explicação vazia numa cláusula classificada' });
}

export const MAX_SUGESTOES = 3;
export const MAX_CARATERES_SUGESTAO = 120;

export const respostaIAClassificacao = classificacaoIA.superRefine(exigirExplicacao);
export const respostaIARelatorio = z.object({
  clausulas: z.array(
    classificacaoIA.extend({
      clausula: z.string(),
      // PRD 7 "AI-suggested actions": information the user could add when re-evaluating (RF09.1)
      sugestoesReavaliacao: z.array(z.string().trim().min(1).max(MAX_CARATERES_SUGESTAO)).max(MAX_SUGESTOES),
    }).superRefine(exigirExplicacao),
  ),
});

/** Suggestions only make sense for amarelo and vermelho clauses; other levels get none. */
export function sugestoesPara(nivelFinal: Nivel, sugestoes: string[]): string[] {
  return nivelFinal === 'amarelo' || nivelFinal === 'vermelho'
    ? sugestoes.map((s) => substituirIdsInternos(s.trim()))
    : [];
}
// R09: "clausulaContrato" says whether the text is a contract clause at all; when it is not, the
// other fields are ignored and the request is refused (decision A).
export const respostaIATraducao = z
  .object({
    clausulaContrato: z.boolean(),
    nivel: z.string(),
    explicacao: z.string(),
    referenciaId: z.string(),
    resolucao: z.string(),
  })
  .superRefine((r, ctx) => {
    if (!r.clausulaContrato) return;
    // H1: only a classified clause must bring its own explanation and resolution; for sem_fundamento
    // the server fills them in (EXPLICACAO_SEM_FUNDAMENTO, resolucaoSemFundamento) instead of failing.
    exigirExplicacao(r, ctx);
    if (NIVEIS_CLASSIFICADOS.includes(r.nivel) && !r.resolucao.trim())
      ctx.addIssue({ code: 'custom', message: 'Resolução vazia numa cláusula classificada' });
  });

/** H1, RF10: possible resolution when the legal base does not cover the clause and the model gave none. */
export function resolucaoSemFundamento(tipo: TipoContrato): string {
  return `Pede ao ${tipo === 'arrendamento' ? 'senhorio' : 'empregador'} que explique esta cláusula por escrito antes de assinar.`;
}

const NOME_DIPLOMA: Record<string, string> = { CC: 'Código Civil', CT: 'Código do Trabalho' };

/**
 * RF05, RF06: internal ids (CC-1076, CT-112) are for "referenciaId" only. In texts for the user they are
 * replaced by the readable reference, e.g. "artigo 1076.º do Código Civil". A preceding "artigo" is absorbed
 * so it is not repeated. An id that is not in the legal base becomes "a base legal" (no invented article).
 */
export function substituirIdsInternos(texto: string): string {
  return texto.replace(
    /\b(os?\s+)?(?:artigos?\s+)?(CC|CT)-(\d+)\b/gi,
    (_, artigoDefinido: string | undefined, prefixo: string, numero: string) => {
      const id = `${prefixo.toUpperCase()}-${numero}`;
      if (!existeExcerto(id)) return 'a base legal'; // "o artigo CC-9999" -> "a base legal"
      return `${artigoDefinido ?? ''}artigo ${obterReferencia(id).artigo} do ${NOME_DIPLOMA[prefixo.toUpperCase()]}`;
    },
  );
}

export interface Classificacao {
  nivel: Nivel;
  explicacao: string;
  referencia: Referencia | null;
}

/**
 * RF07, RNF06, NFR-04, DC-09, DC-10, RN-08: a clause keeps its level only if the level is
 * verde/amarelo/vermelho and the reference exists in the legal base for the same contract type.
 * Otherwise it becomes sem_fundamento, with no reference.
 */
export function normalizarClassificacao(
  c: { nivel: string; explicacao: string; referenciaId: string },
  tipo: TipoContrato,
): Classificacao {
  const nivelValido = NIVEIS_CLASSIFICADOS.includes(c.nivel);
  if (nivelValido && referenciaValida(c.referenciaId, tipo)) {
    return {
      nivel: c.nivel as Nivel,
      explicacao: substituirIdsInternos(c.explicacao.trim()),
      referencia: obterReferencia(c.referenciaId),
    };
  }
  if (c.nivel === 'sem_fundamento') {
    const explicacao = c.explicacao.trim();
    return {
      nivel: 'sem_fundamento',
      explicacao: explicacao ? substituirIdsInternos(explicacao) : EXPLICACAO_SEM_FUNDAMENTO, // H1
      referencia: null,
    };
  }
  // invalid level or hallucinated reference: the model's explanation may rely on it, so it is not used
  return { nivel: 'sem_fundamento', explicacao: EXPLICACAO_SEM_FUNDAMENTO, referencia: null };
}

/** Draft checks (NFR-21, NFR-24, NFR-25, DC-14). Built per request because it depends on the selection. */
export function esquemaRespostaMinuta(formato: 'email' | 'mensagem', artigosSelecionados: string[]) {
  // ids are replaced before the checks, so "CC-1076" counts as citing "1076.º" (NFR-21)
  return z.object({
    assunto: z.string().transform(substituirIdsInternos),
    corpo: z.string().trim().min(1).transform(substituirIdsInternos),
  }).superRefine((r, ctx) => {
    if (r.corpo.length > LIMITES_MINUTA[formato])
      ctx.addIssue({ code: 'custom', message: `Corpo com mais de ${LIMITES_MINUTA[formato]} carateres` });
    if (formato === 'email' && (!r.assunto.trim() || r.assunto.trim().length > LIMITES_MINUTA.assunto))
      ctx.addIssue({ code: 'custom', message: 'Assunto inválido' });
    if (/\bilega(l|is|lidade|lmente)\b/i.test(`${r.assunto} ${r.corpo}`))
      ctx.addIssue({ code: 'custom', message: 'A minuta não pode afirmar que uma cláusula é ilegal' });
    const citados = [...r.corpo.matchAll(/\bartigos?\s+(\d+)\.º/gi)].map((m) => `${m[1]}.º`);
    if (citados.some((a) => !artigosSelecionados.includes(a)))
      ctx.addIssue({ code: 'custom', message: 'Cita artigos fora das cláusulas selecionadas' });
    if (artigosSelecionados.some((a) => !r.corpo.includes(a)))
      ctx.addIssue({ code: 'custom', message: 'Falta a referência legal de uma cláusula selecionada' });
  });
}

/** Reads a request body; returns the parsed data or null (the route answers 400). */
export function lerPedido<T>(esquema: z.ZodType<T>, corpo: unknown): { ok: true; dados: T } | { ok: false } {
  const r = esquema.safeParse(corpo);
  return r.success ? { ok: true, dados: r.data } : { ok: false };
}
