// Builds dist/sw.js from sw/sw.js for one production build (RNF02).
import { createHash } from 'node:crypto';

/**
 * The version is a hash of the built file names: Vite names assets by content hash, so any change
 * to the app gives a new version, a new cache name, and old caches are removed on activate.
 */
export function gerarServiceWorker(modelo: string, ficheirosConstruidos: string[]): { codigo: string; versao: string } {
  const ficheiros = ['/', '/index.html', ...ficheirosConstruidos.filter((f) => f !== 'index.html' && f !== 'sw.js').map((f) => `/${f}`)];
  const unicos = [...new Set(ficheiros)].sort();
  const versao = createHash('sha256').update(unicos.join('\n')).digest('hex').slice(0, 12);
  const linhaVersao = "const VERSAO = '__VERSAO__';";
  const linhaFicheiros = 'const FICHEIROS = __FICHEIROS__;';
  if (!modelo.includes(linhaVersao) || !modelo.includes(linhaFicheiros)) throw new Error('sw/sw.js sem os marcadores esperados');
  const codigo = modelo
    .replace(linhaVersao, `const VERSAO = ${JSON.stringify(versao)};`)
    .replace(linhaFicheiros, `const FICHEIROS = ${JSON.stringify(unicos)};`)
    .replace(/Built into dist\/sw\.js by vite\.config\.ts, which fills __VERSAO__ and __FICHEIROS__\./, 'Built by vite.config.ts.');
  return { codigo, versao };
}
