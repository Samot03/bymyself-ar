// Production server (npm start, Docker): the built app and the ByMyself API on one port.
// Render sets PORT; locally it comes from .env or defaults to 3000.
import { fileURLToPath } from 'node:url';
import { criarApp } from './app.ts';
import { porta } from './config.ts';
import { criarGeradorGemini } from './gemini.ts';

const pastaEstatica = fileURLToPath(new URL('../dist', import.meta.url));
const app = criarApp({ gerador: criarGeradorGemini(), pastaEstatica });
app.listen(porta(), () => console.log(`ByMyself em http://localhost:${porta()} (app e /api)`));
