import { readFileSync } from "node:fs";
import vm from "node:vm";

/* Extrai o motor embutido em uma build HTML e o executa sem navegador. */
export function carregarMotor(arquivo) {
  const html = readFileSync(arquivo, "utf8");
  const inicio = html.indexOf("/* ESTILINGADO 0.1");
  const fim = html.indexOf("</script>", inicio);
  if (inicio < 0 || fim < 0) throw new Error("Motor não encontrado em " + arquivo);
  const contexto = vm.createContext({});
  vm.runInContext(html.slice(inicio, fim), contexto);
  return contexto.EloEngine;
}

/* Partida local com apenas as unidades indicadas vivas, em posições exatas. */
export function cenario(E, unidades, { capitaes = true } = {}) {
  const teams = [0, 1].map(time => [0, 1, 2, 3].map(slot => unidades.find(u => u.id === `${time}-${slot}`)?.type ?? 1));
  const g = E.createGame({ mode: "local", teams });
  for (const u of g.units) {
    const alvo = unidades.find(item => item.id === u.id);
    if (alvo) Object.assign(u, { x: alvo.x, y: alvo.y });
    else Object.assign(u, { alive: false, hp: 0, deathTurn: 99 });
  }
  if (!capitaes) g.leaders.forEach((l, i) => Object.assign(l, { x: i ? 900 : 60, y: 60 }));
  g.activeId = "0-0";
  return g;
}

export function lancar(E, g, dx, dy) {
  if (!E.startShot(g, dx, dy)) throw new Error("Lançamento recusado");
  let passos = 0;
  while (!g.shot.done && passos++ < 3000) E.stepShot(g);
  return { passos, segundos: passos * E.C.dt };
}
