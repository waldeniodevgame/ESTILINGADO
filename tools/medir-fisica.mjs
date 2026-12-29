import { carregarMotor, cenario, lancar } from "./carregar-motor.mjs";

/* Compara a física de duas builds. Padrão: base histórica (antes) × build publicada (depois). */
const raiz = new URL("../TESTgordon/", import.meta.url);
const [antes = new URL("TESTE26gordon.html", raiz), depois = new URL("BATALHA_CENTRALIZADA.html", raiz)] = process.argv.slice(2);
const n = v => Math.round(v * 10) / 10;

function medir(E) {
  const r = {};
  const unidade = (g, id) => E.unit(g, id);
  const livre = forca => {
    const g = cenario(E, [{ id: "0-0", type: 1, x: 200, y: 300 }], { capitaes: false });
    let percurso = 0, a = unidade(g, "0-0"), px = a.x, py = a.y, passos = 0;
    E.startShot(g, 0, -forca);
    while (!g.shot.done && passos++ < 3000) { E.stepShot(g); percurso += Math.hypot(a.x - px, a.y - py); px = a.x; py = a.y; }
    return { percurso, s: passos * E.C.dt };
  };
  for (const p of [40, 100]) {
    const l = livre(E.C.maxDrag * p / 100);
    r[`Lançamento ${p}%: percurso (px)`] = n(l.percurso);
    r[`Lançamento ${p}%: tempo até parar (s)`] = n(l.s);
  }
  const empurrao = (forca, desvio = 0, tipo = 1, alvo = 2) => {
    const g = cenario(E, [{ id: "0-0", type: tipo, x: 300, y: 300 }, { id: "1-0", type: alvo, x: 440, y: 300 + desvio }], { capitaes: false });
    E.startShot(g, forca, 0);
    const t = unidade(g, "1-0"), a = unidade(g, "0-0"); let v = null, ang = 0, passos = 0, vl = 0;
    while (!g.shot.done && passos++ < 3000) { E.stepShot(g); if (v === null && Math.hypot(t.vx || 0, t.vy || 0) > 1) { v = Math.hypot(t.vx, t.vy); ang = Math.atan2(t.vy, t.vx) * 180 / Math.PI; vl = Math.hypot(g.shot.vx, g.shot.vy); } }
    return { v: v ?? 0, ang, vl, contatos: g.events.filter(e => e.type === "damage" && e.target === "1-0").length };
  };
  r["Empurrão no alvo, força 30% (px/s)"] = n(empurrao(48).v);
  r["Empurrão no alvo, força 100% (px/s)"] = n(empurrao(160).v);
  r["Leve atinge pesado, 100% (px/s)"] = n(empurrao(160, 0, 1, 10).v);
  r["Pesado atinge leve, 100% (px/s)"] = n(empurrao(160, 0, 10, 1).v);
  r["Batida de quina: ângulo do alvo (graus)"] = n(empurrao(160, 26).ang);
  r["Velocidade do lançador após bater (px/s)"] = n(empurrao(160).vl);
  {
    const g = cenario(E, [{ id: "0-0", type: 1, x: 300, y: 300 }, { id: "1-0", type: 2, x: 440, y: 300 }, { id: "1-1", type: 2, x: 500, y: 300 }], { capitaes: false });
    let v = 0; E.startShot(g, 160, 0);
    for (let i = 0; i < 60 && !g.shot.done; i++) { E.stepShot(g); v = Math.max(v, unidade(g, "1-1").vx || 0); }
    r["Choque em cadeia: 2º alvo em até 0,5 s (px/s)"] = n(v);
  }
  {
    const g = cenario(E, [{ id: "0-0", type: 1, x: 300, y: 540 }], { capitaes: false });
    E.startShot(g, 156, 34); let antesV, depoisV;
    for (let i = 0; i < 400; i++) { const v = Math.hypot(g.shot.vx, g.shot.vy), sy = g.shot.vy; E.stepShot(g); if (sy > 0 && g.shot.vy < 0) { antesV = v; depoisV = Math.hypot(g.shot.vx, g.shot.vy); break; } }
    r["Parede de raspão: velocidade mantida (%)"] = n(depoisV / antesV * 100);
  }
  return r;
}
const A = medir(carregarMotor(antes)), D = medir(carregarMotor(depois));
console.log("| Medida | Antes | Depois |\n| --- | ---: | ---: |");
for (const k of Object.keys(A)) console.log(`| ${k} | ${A[k]} | ${D[k]} |`);
