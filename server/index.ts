// Starts the ByMyself API (npm run dev:api / npm run start:api).
import { porta } from './config.ts';
import { criarApp } from './app.ts';
import { criarGeradorGemini } from './gemini.ts';

const app = criarApp({ gerador: criarGeradorGemini() });
app.listen(porta(), () => console.log(`ByMyself API em http://localhost:${porta()}/api`));
