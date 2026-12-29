# Registro Gordon — Workspace multiambiente
- Adicionado `README_GORDON.md` com regras de trabalho e ciclo de validação.
- Adicionado `docs/ARQUIVOS_IMPORTANTES.md` com o inventário operacional.
- Adicionado `configs/environments.json` para separar local, QA, preview e produção.
- Adicionado `configs/models.json` para registrar modelos e regras de seleção.
- Mantida a lógica dos protótipos existentes sem alterações.
# Changelog

## V0.5 — Colisões
- Mantida a mecânica de lançamento aprovada na V0.4.1.
- Colisão aliada sem dano e com transferência de impulso.
- Colisão entre times opostos com dano por impacto.
- Bloqueio de dano repetido durante o mesmo contato.
- Nova colisão após separação pode causar novo dano.
- Diagnóstico visual de impacto.
- HP por unidade e eliminação em 0 HP.

## Visual cinematográfico na arena (29/12/2026)
- Ideias de um reel de jogo 3D adaptadas para a arena 2D: brilho emissivo (bloom) nas luzes e nos golpes, neblina rasteira que se move devagar, facho de farol que varre a arena, chão molhado com poças e reflexo das criaturas, e uma capa de tecido que tremula atrás do monstro lançado.
- Botão novo (✦) na barra da partida liga e desliga o efeito; a escolha fica salva no aparelho.
- Se o aparelho ficar lento, o brilho se desliga sozinho. Com "reduzir movimento" do sistema, a neblina e o farol ficam parados.
- Só desenho: motor, física, IA e regras não mudaram.

## Tela "Monte sua equipe" no visual da Masmorra (29/12/2026)
- Seleção refeita: time em cima, ficha do monstro tocado, lista dos 16 e botão "Batalhar!" sempre visível, com arranjos próprios para celular em pé, celular deitado e computador.
- Retratos usam a arte embutida de 256 px direto, em vez de um canvas de 54 px esticado.
- Tocar em um monstro mostra a ficha; com vaga livre ele já entra no time. Com o time cheio, toque em quem sai. Antes, a troca exigia tirar primeiro.
- Comandante, modo, dificuldade, time rival e Arena de Teste ficam em janelas abertas pelo rodapé.
- Botão de voltar ao menu dentro da partida e na pausa, com confirmação. A pausa ocupa a tela inteira (no celular os botões ficavam cortados).
- Lições: o retrato não cobre mais o texto.
- Motor, física, IA e regras não mudaram.

## Menu inicial: Masmorra (29/12/2026)
- `index.html` virou um menu de masmorra: perfil, ajustes, seis monstros que se revezam em três cenários, Jogar, Treino e Dupla; Exército e Clã aparecem como "em breve".
- Cada botão entra direto no modo, por `BATALHA_CENTRALIZADA.html#jogar`, `#treino` e `#dupla`. Sem isso no endereço, a tela "Escolha como jogar" continua valendo.
- Ajustes liga e desliga o som das batalhas.
- "ELO ARENA" trocado por "ESTILINGADO" em todos os arquivos, menos em `TESTgordon/TESTE26gordon.html` (base histórica).
- Motor, física, IA e regras não mudaram.
- Correção: a batalha mostra "Carregando…" até os botões funcionarem; as duas imagens grandes embutidas viraram WebP e a página caiu de 6,3 MB para cerca de 1,8 MB.
- Pendente: `tools/build-portal-unico.py` ainda espera o portal antigo.

## V0.4.1 — Hotfix do estilingue
- Corrigido bug em que soltar o mouse/toque não lançava a unidade.
- Removida dependência de confirmação separada.
- P1 e P2 mantêm referências independentes.
- Unidade do disparo é capturada no início do arrasto.
- Pointer capture revisado.
- Arrasto curto cancela o lançamento.

## V0.4 — Física, dano e cenário
- Separação entre unidade selecionada e unidade em movimento.
- Dano por impacto.
- Bloqueio de dano duplicado.
- Início da evolução visual do terreno.
- Grid reduzido gradualmente.

## V0.3 — Movimento + dano
- HP individual.
- Dano proporcional à força do impacto.
- Eliminação em 0 HP.

## V0.2 — Movimento
- Seleção de unidade.
- Slingshot.
- Força proporcional ao arrasto.
- Previsão de trajetória.
- Ricochete.
- Atrito.
- Alternância de turnos.

## V0.1 — Protótipo inicial
- Arena básica.
- Lançamento.
- IA simples.
- Dano e turnos iniciais.


## 2026-10-26 — Organização da base e correção do Ímã
- Adicionada a build-base `TESTE LULA 26 - ARRASTO CORRIGIDO`.
- Adicionada a build `TESTE LULA 26 - IMÃ DANO ALIADO CORRIGIDO`.
- Corrigido o dano de parede/bumpeamento aplicado a unidades da equipe do lançador durante o próprio lançamento.
- Versionada a biblioteca modular com tabelas JSON, CSS, JavaScript, assets, compilador e documentação.
- Adicionados índice, checklist e registro de progresso para guiar as próximas rodadas.

## CAM-01 — Cópia de captura de câmera
- Criada cópia isolada da base TESTgordon/TESTE26gordon.html em uilds/camera-captura-2026-10-26_16-01-58/.
- Registrado ambiente PC inicial em environment-pc.json.
- Nenhuma mecânica ou configuração da base foi alterada.



## 2026-10-29 — Comandos de batalha centralizados
- Nova cópia de interface em `TESTgordon/BATALHA_CENTRALIZADA.html`; base `TESTE26gordon.html` preservada.
- Habilidades reunidas abaixo do campo, especial central em destaque e pausa/som agrupados acima da arena.
- Botões de batalha com alvo mínimo de 44 px; no celular, habilidades distribuídas em duas colunas e página com rolagem para manter acesso aos painéis.
- `npm run serve:gordon` abre a nova cópia; a base segue disponível pelo nome original.
- Chromium/Playwright: 1440×900, 768×1024, 390×844 e 360×740 sem overflow horizontal ou erros JavaScript; pausa/retomada verificadas. Sobrecarga consumiu energia e foi desabilitada após uso. Arena de Teste mantém a barra oculta.
- Todos os scripts originais foram comparados e preservados; apenas um script de disposição foi acrescentado. Validação em aparelho Android físico permanece pendente.


## 2026-10-29 — Preparação do GitHub Pages
- Adicionados `npm run build:pages` e workflow de publicação em pushes para `main`.
- Artefato estático contém a build centralizada como `index.html` e `.nojekyll`, sem fontes ou documentação.
- Instruções de ativação e verificação em `docs/GITHUB_PAGES.md`.

## 2026-12-22 — Vibração nas batidas
- `TESTgordon/BATALHA_CENTRALIZADA.html`: o celular vibra nas batidas (50 ms), em padrão triplo nos combos, mais forte no KO e em sequência na vitória.
- Funciona em Android; o Safari do iPhone ignora vibração. Nenhuma regra de jogo foi alterada.
- Testado em Chromium 390×844: página sem erros e vibração disparada numa batida real da partida.
- Todo toque na tela vibra de leve (35 ms), inclusive no início do arrasto.
