import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { test, expect } from '@playwright/test';

const raiz = new URL('../../', import.meta.url);
const ler = caminho => readFileSync(new URL(caminho, raiz));

test('o jogo publicado se chama ESTILINGADO', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('ESTILINGADO');
});

test('os HTMLs que o README manda abrir existem e estão inteiros', () => {
  const links = [...ler('README.md').toString('utf8').matchAll(/\]\(([^)#]+\.html)\)/g)].map(m => decodeURIComponent(m[1]));
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    expect(existsSync(new URL(encodeURI(link), raiz)), link).toBe(true);
    const html = new TextDecoder('utf-8', { fatal: true }).decode(ler(encodeURI(link)));
    expect(html, `${link} precisa ter script e fechamento`).toMatch(/<script[\s\S]*<\/html>\s*$/);
  }
});

test('a base histórica TESTE26gordon.html continua sem edição', () => {
  expect(createHash('sha256').update(ler('TESTgordon/TESTE26gordon.html')).digest('hex'))
    .toBe('9ca2be8454c9b99ea15df465a4cbc90ae57890fe42871aae0474a3bfacabf36c');
});
