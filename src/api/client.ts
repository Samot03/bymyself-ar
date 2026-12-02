// Client for the ByMyself API (SRS 5.1 to 5.4). The app never talks to the GenAI directly (NFR-08).
import type { BaseAnswer, ContractType, InterviewAnswer, LegalReference, RiskLevel } from '../types';

/** Network safeguard on the client; the API itself cuts each GenAI call at 20 s (NFR-10). */
export const LIMITE_CLIENTE_MS = 45_000;

export type TipoErro = 'sem_ligacao' | 'iag' | 'limite' | 'pedido' | 'interno';

const MENSAGENS: Record<TipoErro, string> = {
  sem_ligacao: 'Sem ligação à internet. As tuas respostas estão guardadas. Liga-te e tenta novamente.',
  iag: 'Não foi possível obter uma resposta. As tuas respostas estão guardadas. Tenta novamente.',
  limite: 'Fizeste demasiados pedidos. Espera um minuto e tenta novamente.',
  pedido: 'Não foi possível processar o pedido. Tenta novamente.',
  interno: 'Ocorreu um erro. Tenta novamente.',
};

/** Every failure becomes an ErroApi with a message the screens can show (RF15.2). */
export class ErroApi extends Error {
  constructor(readonly tipo: TipoErro) {
    super(MENSAGENS[tipo]);
  }
}

function estaOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * POST with JSON. Fails at once when the device goes offline (also during a pending request),
 * so the error and "Tentar novamente" appear immediately (FE2, RF15.2).
 */
async function pedir<T>(rota: string, corpo: unknown, sinalExterno?: AbortSignal): Promise<T> {
  if (estaOffline()) throw new ErroApi('sem_ligacao');
  const controlo = new AbortController();
  let motivo: TipoErro = 'iag';
  const abortar = (m: TipoErro) => {
    motivo = m;
    controlo.abort();
  };
  const aoFicarOffline = () => abortar('sem_ligacao');
  const aoAbortarFora = () => abortar('interno');
  const temporizador = setTimeout(() => abortar('iag'), LIMITE_CLIENTE_MS);
  window.addEventListener('offline', aoFicarOffline);
  sinalExterno?.addEventListener('abort', aoAbortarFora);
  try {
    let resposta: Response;
    try {
      resposta = await fetch(`/api/${rota}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
        signal: controlo.signal,
      });
    } catch {
      // aborted, or the network failed (fetch rejects with TypeError)
      throw new ErroApi(controlo.signal.aborted ? motivo : 'sem_ligacao');
    }
    if (resposta.ok) return (await resposta.json()) as T;
    if (resposta.status === 503) throw new ErroApi('iag');
    if (resposta.status === 429) throw new ErroApi('limite');
    if (resposta.status === 400) throw new ErroApi('pedido');
    throw new ErroApi('interno');
  } finally {
    clearTimeout(temporizador);
    window.removeEventListener('offline', aoFicarOffline);
    sinalExterno?.removeEventListener('abort', aoAbortarFora);
  }
}

// ---------- POST /api/entrevista/pergunta (SRS 5.1, 5.2) ----------
export interface Progresso {
  atual: number;
  maximo: number;
}
export type RespostaPergunta =
  | {
      informacaoSuficiente: false;
      clausula: string;
      pergunta: string;
      ajuda: string;
      exemplo: string;
      respostasRapidas: string[];
      progresso: Progresso;
    }
  | { informacaoSuficiente: true; progresso: Progresso };

export function pedirPergunta(
  tipoContrato: ContractType,
  respostas: Omit<InterviewAnswer, 'dateTime'>[],
  sinal?: AbortSignal,
  continuar = false, // usability test U1: the user said there are more clauses
) {
  // only masked text is sent (RF16.2); detected data types stay on the device
  const enviadas = respostas.map(({ clausula, pergunta, resposta }) => ({ clausula, pergunta, resposta }));
  return pedir<RespostaPergunta>(
    'entrevista/pergunta',
    { tipoContrato, respostas: enviadas, ...(continuar ? { continuar: true } : {}) },
    sinal,
  );
}

// ---------- POST /api/relatorio (SRS 5.3) ----------
export interface ClausulaRelatorio {
  titulo: string;
  nivel: RiskLevel;
  explicacao: string;
  referencia: LegalReference | null;
  respostasBase: BaseAnswer[];
  sugestoesReavaliacao: string[];
}

/** Answers are grouped by the clause each question named (decision D; SRS 5.3 "answers per clause"). */
export function agruparPorClausula(respostas: Pick<InterviewAnswer, 'clausula' | 'pergunta' | 'resposta'>[]) {
  const grupos = new Map<string, { clausula: string; respostas: BaseAnswer[] }>();
  for (const r of respostas) {
    const chave = r.clausula.trim().toLowerCase();
    if (!grupos.has(chave)) grupos.set(chave, { clausula: r.clausula.trim(), respostas: [] });
    grupos.get(chave)!.respostas.push({ pergunta: r.pergunta, resposta: r.resposta });
  }
  return [...grupos.values()];
}

export function pedirRelatorio(tipoContrato: ContractType, respostas: InterviewAnswer[], sinal?: AbortSignal) {
  return pedir<{ clausulas: ClausulaRelatorio[] }>(
    'relatorio',
    { tipoContrato, clausulas: agruparPorClausula(respostas) },
    sinal,
  );
}

// ---------- POST /api/relatorio/reavaliar (SRS 5.4) ----------
export interface RespostaReavaliacao {
  titulo: string;
  nivel: RiskLevel;
  explicacao: string;
  referencia: LegalReference | null;
}

export function pedirReavaliacao(
  dados: {
    tipoContrato: ContractType;
    clausula: { titulo: string; nivel: RiskLevel; explicacao: string };
    respostasOriginais: BaseAnswer[];
    informacaoAdicional: string;
  },
  sinal?: AbortSignal,
) {
  return pedir<RespostaReavaliacao>('relatorio/reavaliar', dados, sinal);
}

// ---------- POST /api/traducao (SRS 5.5) ----------
export type RespostaTraducao =
  | { recusado: true } // R09: the text is not a contract clause
  | {
      recusado: false;
      nivel: RiskLevel;
      explicacao: string;
      referencia: LegalReference | null;
      resolucao: string;
    };

/** RF10: the text must already be masked (RF16.2); the result is never saved (SRS 5.5). */
export function pedirTraducao(tipoContrato: ContractType, texto: string, sinal?: AbortSignal) {
  return pedir<RespostaTraducao>('traducao', { tipoContrato, texto }, sinal);
}

// ---------- POST /api/minuta (SRS 5.6) ----------
export type FormatoMinuta = 'email' | 'mensagem';

export interface RespostaMinuta {
  formato: FormatoMinuta;
  assunto?: string; // email only
  corpo: string;
}

/** RF12.1: only the selected clauses and the format are sent; the draft is never saved or sent (NFR-23, DC-15). */
export function pedirMinuta(
  dados: {
    tipoContrato: ContractType;
    formato: FormatoMinuta;
    clausulas: { titulo: string; nivel: RiskLevel; explicacao: string; referenciaId: string }[];
  },
  sinal?: AbortSignal,
) {
  return pedir<RespostaMinuta>('minuta', dados, sinal);
}

// ---------- Display helpers ----------
export const ROTULO_NIVEL: Record<RiskLevel, string> = {
  vermelho: 'Muito grave',
  amarelo: 'Problema leve',
  verde: 'Seguro',
  sem_fundamento: 'Sem fundamento suficiente',
};

/** "Código Civil (…), artigo 1076.º (Antecipação de rendas)", or a note when there is none (RF06, RF07). */
export function formatarReferencia(ref: LegalReference | null): string {
  return ref ? `${ref.diploma}, artigo ${ref.artigo} (${ref.epigrafe})` : 'Sem referência na base legal';
}
