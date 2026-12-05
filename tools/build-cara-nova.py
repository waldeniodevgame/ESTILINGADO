#!/usr/bin/env python3
"""Gera o jogo com a cara nova: a build de batalha + tema de estilo.

Entrada: TESTgordon/BATALHA_CENTRALIZADA.html (motor intacto)
         tools/tema-cara-nova.css (só CSS, injetado antes de </head>)
Saída:   builds/ESTILINGADO_jogo_cara_nova.html
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "TESTgordon" / "BATALHA_CENTRALIZADA.html"
THEME = ROOT / "tools" / "tema-cara-nova.css"
OUT = ROOT / "builds" / "ESTILINGADO_jogo_cara_nova.html"


def main() -> int:
    game = SRC.read_text(encoding="utf-8")
    theme = THEME.read_text(encoding="utf-8")
    if "</head>" not in game:
        print("ERRO: a build não tem </head>", file=sys.stderr)
        return 1
    refs = re.findall(r'(?:src|href)="([^"]+)"', game)
    external = [r for r in refs if not r.startswith(("data:", "#", "blob:"))]
    if external:
        print("ERRO: referências externas:", external[:5], file=sys.stderr)
        return 1
    page = game.replace("</head>", f"<style>\n{theme}\n</style>\n</head>", 1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    print(f"ok: {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
