// Generates src/data/referenciasLegais.json from data/base-legal.json (npm run gerar:referencias).
// The app gets only id, contractType, diploma, artigo and epigrafe, so it can show references offline
// (RF06, RNF02) and check them (RD-04, RD-08). The article text stays on the server.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function projetarReferencias(base: Array<Record<string, string>>) {
  return base.map(({ id, contractType, diploma, artigo, epigrafe }) => ({ id, contractType, diploma, artigo, epigrafe }));
}

if (import.meta.url.startsWith('file:') && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const origem = fileURLToPath(new URL('../data/base-legal.json', import.meta.url));
  const destino = fileURLToPath(new URL('../src/data/referenciasLegais.json', import.meta.url));
  const base = JSON.parse(readFileSync(origem, 'utf-8'));
  writeFileSync(destino, JSON.stringify(projetarReferencias(base), null, 2) + '\n', 'utf-8');
  console.log(`${base.length} referências escritas em src/data/referenciasLegais.json`);
}
