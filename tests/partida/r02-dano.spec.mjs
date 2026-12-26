import { test, expect, abrirJogo, iniciarPartida, arrastar, avancar, avancarAte, estado, MINOTAURO, FANTASMA } from './apoio.mjs';

const golpes = (jogo, alvo) => jogo.events.filter(e => e.type === 'damage' && e.target === alvo && e.source === '0-0');

/* 0-0 e 1-3 ficam na mesma faixa de cima, sem aliado no caminho: um tiro reto encontra só esse inimigo. */
async function atirarNaFaixaDeCima(page, tipo, forca) {
  await abrirJogo(page);
  await iniciarPartida(page, { equipe: [tipo, ...[2, 1, 9, 7].filter(t => t !== tipo).slice(0, 3)], rival: [10, 9, 5, 6], modo: 'local' });
  const antes = await estado(page);
  const ator = antes.units.find(u => u.id === '0-0'), alvo = antes.units.find(u => u.id === '1-3');
  const angulo = Math.atan2(alvo.y - ator.y, alvo.x - ator.x);
  await arrastar(page, Math.cos(angulo) * forca, Math.sin(angulo) * forca);
  const depois = await avancarAte(page, j => j.turn === 2 && j.phase === 'planning', 'fim do arremesso');
  return { antes: alvo, jogo: depois, depois: depois.units.find(u => u.id === '1-3') };
}

test('R02 · um contato causa dano uma única vez', async ({ page }) => {
  const { antes, jogo, depois } = await atirarNaFaixaDeCima(page, FANTASMA, 85);
  const dano = golpes(jogo, '1-3');
  expect(dano.map(e => e.tag)).toEqual(['enemy']);
  expect(dano[0].amount).toBeGreaterThan(0);
  expect(antes.hp - depois.hp).toBe(dano[0].amount);
  expect(jogo.events.filter(e => e.type === 'launch')).toHaveLength(1);
  expect(jogo.events.filter(e => e.type === 'shot-end')).toHaveLength(1);

  await avancar(page, 5000);
  expect((await estado(page)).units.find(u => u.id === '1-3').hp, 'nada pode ferir depois do fim do turno').toBe(depois.hp);
});

test('R02 · o Minotauro bate duas vezes: colisão e martelada, cada uma uma vez', async ({ page }) => {
  const { antes, jogo, depois } = await atirarNaFaixaDeCima(page, MINOTAURO, 160);
  const dano = golpes(jogo, '1-3');
  expect(dano.map(e => e.tag)).toEqual(['enemy', 'hammer']);
  expect(antes.hp - depois.hp).toBe(dano[0].amount + dano[1].amount);
});
