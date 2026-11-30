// Calls to the GenAI API (SRS 4.2, 4.3; NFR-07, NFR-10, NFR-20).
import { GoogleGenAI } from '@google/genai';
import type { z } from 'zod';
import { falhaIAGSimulada, lerConfigGemini, TIMEOUT_IAG_MS } from './config.ts';

export interface PedidoIA {
  instrucaoSistema: string;
  conteudo: string;
  esquemaJson: object;
  signal: AbortSignal;
}

/** Sends one request to the model and returns the raw text of its answer. */
export type GeradorIA = (pedido: PedidoIA) => Promise<string>;

export type MotivoFalha = 'timeout' | 'servico' | 'formato' | 'simulado';

/** Every GenAI failure reaches the client as GENAI_UNAVAILABLE (SRS 5.2 to 5.6). */
export class ErroIAG extends Error {
  readonly codigo = 'GENAI_UNAVAILABLE';
  constructor(readonly motivo: MotivoFalha) {
    super(`Falha da IAG: ${motivo}`);
  }
}

export function criarGeradorGemini(): GeradorIA {
  const { apiKey, modelo } = lerConfigGemini();
  const ai = new GoogleGenAI({ apiKey });
  return async ({ instrucaoSistema, conteudo, esquemaJson, signal }) => {
    const resposta = await ai.models.generateContent({
      model: modelo,
      contents: conteudo,
      config: {
        systemInstruction: instrucaoSistema,
        responseMimeType: 'application/json',
        responseJsonSchema: esquemaJson,
        abortSignal: signal,
      },
    });
    return resposta.text ?? '';
  };
}

class Timeout extends Error {}

function comTimeout<T>(executar: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const controlo = new AbortController();
  let temporizador: ReturnType<typeof setTimeout>;
  const limite = new Promise<never>((_, rejeitar) => {
    temporizador = setTimeout(() => {
      controlo.abort();
      rejeitar(new Timeout());
    }, ms);
  });
  return Promise.race([executar(controlo.signal), limite]).finally(() => clearTimeout(temporizador));
}

export interface OpcoesPedido<T> {
  rota: string; // only used in error logs
  instrucaoSistema: string;
  conteudo: string;
  esquemaJson: object;
  esquema: z.ZodType<T>;
  timeoutMs?: number;
}

/**
 * Asks the model for JSON and validates it against the schema before use (NFR-07).
 * - 20 s per call; a timeout fails at once, with no retry (NFR-10).
 * - Invalid JSON or a service error: at most 1 automatic retry (NFR-10, SRS 4.3).
 * - SIMULAR_FALHA_IAG=true fails without calling the model (RF15.2).
 * Logs never include user content (NFR-12, NFR-20).
 */
export async function pedirJSON<T>(gerador: GeradorIA, op: OpcoesPedido<T>): Promise<T> {
  if (falhaIAGSimulada()) {
    console.error(`[api] ${op.rota}: falha da IAG simulada (SIMULAR_FALHA_IAG)`);
    throw new ErroIAG('simulado');
  }
  const ms = op.timeoutMs ?? TIMEOUT_IAG_MS;
  let ultimoMotivo: MotivoFalha = 'servico';
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    let texto: string;
    try {
      texto = await comTimeout(
        (signal) =>
          gerador({ instrucaoSistema: op.instrucaoSistema, conteudo: op.conteudo, esquemaJson: op.esquemaJson, signal }),
        ms,
      );
    } catch (e) {
      if (e instanceof Timeout) {
        console.error(`[api] ${op.rota}: timeout da IAG (${ms} ms), tentativa ${tentativa}`);
        throw new ErroIAG('timeout');
      }
      const estado = (e as { status?: number })?.status;
      console.error(`[api] ${op.rota}: erro do serviço de IAG${estado ? ` (HTTP ${estado})` : ''}, tentativa ${tentativa}`);
      ultimoMotivo = 'servico';
      continue;
    }
    let dados: unknown;
    try {
      dados = JSON.parse(texto);
    } catch {
      console.error(`[api] ${op.rota}: resposta da IAG não é JSON, tentativa ${tentativa}`);
      ultimoMotivo = 'formato';
      continue;
    }
    const r = op.esquema.safeParse(dados);
    if (r.success) return r.data;
    console.error(`[api] ${op.rota}: resposta da IAG fora do formato (${r.error.issues.length} problemas), tentativa ${tentativa}`);
    ultimoMotivo = 'formato';
  }
  throw new ErroIAG(ultimoMotivo);
}
