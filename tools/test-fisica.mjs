import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { carregarMotor, cenario, lancar } from "./carregar-motor.mjs";

const build = new URL("../TESTgordon/BATALHA_CENTRALIZADA.html", import.meta.url);
const E = carregarMotor(build);
const MAGO = 1, DRUIDA = 2, LADRAO = 4, GOBLIN = 5, TARTARUGA = 10, MIMICO = 11, BRUXA = 12;
const vel = u => Math.hypot(u.vx || 0, u.vy || 0);

/* Avança até o alvo receber velocidade e devolve o estado naquele instante. */
function ateEmpurrar(g, dx, dy, id = "1-0") {
  E.startShot(g, dx, dy);
  const alvo = E.unit(g, id);
  for (let i = 0; i < 2000 && !g.shot.done; i++) { E.stepShot(g); if (vel(alvo) > 1) return alvo; }
  return alvo;
}
const duelo = (tipoA, tipoB, desvio = 0) => cenario(E, [
  { id: "0-0", type: tipoA, x: 300, y: 300 }, { id: "1-0", type: tipoB, x: 440, y: 300 + desvio }
], { capitaes: false });

test("base histórica permanece intacta", () => {
  const hash = createHash("sha256").update(readFileSync(new URL("../TESTgordon/TESTE26gordon.html", import.meta.url))).digest("hex");
  assert.equal(hash, "9ca2be8454c9b99ea15df465a4cbc90ae57890fe42871aae0474a3bfacabf36c");
});

test("tiro forte empurra mais que tiro fraco", () => {
  const fraco = vel(ateEmpurrar(duelo(MAGO, DRUIDA), 48, 0)), forte = vel(ateEmpurrar(duelo(MAGO, DRUIDA), 160, 0));
  assert.ok(forte > fraco * 2, `${forte} x ${fraco}`);
});

test("massa: pesado empurra leve mais do que leve empurra pesado", () => {
  const pesado = vel(ateEmpurrar(duelo(TARTARUGA, MAGO), 160, 0)), leve = vel(ateEmpurrar(duelo(MAGO, TARTARUGA), 160, 0));
  assert.ok(pesado > leve * 1.4, `${pesado} x ${leve}`);
});

test("batida de quina empurra o alvo na linha entre os centros", () => {
  const g = duelo(MAGO, DRUIDA, 26), alvo = ateEmpurrar(g, 160, 0);
  const angulo = Math.atan2(alvo.vy, alvo.vx) * 180 / Math.PI;
  assert.ok(Math.abs(angulo - Math.asin(26 / 38) * 180 / Math.PI) < 2, String(angulo));
});

test("lançador para no primeiro adversário", () => {
  const g = duelo(MAGO, DRUIDA); ateEmpurrar(g, 160, 0);
  assert.equal(Math.hypot(g.shot.vx, g.shot.vy), 0);
});

test("lançador para no Capitão rival", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 600, y: 300 }]);
  E.startShot(g, 160, 0);
  for (let i = 0; i < 600 && !g.shot.done && !g.events.some(e => e.tag === "leader"); i++) E.stepShot(g);
  assert.ok(g.leaders[1].hp < g.leaders[1].maxHP);
  assert.equal(Math.hypot(g.shot.vx, g.shot.vy), 0);
});

test("exceções explícitas continuam em movimento após o adversário", () => {
  for (const tipo of [LADRAO, GOBLIN, MIMICO]) {
    const g = duelo(tipo, DRUIDA); E.startShot(g, 160, 0);
    for (let i = 0; i < 600 && !g.events.some(e => e.type === "damage"); i++) E.stepShot(g);
    assert.ok(Math.hypot(g.shot.vx, g.shot.vy) > 100, E.TYPES[tipo].name);
  }
});

test("lançador atravessa aliado sem empurrá-lo", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 200, y: 300 }, { id: "0-1", type: DRUIDA, x: 300, y: 300 }, { id: "1-0", type: DRUIDA, x: 600, y: 300 }], { capitaes: false });
  const alvo = ateEmpurrar(g, 160, 0);
  assert.ok(vel(alvo) > 1);
  assert.equal(E.unit(g, "0-1").x, 300);
});

test("unidade empurrada transfere impulso a outra, sem dano extra", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 300, y: 160 }, { id: "1-0", type: DRUIDA, x: 440, y: 160 }, { id: "1-1", type: DRUIDA, x: 500, y: 160 }], { capitaes: false });
  lancar(E, g, 160, 0); /* y=160: longe das faixas vermelhas, que têm dano próprio */
  const segundo = E.unit(g, "1-1");
  assert.ok(segundo.x > 530, String(segundo.x));
  assert.equal(segundo.hp, segundo.maxHP);
  assert.ok(g.events.some(e => e.type === "chain-bump" && e.target === "1-1"));
});

test("raspar na parede conserva a velocidade ao longo dela", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 300, y: 540 }], { capitaes: false });
  E.startShot(g, 156, 34);
  let antes, depois;
  for (let i = 0; i < 400 && depois === undefined; i++) { const vx = g.shot.vx, vy = g.shot.vy; E.stepShot(g); if (vy > 0 && g.shot.vy < 0) { antes = vx; depois = g.shot.vx; } }
  assert.ok(depois / antes > .95, String(depois / antes));
});

test("lançamento forte assenta em até 4,5 s", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 200, y: 300 }], { capitaes: false });
  assert.ok(lancar(E, g, 0, -160).segundos <= 4.5);
});

test("turno só termina com todas as unidades paradas", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 300, y: 300 }, { id: "1-0", type: DRUIDA, x: 440, y: 300 }, { id: "0-1", type: DRUIDA, x: 500, y: 320 }], { capitaes: false });
  lancar(E, g, 160, 0);
  for (const u of E.alive(g, 0).concat(E.alive(g, 1))) assert.ok(vel(u) < E.C.stopSpeed, u.id);
});

test("prévia termina onde o lançamento real bate", () => {
  const g = duelo(MAGO, DRUIDA, 10), p = E.preview(g, 150, 0);
  E.startShot(g, 150, 0); while (!g.shot.solidContact) E.stepShot(g);
  assert.ok(Math.hypot(p.impact.x - g.shot.solidContact.x, p.impact.y - g.shot.solidContact.y) < 1e-6);
});

test("energia começa em 5, recupera 2 por turno próprio e para em 10", () => {
  const g = E.createGame({ mode: "local" }), vistos = [];
  for (let i = 0; i < 9; i++) { if (g.team === 0) vistos.push(g.leaders[0].energy); g.team = 1 - g.team; E.beginTurn(g); }
  assert.deepEqual(vistos, [5, 7, 9, 10, 10]);
});

/* ---------- Ressalto ---------- */
/* Tiro em diagonal: bate na parede de baixo e encontra o alvo na subida. */
const tabela = (tipo = MAGO) => cenario(E, [{ id: "0-0", type: tipo, x: 300, y: 450 }, { id: "1-0", type: DRUIDA, x: 510, y: 450 }], { capitaes: false });
const danoDe = g => { E.startShot(g, 110, 110); while (!g.shot.done) E.stepShot(g); return E.unit(g, "1-0").maxHP - E.unit(g, "1-0").hp; };

test("Ressalto cobra o custo uma vez e ocupa a habilidade do turno", () => {
  const g = tabela(), e = g.leaders[0].energy;
  assert.equal(E.useSkill(g, "ressalto"), true);
  assert.equal(g.leaders[0].energy, e - E.RESSALTO.cost);
  assert.equal(E.useSkill(g, "ressalto"), false);
  assert.equal(g.leaders[0].energy, e - E.RESSALTO.cost);
});

test("Ressalto é recusado sem energia ou para quem não é arremessado", () => {
  const g = tabela(); g.leaders[0].energy = E.RESSALTO.cost - 1;
  assert.equal(E.useSkill(g, "ressalto"), false);
  const bruxa = tabela(BRUXA);
  assert.equal(E.useSkill(bruxa, "ressalto"), false);
  assert.equal(bruxa.leaders[0].energy, 5);
});

test("Ressalto ganha velocidade na parede, sem passar do teto", () => {
  const medir = usar => {
    const g = tabela(); if (usar) E.useSkill(g, "ressalto");
    E.startShot(g, 110, 110); const inicial = Math.hypot(g.shot.vx, g.shot.vy);
    while (!g.events.some(e => e.type === "bounce")) E.stepShot(g);
    return { v: Math.hypot(g.shot.vx, g.shot.vy), inicial };
  };
  const sem = medir(false), com = medir(true);
  assert.ok(com.v > sem.v * 1.1);
  assert.ok(com.v <= com.inicial * E.RESSALTO.maxLaunchFactor + 1e-6);
});

test("Ressalto soma dano ao primeiro adversário depois da tabela", () => {
  const com = tabela(); E.useSkill(com, "ressalto");
  assert.equal(danoDe(com) - danoDe(tabela()), E.RESSALTO.damagePerBounce);
  assert.equal(com.events.filter(e => e.type === "ressalto-hit").length, 1);
});

test("Ressalto não dá bônus em tiro direto", () => {
  const direto = usar => { const g = duelo(MAGO, DRUIDA); if (usar) E.useSkill(g, "ressalto"); lancar(E, g, 160, 0); return E.unit(g, "1-0").hp; };
  assert.equal(direto(true), direto(false));
});

test("Ressalto respeita o limite de ricochetes e expira no fim do turno", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 480, y: 300 }, { id: "1-0", type: DRUIDA, x: 100, y: 540 }], { capitaes: false });
  E.useSkill(g, "ressalto"); lancar(E, g, 0, 160);
  assert.ok(g.events.filter(e => e.type === "bounce").length > E.RESSALTO.maxBounces);
  assert.equal(g.events.filter(e => e.type === "ressalto-bounce").length, E.RESSALTO.maxBounces);
  E.finishShot(g);
  assert.equal(g.ressalto, false);
});

test("Ressalto conta ricochete no Capitão aliado como obstáculo", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 300, y: 300 }, { id: "1-0", type: DRUIDA, x: 800, y: 540 }]);
  E.useSkill(g, "ressalto"); E.startShot(g, -120, 0);
  for (let i = 0; i < 200 && !g.events.some(e => e.type === "ressalto-bounce"); i++) E.stepShot(g);
  assert.equal(g.events.find(e => e.type === "ressalto-bounce")?.surface, "leader");
});

test("prévia marca os ricochetes carregados", () => {
  const g = tabela(); E.useSkill(g, "ressalto");
  const p = E.preview(g, 110, 110);
  assert.equal(p.ressaltos.length, 1);
  assert.ok(p.impact);
});

test("IA tática gasta uma única habilidade de Capitão por turno", () => {
  const g = tabela();
  const mira = E.chooseTurnAI(g);
  assert.ok(mira);
  assert.ok(g.ressalto || g.focus);
  assert.equal(g.usedSkills.length, 1);
});

test("partida completa termina com um Capitão derrubado", () => {
  const g = E.createGame({ mode: "local", difficulty: "relaxed", seed: 1, teams: [[3, 2, 1, 11], [0, 6, 4, 5]] });
  let turnos = 0;
  while (g.winner === null && turnos++ < 200) {
    const mira = E.chooseTurnAI(g);
    assert.ok(E.startShot(g, mira.dx, mira.dy));
    let passos = 0; while (!g.shot.done && passos++ < 3000) E.stepShot(g);
    assert.ok(g.shot.done);
    for (const u of g.units) assert.ok(u.x >= E.C.left && u.x <= E.C.right && u.y >= E.C.top && u.y <= E.C.bottom, u.id);
    E.finishShot(g);
  }
  assert.equal(g.resultReason, "leader");
});

test("Ressalto não carrega na parede colada ao ponto de partida", () => {
  const g = cenario(E, [{ id: "0-0", type: MAGO, x: 50, y: 200 }, { id: "1-0", type: DRUIDA, x: 800, y: 540 }], { capitaes: false });
  E.useSkill(g, "ressalto"); E.startShot(g, -120, 0);
  while (!g.events.some(e => e.type === "bounce")) E.stepShot(g);
  assert.equal(g.events.filter(e => e.type === "ressalto-bounce").length, 0);
});
