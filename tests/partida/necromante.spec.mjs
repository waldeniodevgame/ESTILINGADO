import { test, expect, abrirJogo, avancarAte, estado, NECROMANTE } from './apoio.mjs';

/* O Necromante grudado não pode ser lançado até armar. Com poucos aliados vivos a vez dele
   chega antes disso. O gancho #qa, que já existe no jogo, monta essa situação rara. */
for (const [quem, time] of [['do jogador', 0], ['da IA', 1]]) {
  test(`a partida continua quando a vez cai no Necromante grudado ${quem}`, async ({ page }) => {
    await abrirJogo(page);
    await page.goto('/#qa');
    await page.reload();
    await page.evaluate(({ time, NECROMANTE }) => {
      const E = window.EloEngine, times = [[3, 2, 1, 11], [0, 6, 4, 5]];
      times[time][1] = NECROMANTE;
      const jogo = E.createGame({ mode: 'ai', teams: times, startTeam: 1 - time });
      const necro = jogo.units.find(u => u.id === `${time}-1`), alvo = jogo.units.find(u => u.id === `${1 - time}-0`);
      necro.reactorAttached = { id: alvo.id, ox: 39, oy: 0 };
      necro.reactorTurns = 0;
      for (const slot of [2, 3]) Object.assign(jogo.units.find(u => u.id === `${time}-${slot}`), { alive: false, hp: 0, deathTurn: 1 });
      jogo.cursors[time] = 1;
      E.startShot(jogo, time ? -12 : 12, 0);
      window.EloQA.setState(jogo);
    }, { time, NECROMANTE });

    const vez = await avancarAte(page, j => j.team === time && j.phase === 'planning', 'vez do time com o Necromante');
    expect(vez.activeId, 'a vez passa para quem pode agir').not.toBe(`${time}-1`);
    expect(vez.units.find(u => u.id === `${time}-1`).reactorTurns, 'a contagem da bomba continua').toBe(1);
    if (time === 1) await avancarAte(page, j => j.team === 0 && j.phase === 'planning', 'jogada da IA');
    else expect(await page.evaluate(() => window.EloArena.fire(120, 0))).toBe(true);
  });
}
