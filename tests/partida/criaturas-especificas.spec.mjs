import { test, expect, abrirJogo, iniciarPartida, arrastar, avancarAte, estado } from './apoio.mjs';

const ARQUEIRA = 14, BOBO = 15;

test('a Arqueira da Lua abre a partida como primeira do time e mostra a ficha', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page, { equipe: [ARQUEIRA, 2, 1, 9], modo: 'local' });
  await expect(page.locator('#inspectName')).toHaveText('Arqueira da Lua');
  await expect(page.locator('#turnLabel')).toHaveText('TURNO 01');
  await arrastar(page, 150, 0);
  await avancarAte(page, j => j.turn === 2 && j.phase === 'planning', 'fim do arremesso');
});

test('o tentáculo do Bobo da Corte fere o inimigo e a partida segue', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page, { equipe: [BOBO, 2, 1, 9], rival: [10, 9, 5, 6], modo: 'local' });
  const { units } = await estado(page);
  const ator = units.find(u => u.id === '0-0'), alvo = units.find(u => u.id === '1-3');
  await arrastar(page, 160, (alvo.y - ator.y) * 160 / (alvo.x - ator.x));
  const depois = await avancarAte(page, j => j.turn === 2 && j.phase === 'planning', 'fim do arremesso');
  const golpes = depois.events.filter(e => e.type === 'lulla-tentacle' && e.target === '1-3');
  expect(golpes, 'cada inimigo recebe um tentáculo por lançamento').toHaveLength(1);
  await expect(page.locator('#logList')).toContainText('Bobo da Corte Maldito');
});
