// One-off test call to Gemini (npm run teste:gemini). Sends a fixed prompt with no user data.
import { z } from 'zod';
import { lerConfigGemini } from './config.ts';
import { criarGeradorGemini, ErroIAG, pedirJSON } from './gemini.ts';

const { modelo } = lerConfigGemini();
const inicio = Date.now();
try {
  const r = await pedirJSON(criarGeradorGemini(), {
    rota: 'teste',
    instrucaoSistema: 'Responde apenas com JSON.',
    conteudo: 'Devolve {"estado": "ok"}.',
    esquemaJson: {
      type: 'object',
      properties: { estado: { type: 'string', enum: ['ok'] } },
      required: ['estado'],
    },
    esquema: z.object({ estado: z.literal('ok') }),
  });
  console.log(`Modelo: ${modelo}`);
  console.log(`Resposta validada: ${JSON.stringify(r)} em ${Date.now() - inicio} ms`);
} catch (e) {
  console.error(`Modelo: ${modelo}`);
  console.error(e instanceof ErroIAG ? `Falhou: ${e.motivo}` : e);
  process.exitCode = 1;
}
