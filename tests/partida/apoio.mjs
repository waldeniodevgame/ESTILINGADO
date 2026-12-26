import { expect, test as base } from '@playwright/test';

/* Tempo controlado: o jogo roda em passo fixo sobre requestAnimationFrame, então
   adiantar o relógio do navegador mantém a mesma simulação, só que mais rápida. */
export const test = base.extend({
  errosDaPagina: [async ({ page }, use) => {
    const erros = [];
    page.on('pageerror', erro => erros.push(erro.message));
    await use(erros);
    expect(erros, 'o jogo não pode lançar erro de JavaScript').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const MINOTAURO = 3, FANTASMA = 4, NECROMANTE = 13, BRUXA = 12, OLHO = 8;

export async function abrirJogo(page) {
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('/');
  /* Relógio parado: só anda quando o teste manda, e o resultado se repete em qualquer máquina. */
  await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'));
  await expect(page.locator('#modeSelectOverlay')).toBeVisible();
}

export const estado = page => page.evaluate(() => window.EloArena.getState());
export const tiposDoTime = (jogo, time) =>
  jogo.units.filter(u => u.team === time).sort((a, b) => a.slot - b.slot).map(u => u.type);

/** Monta o time pela tela de seleção, com cliques, e entra na arena. */
export async function iniciarPartida(page, { equipe, rival, modo = 'ai', dificuldade = 'tactical' } = {}) {
  await page.locator('#modeGameBtn').click();
  await expect(page.locator('#welcomeOverlay')).toBeVisible();
  if (equipe) await escolherEquipe(page, equipe);
  if (rival) await escolherRival(page, rival);
  await page.locator('#modeSelect').selectOption(modo);
  if (modo === 'ai') await page.locator('#difficultySelect').selectOption(dificuldade);
  await page.locator('#startBtn').click();
  await expect(page.locator('#welcomeOverlay')).toBeHidden();
}

export async function escolherEquipe(page, equipe) {
  const remover = page.locator('#teamPicker [data-remove]');
  while (await remover.count()) await remover.first().click();
  for (const tipo of equipe) await page.locator(`#teamPicker [data-pick="${tipo}"]`).click();
}

async function escolherRival(page, rival) {
  await page.locator('.rival-settings summary').click();
  const marcados = page.locator('[data-rival]:checked');
  while (await marcados.count()) await marcados.first().uncheck();
  for (const tipo of rival) await page.locator(`[data-rival="${tipo}"]`).check();
}

/** Puxa o monstro da vez com o mouse, como um jogador. dx/dy = direção do disparo, em unidades da arena. */
export async function arrastar(page, dx, dy, { soltar = true } = {}) {
  const jogo = await estado(page);
  const ator = jogo.units.find(u => u.id === jogo.activeId);
  await page.locator('#arena').scrollIntoViewIfNeeded();
  const caixa = await page.locator('#arena').boundingBox();
  const { C } = await page.evaluate(() => ({ C: window.EloEngine.C }));
  const naTela = (x, y) => [caixa.x + x * caixa.width / C.width, caixa.y + y * caixa.height / C.height];
  await page.mouse.move(...naTela(ator.x, ator.y));
  await page.mouse.down();
  await page.mouse.move(...naTela(ator.x - dx, ator.y - dy), { steps: 3 });
  if (soltar) await page.mouse.up();
}

/** Disparo sugerido pela própria mira da IA do jogo, para uma partida com jogadas boas e repetíveis. */
export const melhorDisparo = page =>
  page.evaluate(() => window.EloEngine.chooseAI(window.EloArena.getState()));

/** Joga para vencer: procura, entre 72 direções, a que mais fere o Capitão rival. */
export async function atacarCapitao(page) {
  await page.keyboard.press('2');
  const { dx, dy } = await page.evaluate(() => {
    const E = window.EloEngine, jogo = window.EloArena.getState(), eu = jogo.team, rival = 1 - eu;
    const vida = (g, time) => E.alive(g, time).reduce((soma, u) => soma + u.hp, 0);
    let melhor = { nota: -Infinity };
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, dx = Math.cos(a) * E.C.maxDrag, dy = Math.sin(a) * E.C.maxDrag;
      const fim = E.simulate(jogo, dx, dy);
      const nota = 4 * (jogo.leaders[rival].hp - fim.leaders[rival].hp) + vida(jogo, rival) - vida(fim, rival) - vida(jogo, eu) + vida(fim, eu);
      if (nota > melhor.nota) melhor = { nota, dx, dy };
    }
    return melhor;
  });
  await arrastar(page, dx, dy);
}

/** Avança o jogo em quadros de 50 ms: dentro do limite de 60 ms por quadro do jogo, com menos desenho. */
export async function avancar(page, ms) {
  for (let t = 0; t < ms; t += 50) await page.clock.fastForward(50);
}

/** Avança o relógio até a condição valer. Falha se a partida travar. */
export async function avancarAte(page, condicao, descricao, limiteSegundos = 30) {
  for (let s = 0; s < limiteSegundos; s += .5) {
    const jogo = await estado(page);
    if (condicao(jogo)) return jogo;
    await avancar(page, 500);
  }
  const jogo = await estado(page);
  if (condicao(jogo)) return jogo;
  throw new Error(`A partida travou esperando: ${descricao} (turno ${jogo.turn}, fase ${jogo.phase}, time ${jogo.team})`);
}

export const vezDoJogador = jogo => jogo.phase === 'over' || (jogo.phase === 'planning' && (jogo.team === 0 || jogo.mode === 'local'));

/** Joga o turno atual com o controle que a criatura da vez usa. */
export async function jogarTurno(page) {
  const jogo = await estado(page);
  const ator = jogo.units.find(u => u.id === jogo.activeId);
  const inimigo = jogo.units.filter(u => u.alive && u.team !== jogo.team)
    .sort((a, b) => Math.hypot(a.x - ator.x, a.y - ator.y) - Math.hypot(b.x - ator.x, b.y - ator.y))[0]
    || jogo.leaders[1 - jogo.team];
  if (ator.type === BRUXA) {
    await page.locator('#specialBtn').click();
    await clicarNaArena(page, inimigo.x, inimigo.y);
  } else if (ator.type === OLHO) {
    await arrastar(page, ator.x - inimigo.x, ator.y - inimigo.y);
  } else {
    const { dx, dy } = await melhorDisparo(page);
    await arrastar(page, dx, dy);
  }
  const depois = await estado(page);
  expect(depois.phase, `o turno ${jogo.turn} deve aceitar a jogada do tipo ${ator.type}`).not.toBe('planning');
}

export async function clicarNaArena(page, x, y) {
  await page.locator('#arena').scrollIntoViewIfNeeded();
  const caixa = await page.locator('#arena').boundingBox();
  const { C } = await page.evaluate(() => ({ C: window.EloEngine.C }));
  await page.mouse.click(caixa.x + x * caixa.width / C.width, caixa.y + y * caixa.height / C.height);
}
