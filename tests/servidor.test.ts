// Single port: the built app and the API on the same Express server (CLAUDE.md, single container).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { criarApp } from '../server/app.ts';
import { porta } from '../server/config.ts';
import { geradorFalso } from './ajuda.ts';

let pasta: string;
beforeAll(() => {
  pasta = mkdtempSync(path.join(tmpdir(), 'bymyself-dist-'));
  mkdirSync(path.join(pasta, 'assets'));
  writeFileSync(path.join(pasta, 'index.html'), '<!doctype html><title>ByMyself</title>');
  writeFileSync(path.join(pasta, 'assets', 'index-AAA.js'), 'console.log(1)');
  writeFileSync(path.join(pasta, 'sw.js'), '/* sw */');
});

function app(extra: { limitePorMinuto?: number } = {}) {
  const falso = geradorFalso([]);
  return { ...falso, app: criarApp({ gerador: falso.gerador, pastaEstatica: pasta, timeoutMs: 50, ...extra }) };
}

describe('GET /api/saude (Render health check)', () => {
  it('answers { estado: "ok" } without calling the GenAI', async () => {
    const t = app();
    const r = await request(t.app).get('/api/saude');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ estado: 'ok' });
    expect(t.pedidos).toHaveLength(0);
  });
  it('is not rate-limited and does not use up the API limit (NFR-19)', async () => {
    const t = app({ limitePorMinuto: 2 });
    for (let i = 0; i < 10; i++) expect((await request(t.app).get('/api/saude').set('X-Forwarded-For', '203.0.113.5')).status).toBe(200);
    const invalido = { tipoContrato: 'outro', texto: 'x' };
    const pedir = () => request(t.app).post('/api/traducao').set('X-Forwarded-For', '203.0.113.5').send(invalido);
    expect((await pedir()).status).toBe(400);
    expect((await pedir()).status).toBe(400);
    expect((await pedir()).status).toBe(429);
  });
  it('works with SIMULAR_FALHA_IAG=true, since it never calls the GenAI', async () => {
    vi.stubEnv('SIMULAR_FALHA_IAG', 'true');
    expect((await request(app().app).get('/api/saude')).body).toEqual({ estado: 'ok' });
    vi.unstubAllEnvs();
  });
});

describe('Production build served on the same port', () => {
  it('serves the app page at / and revalidates it on every load', async () => {
    const r = await request(app().app).get('/');
    expect(r.status).toBe(200);
    expect(r.text).toContain('<title>ByMyself</title>');
    expect(r.headers['cache-control']).toBe('no-cache');
  });
  it('serves hashed build files with a long cache, and sw.js with no-cache', async () => {
    const a = await request(app().app).get('/assets/index-AAA.js');
    expect(a.status).toBe(200);
    expect(a.headers['cache-control']).toContain('immutable');
    const sw = await request(app().app).get('/sw.js');
    expect(sw.status).toBe(200);
    expect(sw.headers['cache-control']).toBe('no-cache');
  });
  it('returns the app page for other paths', async () => {
    const r = await request(app().app).get('/os-meus-relatorios');
    expect(r.text).toContain('<title>ByMyself</title>');
  });
  it('unknown API paths get a JSON 404, not the app page', async () => {
    const r = await request(app().app).get('/api/nao-existe');
    expect(r.status).toBe(404);
    expect(r.body.erro).toBe('NAO_ENCONTRADO');
  });
  it('the API still works on the same port', async () => {
    const t = geradorFalso([{ recusado: true, clausulaContrato: false, nivel: 'sem_fundamento', explicacao: '', resolucao: '', referenciaId: '' }]);
    const r = await request(criarApp({ gerador: t.gerador, pastaEstatica: pasta }))
      .post('/api/traducao')
      .send({ tipoContrato: 'trabalho', texto: 'Uma receita de bolo.' });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ recusado: true });
  });
});

describe('Port', () => {
  it('reads PORT from the environment (Render sets it)', () => {
    vi.stubEnv('PORT', '10000');
    expect(porta()).toBe(10000);
    vi.stubEnv('PORT', '');
    expect(porta()).toBe(3000);
    vi.unstubAllEnvs();
  });
});
