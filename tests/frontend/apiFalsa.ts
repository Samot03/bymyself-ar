// Fake ByMyself API for frontend tests: replaces fetch and records every request body.
import { vi } from 'vitest';

export type RespostaFalsa = { status?: number; body?: unknown } | 'rede' | 'pendurar';

export interface Chamada {
  rota: string;
  corpo: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export function apiFalsa(rotas: Record<string, RespostaFalsa[]>) {
  const chamadas: Chamada[] = [];
  const fetchFalso = vi.fn(async (url: string, init: RequestInit) => {
    const rota = url.replace(/^\/api\//, '');
    chamadas.push({ rota, corpo: JSON.parse(String(init.body)) });
    const r = rotas[rota]?.shift();
    if (!r) throw new Error(`Sem resposta preparada para ${rota}`);
    if (r === 'rede') throw new TypeError('Failed to fetch');
    if (r === 'pendurar') {
      return new Promise<never>((_, rejeitar) =>
        init.signal?.addEventListener('abort', () => rejeitar(new DOMException('Aborted', 'AbortError'))),
      );
    }
    const status = r.status ?? 200;
    return { ok: status < 400, status, json: async () => r.body ?? {} } as Response;
  });
  vi.stubGlobal('fetch', fetchFalso);
  return { chamadas, fetchFalso };
}

export const pergunta = (clausula: string, texto: string, extra: object = {}) => ({
  body: {
    informacaoSuficiente: false,
    clausula,
    pergunta: texto,
    ajuda: `Explicação simples sobre ${clausula.toLowerCase()}.`,
    exemplo: `Exemplo sobre ${clausula.toLowerCase()}.`,
    respostasRapidas: ['Não sei'],
    progresso: { atual: 1, maximo: 12 },
    ...extra,
  },
});

export const fim = { body: { informacaoSuficiente: true, progresso: { atual: 2, maximo: 12 } } };

export const REF_1076 = {
  id: 'CC-1076',
  diploma: 'Código Civil (Decreto-Lei n.º 47344/66, de 25 de novembro)',
  artigo: '1076.º',
  epigrafe: 'Antecipação de rendas',
};

export const relatorio = {
  body: {
    clausulas: [
      {
        titulo: 'Antecipação de rendas',
        nivel: 'vermelho',
        explicacao: 'Só podem ser pedidas até duas rendas adiantadas.',
        referencia: REF_1076,
        respostasBase: [{ pergunta: 'Quantas rendas pediram adiantadas?', resposta: 'Pediram 4 rendas' }],
        sugestoesReavaliacao: ['O senhorio aceitou pedir só 2 rendas'],
      },
      {
        titulo: 'Arrecadação',
        nivel: 'sem_fundamento',
        explicacao: 'A base legal disponível não permite classificar esta cláusula com segurança.',
        referencia: null,
        respostasBase: [{ pergunta: 'Tens arrecadação?', resposta: 'A combinar' }],
        sugestoesReavaliacao: [],
      },
    ],
  },
};
