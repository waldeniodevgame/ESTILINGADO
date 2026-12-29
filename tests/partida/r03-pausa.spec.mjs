import { test, expect, abrirJogo, iniciarPartida, arrastar, avancar, avancarAte, estado } from './apoio.mjs';

const TIRO = [150, 30];

async function tentarAgir(page) {
  await page.keyboard.press('1');
  await page.keyboard.press('2');
  await page.evaluate(() => { window.EloArena.fire(120, 0); window.EloArena.useSkill('focus'); });
  await arrastar(page, 120, 0);
}

test('R03 · pausar no meio do arremesso congela tudo e a retomada dá o mesmo resultado', async ({ page, context }) => {
  const jogar = async (aba, comPausa) => {
    await abrirJogo(aba);
    await iniciarPartida(aba, { modo: 'local' });
    await arrastar(aba, ...TIRO);
    await avancar(aba, 300);
    expect((await estado(aba)).phase).toBe('moving');
    if (comPausa) {
      await aba.locator('#pauseBtn').click();
      await expect(aba.locator('#pauseOverlay')).toBeVisible();
      const parado = await estado(aba);
      await tentarAgir(aba);
      await avancar(aba, 5000);
      expect(await estado(aba)).toEqual(parado);
      await aba.locator('#resumeBtn').click();
      await expect(aba.locator('#pauseOverlay')).toBeHidden();
    }
    return avancarAte(aba, j => j.turn === 2 && j.phase === 'planning', 'fim do arremesso');
  };
  const pausada = await jogar(page, true);
  const outra = await context.newPage();
  const direta = await jogar(outra, false);
  expect(pausada).toEqual(direta);
});

test('R03 · pausar na vez do jogador bloqueia mira e poderes', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page);
  await arrastar(page, 100, 0, { soltar: false });
  await page.keyboard.press('p');
  await page.mouse.up();
  const parado = await estado(page);
  expect(parado.phase).toBe('planning');
  await tentarAgir(page);
  await avancar(page, 3000);
  expect(await estado(page)).toEqual(parado);

  await page.keyboard.press('p');
  await arrastar(page, ...TIRO);
  expect((await estado(page)).events.filter(e => e.type === 'launch')).toHaveLength(1);
});

test('R03 · pausar na vez da IA segura a jogada dela, que depois acontece uma vez', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page);
  await arrastar(page, ...TIRO);
  await avancarAte(page, j => j.turn === 2 && j.phase === 'planning', 'vez da IA');
  await page.locator('#pauseBtn').click();
  const parado = await estado(page);
  await avancar(page, 8000);
  expect(await estado(page)).toEqual(parado);
  await page.locator('#resumeBtn').click();
  const depois = await avancarAte(page, j => j.turn >= 3 && j.phase === 'planning', 'jogada da IA');
  expect(depois.turn).toBe(3);
  expect(depois.events.filter(e => e.type === 'launch' && e.team === 1)).toHaveLength(1);
});
