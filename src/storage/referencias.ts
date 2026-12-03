// Read-only legal references bundled in the app (decision A): id, contract type, diploma, article and heading.
// Generated from data/base-legal.json by `npm run gerar:referencias`; the article text stays on the server.
import dados from '../data/referenciasLegais.json';
import type { ContractType, LegalReference } from '../types';

interface ReferenciaLocal extends LegalReference {
  contractType: ContractType;
}

const referencias = dados as ReferenciaLocal[];
const porId = new Map(referencias.map((r) => [r.id, r]));

export function obterReferenciaLocal(id: string): LegalReference | null {
  const r = porId.get(id);
  return r ? { id: r.id, diploma: r.diploma, artigo: r.artigo, epigrafe: r.epigrafe } : null;
}

/** RD-04, RD-08: the reference exists in the legal base and is of the audit's contract type. */
export function referenciaLocalValida(id: unknown, tipo: ContractType): boolean {
  return typeof id === 'string' && porId.get(id)?.contractType === tipo;
}
