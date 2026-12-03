// Legal base (data/base-legal.json): DR-03, DC-03, RN04, RD-04, RD-08.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const TIPOS_CONTRATO = ['arrendamento', 'trabalho'] as const;
export type TipoContrato = (typeof TIPOS_CONTRATO)[number];

export interface ExcertoLegal {
  id: string;
  contractType: TipoContrato;
  diploma: string;
  artigo: string;
  epigrafe: string;
  text: string;
  versionDate: string;
  source: string;
}

/** What the client receives as the legal reference of a classification (RF06). */
export interface Referencia {
  id: string;
  diploma: string;
  artigo: string;
  epigrafe: string;
}

const caminho = fileURLToPath(new URL('../data/base-legal.json', import.meta.url));
const excertos: ExcertoLegal[] = JSON.parse(readFileSync(caminho, 'utf-8'));
const porId = new Map(excertos.map((e) => [e.id, e]));

/** Only the extracts of the selected contract type are sent to the model (CLAUDE.md). */
export function obterExcertos(tipo: TipoContrato): ExcertoLegal[] {
  return excertos.filter((e) => e.contractType === tipo);
}

/** A reference is valid only if it exists and belongs to the same contract type (RD-04, RD-08). */
export function referenciaValida(id: unknown, tipo: TipoContrato): boolean {
  return typeof id === 'string' && porId.get(id)?.contractType === tipo;
}

export function existeExcerto(id: string): boolean {
  return porId.has(id);
}

export function obterReferencia(id: string): Referencia {
  const e = porId.get(id);
  if (!e) throw new Error(`Referência inexistente: ${id}`);
  return { id: e.id, diploma: e.diploma, artigo: e.artigo, epigrafe: e.epigrafe };
}
