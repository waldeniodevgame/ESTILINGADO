#!/usr/bin/env python3
"""Embute as artes das criaturas (assets/img/criaturas/*.webp) na build de batalha.

Ordem = índice do tipo no jogo (TYPES). Arquivo ausente: a criatura mantém a arte antiga.
Saída: reescreve o bloco entre /*ARTES_CRIATURAS_INICIO*/ e /*ARTES_CRIATURAS_FIM*/
em TESTgordon/BATALHA_CENTRALIZADA.html. Depois rode tools/build-cara-nova.py e
tools/build-portal-unico.py.
"""
import base64, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = ROOT / "TESTgordon" / "BATALHA_CENTRALIZADA.html"
ART = ROOT / "assets" / "img" / "criaturas"
ORDEM = ["00-ogro-bombardeiro", "01-mago-carmesim", "02-druida-espinheiro", "03-minotauro-de-ferro",
         "04-ladrao-fantasma", "05-goblin-estilingue", "06-duende-sabotador", "07-arqueiro-esqueleto",
         "08-olho-tirano", "09-golem-de-tumulo", "10-tartaruga-de-guerra", "11-mimico-faminto",
         "12-bruxa-do-caldeirao", "13-necromante-de-cinzas", "14-arqueira-da-lua", "15-bobo-da-corte-maldito"]
INI, FIM = "/*ARTES_CRIATURAS_INICIO*/", "/*ARTES_CRIATURAS_FIM*/"


def main() -> int:
    game = GAME.read_text(encoding="utf-8")
    itens, faltam = [], []
    for nome in ORDEM:
        f = ART / f"{nome}.webp"
        if f.exists():
            itens.append("'data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode() + "'")
        else:
            itens.append("null"); faltam.append(nome)
    bloco = INI + "const CREATURE_ART_SRC=[" + ",".join(itens) + "];" + FIM
    if INI in game:
        game = re.sub(re.escape(INI) + r".*?" + re.escape(FIM), lambda m: bloco, game, count=1, flags=re.S)
    else:
        alvo = "/* Artes de fantasia das criaturas (Notion)."
        if alvo not in game:
            print("ERRO: gancho das artes não encontrado", file=sys.stderr); return 1
        i = game.index(alvo); ini = game.rfind("\n", 0, i) + 1
        game = game[:ini] + "  " + bloco + "\n" + game[ini:]
    GAME.write_text(game, encoding="utf-8")
    print(f"ok: {16 - len(faltam)} artes embutidas" + (f"; faltam: {', '.join(faltam)}" if faltam else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
