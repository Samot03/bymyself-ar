/* ByMyself service worker (RNF02: saved reports open in airplane mode).
 * Built into dist/sw.js by vite.config.ts, which fills __VERSAO__ and __FICHEIROS__.
 * - The app shell (index.html, scripts, styles) is kept so the app opens offline; reports are in IndexedDB.
 * - index.html is network-first: a new deploy is picked up as soon as the device is online;
 *   the cached copy is only used when the network fails.
 * - Each build has its own cache name; old caches are deleted on activate.
 * - /api is never cached or answered from cache (RNF03: no user data kept by the app outside IndexedDB).
 */
const VERSAO = '__VERSAO__';
const PREFIXO = 'bymyself-';
const CACHE = PREFIXO + VERSAO;
const FICHEIROS = __FICHEIROS__;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FICHEIROS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith(PREFIXO) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function paginaRedePrimeiro(pedido) {
  const cache = await caches.open(CACHE);
  try {
    const resposta = await fetch(pedido);
    if (resposta.ok) await cache.put('/index.html', resposta.clone());
    return resposta;
  } catch (erro) {
    const guardada = (await cache.match('/index.html')) || (await cache.match('/'));
    if (guardada) return guardada;
    throw erro;
  }
}

async function ficheiroCachePrimeiro(pedido) {
  const cache = await caches.open(CACHE);
  const guardado = await cache.match(pedido);
  if (guardado) return guardado;
  const resposta = await fetch(pedido);
  if (resposta.ok) await cache.put(pedido, resposta.clone());
  return resposta;
}

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return; // always the network
  if (url.pathname === '/sw.js') return;
  const ePagina = pedido.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html';
  evento.respondWith(ePagina ? paginaRedePrimeiro(pedido) : ficheiroCachePrimeiro(pedido));
});
