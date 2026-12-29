import { test, expect, abrirJogo, iniciarPartida, arrastar, atacarCapitao, avancar, avancarAte, estado, vezDoJogador, tiposDoTime } from './apoio.mjs';

const progresso = page => page.evaluate(() => JSON.parse(localStorage.getItem('estilingadoProgress') || '{}'));

/** Partida inteira contra a IA, do primeiro turno à tela de resultado. */
async function jogarAteOFim(page, jogada, maxTurnos = 120) {
  for (let i = 0; i < maxTurnos; i++) {
    const jogo = await avancarAte(page, vezDoJogador, 'vez do jogador', 60);
    if (jogo.phase === 'over') return jogo;
    await jogada(page, jogo);
    await avancar(page, 100);
  }
  throw new Error(`A partida não terminou em ${maxTurnos} turnos do jogador`);
}
/* Tiro fraco para trás: o jogador entrega os turnos e a IA vence. */
const jogadaFraca = page => arrastar(page, -12, 0);

test('R04 · vitória contra a IA e "Jogar novamente" limpam o estado', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page, { dificuldade: 'relaxed' });
  const inicio = await estado(page);

  const fim = await jogarAteOFim(page, atacarCapitao);
  expect(fim.winner).toBe(0);
  expect(fim.leaders[1].hp).toBe(0);
  expect(fim.events.filter(e => e.type === 'victory')).toHaveLength(1);
  await expect(page.locator('#resultOverlay')).toBeVisible();
  await expect(page.locator('#resultTitle')).toHaveText('Vitória!');
  await avancar(page, 3000);
  expect(await estado(page), 'depois do fim nada mais se move').toEqual(fim);

  await page.locator('#againBtn').click();
  await expect(page.locator('#resultOverlay')).toBeHidden();
  expect(await estado(page), 'PV, energia, turno e efeitos voltam ao começo').toEqual(inicio);
  await avancar(page, 3000);
  expect(await estado(page), 'nada da partida anterior continua agindo').toEqual(inicio);
});

test('R04 · derrota encerra a partida e "Nova partida" começa do zero', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page);
  const inicio = await estado(page);
  const fim = await jogarAteOFim(page, jogadaFraca);
  expect(fim.winner).toBe(1);
  expect(fim.leaders[0].hp).toBe(0);
  await expect(page.locator('#resultTitle')).toHaveText('Ametista venceu.');
  await page.locator('#menuBtn').click();
  await expect(page.locator('#modeSelectOverlay')).toBeVisible();
  await iniciarPartida(page);
  expect(await estado(page)).toEqual(inicio);
});

test('R04 · reiniciar no meio de um arremesso descarta a partida', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page);
  const inicio = await estado(page);
  await page.keyboard.press('2');
  await arrastar(page, 150, 30);
  await avancar(page, 400);
  expect((await estado(page)).phase).toBe('moving');
  await page.locator('#restartBtn').click();
  await page.locator('#confirmRestart').click();
  await iniciarPartida(page);
  expect(await estado(page)).toEqual(inicio);
  await avancar(page, 3000);
  expect(await estado(page)).toEqual(inicio);
});

test('R06 · som e etapas do guia continuam depois de recarregar', async ({ page }) => {
  await abrirJogo(page);
  await iniciarPartida(page);
  await page.locator('#soundBtn').click();
  await expect(page.locator('#soundBtn')).toHaveAttribute('aria-pressed', 'true');
  const guia = await page.evaluate(() => localStorage.getItem('estilingado-tutorial-progress-v3'));
  expect(JSON.parse(guia).introSeen).toBe(true);
  await page.reload();
  await expect(page.locator('#soundBtn')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('estilingado-tutorial-progress-v3'))).toBe(guia);
});

test('R06 · o prêmio da partida é salvo uma vez e continua somando depois de recarregar', async ({ page }) => {
  test.slow(); // são duas partidas inteiras
  await abrirJogo(page);
  await iniciarPartida(page, { modo: 'local' });
  const equipe = tiposDoTime(await estado(page), 0);
  await jogarAteOFim(page, atacarCapitao);
  const premio = await progresso(page);
  for (const tipo of equipe) expect(premio[tipo]).toBe(20);
  expect(premio.commander).toBe(30);

  await page.reload();
  expect(await progresso(page)).toEqual(premio);
  await iniciarPartida(page, { modo: 'local' });
  await jogarAteOFim(page, atacarCapitao);
  const segundo = await progresso(page);
  for (const tipo of equipe) expect(segundo[tipo], 'a segunda partida soma ao que já estava salvo').toBe(40);
  expect(segundo.commander).toBe(60);
});
