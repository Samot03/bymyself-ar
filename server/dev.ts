// Development server (npm run dev): the API and the Vite dev server (with hot reload) on one port.
import { createServer } from 'vite';
import { criarApp } from './app.ts';
import { porta } from './config.ts';
import { criarGeradorGemini } from './gemini.ts';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
const app = criarApp({ gerador: criarGeradorGemini(), antesDoErro: (a) => a.use(vite.middlewares) });
app.listen(porta(), () => console.log(`ByMyself (desenvolvimento) em http://localhost:${porta()}`));
