// Test helpers: a fake GenAI that returns queued answers and records each request.
import type { GeradorIA, PedidoIA } from '../server/gemini.ts';

export type Passo = string | object | Error | 'pendurar';

export function geradorFalso(passos: Passo[]) {
  const pedidos: PedidoIA[] = [];
  const gerador: GeradorIA = async (pedido) => {
    pedidos.push(pedido);
    const passo = passos.shift();
    if (passo === undefined) throw new Error('Sem resposta preparada');
    if (passo === 'pendurar') {
      return new Promise<string>((_, rejeitar) =>
        pedido.signal.addEventListener('abort', () => rejeitar(new Error('aborted'))),
      );
    }
    if (passo instanceof Error) throw passo;
    return typeof passo === 'string' ? passo : JSON.stringify(passo);
  };
  return { gerador, pedidos };
}

export function erroServico(status = 503): Error {
  return Object.assign(new Error('service unavailable'), { status });
}
