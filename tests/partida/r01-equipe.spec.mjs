import { test, expect, abrirJogo, iniciarPartida, escolherEquipe, estado, tiposDoTime, FANTASMA, NECROMANTE } from './apoio.mjs';

test('R01 · a equipe e a rival escolhidas são as que entram na arena', async ({ page }) => {
  const equipe = [NECROMANTE, 7, 0, 9], rival = [1, 5, 10, 14];
  await abrirJogo(page);
  await iniciarPartida(page, { equipe, rival });
  const jogo = await estado(page);
  expect(tiposDoTime(jogo, 0)).toEqual(equipe);
  expect(tiposDoTime(jogo, 1)).toEqual(rival);
  const nomes = await page.evaluate(tipos => tipos.map(t => window.EloEngine.TYPES[t].name), equipe);
  for (const [slot, nome] of nomes.entries())
    await expect(page.locator(`#playerRoster [data-unit="0-${slot}"]`)).toHaveAttribute('aria-label', new RegExp(`^${nome}`));
});

test('R01 · só começa com quatro criaturas', async ({ page }) => {
  await abrirJogo(page);
  await page.locator('#modeGameBtn').click();
  await escolherEquipe(page, [0, 1, 2]);
  await expect(page.locator('#startBtn')).toBeDisabled();
  await page.locator('#teamPicker [data-pick="6"]').click();
  await expect(page.locator('#startBtn')).toBeEnabled();
});

test('R01 · uma lição do tutorial não troca a equipe mostrada na seleção', async ({ page }) => {
  await abrirJogo(page);
  await page.locator('#modeTrainBtn').click();
  await page.locator('#tutorialMonsterGrid button').nth(FANTASMA).click();
  await page.locator('#tutorialStageGrid button').first().click();
  await page.locator('#tutorialDialogPrimary').click();
  await page.locator('#restartBtn').click();
  await page.locator('#confirmRestart').click();

  await page.locator('#modeGameBtn').click();
  const mostrada = await page.locator('#teamPicker [data-remove]').evaluateAll(bs => bs.map(b => +b.dataset.remove));
  await page.locator('#startBtn').click();
  expect(tiposDoTime(await estado(page), 0)).toEqual(mostrada);
});

for (const [nome, viewport] of [['computador', { width: 1280, height: 800 }], ['celular', { width: 390, height: 844 }]]) {
  test(`R01 · na tela de ${nome} o catálogo não cobre a equipe rival nem as opções`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await abrirJogo(page);
    await page.locator('#modeGameBtn').click();
    await page.locator('.rival-settings summary').click();
    for (const alvo of ['[data-rival="0"]', '[data-rival="15"]', '#modeSelect', '#difficultySelect', '#startBtn'])
      await page.locator(alvo).click({ trial: true, timeout: 3000 });
  });
}
