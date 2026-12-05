#!/usr/bin/env python3
"""Gera um único HTML com o portal novo e o jogo embutidos.

Entradas (relativas à raiz do repositório):
  index.html                          home mobile (botões apontam para o jogo)
  assets/css/portal.css               estilo do portal
  assets/img/portal/arena.svg         arte do hero
  builds/ESTILINGADO_jogo_cara_nova.html build de batalha com o tema (gerada por build-cara-nova.py)

Saída: builds/ESTILINGADO_portal_unico.html

Os botões JOGAR AGORA, Arena de Treino e Jogo Livre abrem o jogo em tela
cheia dentro da mesma página; o botão "‹ Início" fecha e para o jogo.
"""
import base64
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "builds" / "ESTILINGADO_portal_unico.html"
GAME_HREF = 'href="TESTgordon/BATALHA_CENTRALIZADA.html"'


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def main() -> int:
    page = read("index.html")
    css = read("assets/css/portal.css")
    game = read("builds/ESTILINGADO_jogo_cara_nova.html")

    # Nenhuma referência externa no jogo: senão o arquivo único quebraria.
    refs = re.findall(r'(?:src|href)="([^"]+)"', game)
    external = [r for r in refs if not r.startswith(("data:", "#", "blob:"))]
    if external:
        print("ERRO: o jogo tem referências externas:", external[:5], file=sys.stderr)
        return 1

    if page.count(GAME_HREF) != 2:
        print("ERRO: esperava 2 botões para o jogo, achei", page.count(GAME_HREF), file=sys.stderr)
        return 1

    svg_b64 = base64.b64encode((ROOT / "assets/img/portal/arena.svg").read_bytes()).decode("ascii")
    page = page.replace(
        '<link rel="stylesheet" href="assets/css/portal.css">',
        f"<style>\n{css}\n</style>",
    )
    page = page.replace(
        'src="assets/img/portal/arena.svg"',
        f'src="data:image/svg+xml;base64,{svg_b64}"',
    )
    page = page.replace(GAME_HREF, 'href="#jogo" data-abrir-jogo')

    # Dentro do portal, o botão "‹ Início" fica por cima do topo do jogo:
    # desloca o conteúdo do jogo para baixo só nesta cópia embutida.
    game_no_portal = game.replace(
        "</head>", "<style>html body{padding-top:56px !important}</style>\n</head>", 1
    )
    overlay = (
        '<div id="jogo" class="overlay" hidden>'
        '<button type="button" class="back" id="voltar">‹ Início</button>'
        f'<iframe id="frame" title="Jogo ESTILINGADO" data-src="{html.escape(game_no_portal, quote=True)}"></iframe>'
        "</div>"
    )
    script = """<script>
(function () {
  var overlay = document.getElementById('jogo');
  var frame = document.getElementById('frame');
  var voltar = document.getElementById('voltar');
  var pendentes = [];
  // Cliques nos botões do próprio jogo, em sequência, para chegar direto ao destino.
  var MODOS = {
    jogo: ['modeGameBtn'],
    treino: ['modeGameBtn', 'testArenaOpenBtn']
  };
  function abrir(e) {
    e.preventDefault();
    pendentes = (MODOS[this.getAttribute('data-modo')] || []).slice();
    frame.srcdoc = frame.getAttribute('data-src');
    overlay.hidden = false;
  }
  function fechar() {
    pendentes = [];
    frame.srcdoc = '';
    overlay.hidden = true;
  }
  function proximo() {
    var doc = frame.contentDocument;
    var id = pendentes.shift();
    var botao = doc && id && doc.getElementById(id);
    if (botao) botao.click();
    if (pendentes.length) setTimeout(proximo, 350);
  }
  frame.addEventListener('load', function () {
    if (!pendentes.length || !frame.srcdoc) return;
    setTimeout(proximo, 150);
  });
  document.querySelectorAll('[data-abrir-jogo]').forEach(function (a) {
    a.addEventListener('click', abrir);
  });
  voltar.addEventListener('click', fechar);
})();
</script>"""
    page = page.replace(
        '<link rel="icon"',
        '<style>.overlay{position:fixed;inset:0;z-index:50;background:#000}'
        '.overlay[hidden]{display:none}.overlay iframe{width:100%;height:100%;border:0}'
        '.overlay .back{position:absolute;top:8px;left:8px;z-index:51;min-height:48px;'
        'padding:0 14px;border-radius:14px;border:2px solid rgba(248,247,255,.5);'
        'background:rgba(10,16,48,.85);color:#f8f7ff;font:700 15px system-ui,sans-serif}</style>'
        '<link rel="icon"',
        1,
    )
    page = page.replace("</main>", "</main>" + overlay, 1)
    page = page.replace("</body>", script + "</body>", 1)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    print(f"ok: {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
