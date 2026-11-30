// Express app: the ByMyself API and, in production, the built app on the same port (single container).
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { LIMITE_PEDIDOS_POR_MINUTO } from './config.ts';
import { ErroIAG, type GeradorIA } from './gemini.ts';
import { criarRotas, ERRO_IAG, ERRO_PEDIDO } from './rotas.ts';

export interface OpcoesApp {
  gerador: GeradorIA;
  timeoutMs?: number; // default 20 s (NFR-10); shorter only in tests
  limitePorMinuto?: number;
  /** Folder with the production build (dist/). When set, Express serves the app too. */
  pastaEstatica?: string;
  /** Extra middleware added before the error handler (development: the Vite dev server). */
  antesDoErro?: (app: Express) => void;
}

export function criarApp({ gerador, timeoutMs, limitePorMinuto = LIMITE_PEDIDOS_POR_MINUTO, pastaEstatica, antesDoErro }: OpcoesApp) {
  const app = express();
  app.disable('x-powered-by');
  // Render runs the app behind one proxy: use the client IP from X-Forwarded-For, not the proxy's (NFR-19).
  app.set('trust proxy', 1);

  // Health check for Render: no GenAI call, no user data, not rate-limited.
  app.get('/api/saude', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ estado: 'ok' });
  });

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
  // Unknown API paths get a JSON 404, never the app page.
  app.use('/api', (_req, res) => {
    res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Pedido desconhecido.' });
  });

  if (pastaEstatica) {
    const indice = path.join(pastaEstatica, 'index.html');
    // Hashed build files can be cached for a long time; index.html and sw.js must always be revalidated
    // so a new deploy reaches users (the service worker also fetches index.html network-first).
    app.use(
      express.static(pastaEstatica, {
        index: false,
        setHeaders: (res, ficheiro) => {
          const nome = path.basename(ficheiro);
          if (nome === 'index.html' || nome === 'sw.js') res.setHeader('Cache-Control', 'no-cache');
          else if (ficheiro.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      }),
    );
    // The app has no URL routes of its own: any other GET returns the app page.
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(indice);
    });
  }

  antesDoErro?.(app);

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
