# Física de impacto e Ressalto

Vale para `TESTgordon/BATALHA_CENTRALIZADA.html`. A base `TESTE26gordon.html` não foi alterada e serve de "antes".

## Onde ajustar

Os números ficam em dois blocos no começo do motor: `IMPACT` (física) e `RESSALTO` (poder).

| Ressalto (proposta de playtest) | Valor | Campo |
| --- | ---: | --- |
| Custo de energia | 3 | `cost` |
| Ricochetes que carregam, por lançamento | 2 | `maxBounces` |
| Velocidade após o ricochete | +12% | `speedGain` |
| Teto de velocidade sobre o lançamento | 115% | `maxLaunchFactor` |
| Dano por carga no primeiro adversário | +8 | `damagePerBounce` |
| Empurrão por carga | +20% | `pushPerBounce` |
| Percurso mínimo para carregar | 60 px | `minTravel` |

Obstáculos que contam: paredes, Capitão aliado e a barreira da Tartaruga na Arena de Teste.
Indisponível para Olho Tirano, Bruxa do Caldeirão e Necromante já preso, que não são arremessados.
Necromante de Cinzas ganha só velocidade, porque o contato dele não causa dano.

## Exceções a "para no primeiro adversário"

Ladrão Fantasma, Goblin Estilingue, Mímico Faminto e Bobo da Corte Maldito (`keepsMoving`), pelas fichas deles.
O especial do Arqueiro Esqueleto continua atravessando o primeiro inimigo.

## Conferir

- `npm run test:fisica`: testes de regra.
- `npm run medir:fisica`: tabela antes e depois.
