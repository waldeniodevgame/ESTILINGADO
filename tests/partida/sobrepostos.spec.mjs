import { test, expect, abrirJogo, iniciarPartida, arrastar, estado } from './apoio.mjs';

/* Uma criatura pode renascer em cima de outra. O gancho #qa monta essa posição. */
test('o monstro da vez pode ser puxado mesmo com um aliado por cima', async ({ page }) => {
  await abrirJogo(page);
  await page.goto('/#qa');
  await page.reload();
  await iniciarPartida(page, { modo: 'local' });
  await page.evaluate(() => {
    const jogo = window.EloEngine.createGame({ mode: 'local' });
    const daVez = jogo.units.find(u => u.id === jogo.activeId), aliado = jogo.units.find(u => u.id === '0-3');
    Object.assign(aliado, { x: daVez.x + 4, y: daVez.y });
    window.EloQA.setState(jogo);
  });
  await arrastar(page, 150, 0);
  expect((await estado(page)).phase).toBe('moving');
});
