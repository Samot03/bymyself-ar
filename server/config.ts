// Server configuration read from .env (NFR-08: the Gemini key exists only on the server).
import 'dotenv/config';

export const TIMEOUT_IAG_MS = 20_000; // NFR-10, SRS 4.3
export const LIMITE_PEDIDOS_POR_MINUTO = 30; // NFR-19

export function lerConfigGemini(): { apiKey: string; modelo: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelo = process.env.GEMINI_MODEL?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY em falta no .env');
  if (!modelo) throw new Error('GEMINI_MODEL em falta no .env');
  return { apiKey, modelo };
}

// Read on every request so the failure simulation can be switched without code changes (RF15.2 demo).
export function falhaIAGSimulada(): boolean {
  return process.env.SIMULAR_FALHA_IAG?.trim().toLowerCase() === 'true';
}

export function porta(): number {
  const p = Number(process.env.PORT);
  return Number.isInteger(p) && p > 0 ? p : 3000;
}
