import { test, abrirJogo, iniciarPartida, jogarTurno, avancarAte, estado, vezDoJogador, expect } from './apoio.mjs';

/* As 16 criaturas passam pela arena, as quatro de cada lado, sem travar a partida. */
const duelos = [
  [[0, 1, 2, 3], [4, 5, 6, 7]],
  [[8, 9, 10, 11], [12, 13, 14, 15]],
];
for (const [equipe, rival] of duelos) {
  test(`criaturas ${equipe} contra ${rival} jogam 16 turnos sem travar`, async ({ page }) => {
    await abrirJogo(page);
    await iniciarPartida(page, { equipe, rival, modo: 'local' });
    for (let i = 0; i < 16; i++) {
      const antes = await estado(page);
      if (antes.phase === 'over') break;
      await jogarTurno(page);
      const depois = await avancarAte(page, j => vezDoJogador(j) && (j.turn > antes.turn || j.phase === 'over'), `fim do turno ${antes.turn}`);
      expect(depois.turn).toBeGreaterThanOrEqual(antes.turn);
    }
  });
}
