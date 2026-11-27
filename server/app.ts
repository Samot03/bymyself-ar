// Express app for the ByMyself API.
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { LIMITE_PEDIDOS_POR_MINUTO } from './config.ts';
import { ErroIAG, type GeradorIA } from './gemini.ts';
import { criarRotas, ERRO_IAG, ERRO_PEDIDO } from './rotas.ts';

export interface OpcoesApp {
  gerador: GeradorIA;
  timeoutMs?: number; // default 20 s (NFR-10); shorter only in tests
  limitePorMinuto?: number;
}

export function criarApp({ gerador, timeoutMs, limitePorMinuto = LIMITE_PEDIDOS_POR_MINUTO }: OpcoesApp) {
  const app = express();
  app.disable('x-powered-by');
  // Render runs the app behind one proxy: use the client IP from X-Forwarded-For, not the proxy's (NFR-19).
  app.set('trust proxy', 1);

  // NFR-19, R07: 30 requests per minute per client IP.
  const limite = rateLimit({
    windowMs: 60_000,
    limit: limitePorMinuto,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ erro: 'LIMITE_PEDIDOS', mensagem: 'Fizeste demasiados pedidos. Espera um minuto e tenta novamente.' }),
  });

  app.use('/api', limite, express.json({ limit: '64kb' }), criarRotas(gerador, timeoutMs));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((erro: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (erro instanceof ErroIAG) return res.status(503).json(ERRO_IAG); // SRS 5.2 to 5.6
    const tipo = (erro as { type?: string })?.type;
    if (tipo === 'entity.parse.failed' || tipo === 'entity.too.large') return res.status(400).json(ERRO_PEDIDO);
    console.error('[api] erro interno:', (erro as Error)?.name ?? 'desconhecido'); // no user content (NFR-20)
    res.status(500).json({ erro: 'ERRO_INTERNO', mensagem: 'Ocorreu um erro. Tenta novamente.' });
  });

  return app;
}
