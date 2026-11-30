// Service worker (RNF02): offline app shell, network-first index.html, versioned caches, /api never cached.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { gerarServiceWorker } from '../sw/gerar.ts';

const MODELO = readFileSync('sw/sw.js', 'utf-8');
const ORIGEM = 'https://bymyself.test';

/** Minimal Cache Storage held in memory. */
function cachesFalsos() {
  const lojas = new Map<string, Map<string, Response>>();
  const chave = (r: RequestInfo | URL) => new URL(typeof r === 'string' ? r : r instanceof URL ? r.href : r.url, ORIGEM).pathname;
  const abrir = async (nome: string) => {
    if (!lojas.has(nome)) lojas.set(nome, new Map());
    const loja = lojas.get(nome)!;
    return {
      addAll: async (urls: string[]) => urls.forEach((u) => loja.set(chave(u), new Response(`conteúdo ${u}`))),
      put: async (r: RequestInfo, resp: Response) => void loja.set(chave(r), resp),
      match: async (r: RequestInfo) => loja.get(chave(r))?.clone(),
    };
  };
  return {
    lojas,
    api: {
      open: abrir,
      keys: async () => [...lojas.keys()],
      delete: async (n: string) => lojas.delete(n),
    },
  };
}

function carregar(ficheiros: string[], rede: (url: string) => Promise<Response>) {
  const { codigo, versao } = gerarServiceWorker(MODELO, ficheiros);
  const ouvintes: Record<string, (e: unknown) => void> = {};
  const self = {
    addEventListener: (tipo: string, f: (e: unknown) => void) => (ouvintes[tipo] = f),
    skipWaiting: vi.fn(async () => undefined),
    clients: { claim: vi.fn(async () => undefined) },
    location: { origin: ORIGEM },
  };
  const caches = cachesFalsos();
  const fetchFalso = vi.fn((r: Request) => rede(r.url));
  new Function('self', 'caches', 'fetch', codigo)(self, caches.api, fetchFalso);

  const instalar = async () => {
    let p: Promise<unknown> = Promise.resolve();
    ouvintes.install({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  };
  const ativar = async () => {
    let p: Promise<unknown> = Promise.resolve();
    ouvintes.activate({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  };
  const pedir = async (caminho: string, init: { method?: string; mode?: string } = {}) => {
    let resposta: Promise<Response> | undefined;
    const url = caminho.startsWith('http') ? caminho : ORIGEM + caminho;
    const request = { url, method: init.method ?? 'GET', mode: init.mode ?? 'cors' };
    ouvintes.fetch({ request, respondWith: (r: Promise<Response>) => (resposta = r) });
    return resposta ? { tratado: true, resposta: await resposta } : { tratado: false };
  };
  return { versao, caches, fetchFalso, instalar, ativar, pedir, self };
}

const online = (texto: string) => async () => new Response(texto, { status: 200 });
const offline = async () => {
  throw new TypeError('Failed to fetch');
};

describe('Service worker generation', () => {
  it('gives each build its own version, from the built file names', () => {
    const a = gerarServiceWorker(MODELO, ['index.html', 'assets/index-AAA.js', 'assets/index-AAA.css']);
    const b = gerarServiceWorker(MODELO, ['index.html', 'assets/index-BBB.js', 'assets/index-AAA.css']);
    expect(a.versao).not.toBe(b.versao);
    expect(a.codigo).toContain(`"${a.versao}"`);
    expect(a.codigo).toContain('["/","/assets/index-AAA.css","/assets/index-AAA.js","/index.html"]');
    expect(a.codigo).not.toContain('__VERSAO__');
    expect(a.codigo).not.toContain('__FICHEIROS__');
  });
});

describe('Service worker behaviour (RNF02)', () => {
  const ficheiros = ['index.html', 'assets/index-AAA.js'];

  it('install keeps the app shell in a cache named after the version', async () => {
    const sw = carregar(ficheiros, online('x'));
    await sw.instalar();
    expect([...sw.caches.lojas.keys()]).toEqual([`bymyself-${sw.versao}`]);
    expect([...sw.caches.lojas.get(`bymyself-${sw.versao}`)!.keys()].sort()).toEqual(['/', '/assets/index-AAA.js', '/index.html']);
    expect(sw.self.skipWaiting).toHaveBeenCalled();
  });

  it('activate removes the caches of older versions, and only those', async () => {
    const sw = carregar(ficheiros, online('x'));
    sw.caches.lojas.set('bymyself-versaoantiga', new Map());
    sw.caches.lojas.set('outra-app', new Map());
    await sw.instalar();
    await sw.ativar();
    expect([...sw.caches.lojas.keys()].sort()).toEqual([`bymyself-${sw.versao}`, 'outra-app'].sort());
    expect(sw.self.clients.claim).toHaveBeenCalled();
  });

  it('index.html comes from the network when online, so a new deploy is used at once', async () => {
    const sw = carregar(ficheiros, online('<html>versão nova</html>'));
    await sw.instalar();
    const r = await sw.pedir('/', { mode: 'navigate' });
    expect(r.tratado).toBe(true);
    expect(await r.resposta!.text()).toBe('<html>versão nova</html>');
    // the cached copy is refreshed with the new version
    const guardada = await (await sw.caches.api.open(`bymyself-${sw.versao}`)).match('/index.html');
    expect(await guardada!.text()).toBe('<html>versão nova</html>');
  });

  it('index.html comes from the cache only when offline (airplane mode)', async () => {
    const sw = carregar(ficheiros, offline);
    await sw.instalar();
    const r = await sw.pedir('/relatorios', { mode: 'navigate' });
    expect(await r.resposta!.text()).toBe('conteúdo /index.html');
  });

  it('built files are served from the cache first', async () => {
    const sw = carregar(ficheiros, online('da rede'));
    await sw.instalar();
    sw.fetchFalso.mockClear();
    const r = await sw.pedir('/assets/index-AAA.js');
    expect(await r.resposta!.text()).toBe('conteúdo /assets/index-AAA.js');
    expect(sw.fetchFalso).not.toHaveBeenCalled();
  });

  it('never handles /api, so API calls and their data are never cached (RNF03)', async () => {
    const sw = carregar(ficheiros, online('x'));
    await sw.instalar();
    expect((await sw.pedir('/api/relatorio')).tratado).toBe(false);
    expect((await sw.pedir('/api/saude')).tratado).toBe(false);
    for (const loja of sw.caches.lojas.values()) expect([...loja.keys()].some((k) => k.startsWith('/api'))).toBe(false);
  });

  it('ignores non-GET requests and other origins', async () => {
    const sw = carregar(ficheiros, online('x'));
    expect((await sw.pedir('/', { method: 'POST' })).tratado).toBe(false);
    expect((await sw.pedir('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans')).tratado).toBe(false);
  });
});
