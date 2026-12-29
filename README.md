# ESTILINGADO

Protótipo HTML5 de arena por turnos com lançamento por arrasto, colisões, combos e habilidades de criaturas. O repositório guarda a build testável e a biblioteca modular usada para editar atributos, CSS e funções sem depender de um único HTML gigantesco.

## Começar por aqui

1. Leia [Índice de desenvolvimento](docs/INDICE_DESENVOLVIMENTO.md).
2. Para jogar a versão publicada, abra [BATALHA_CENTRALIZADA.html](TESTgordon/BATALHA_CENTRALIZADA.html) no navegador ou rode `npm run serve:gordon`.
3. Para editar atributos de forma modular, siga [CMC_Biblioteca/LEIA_PRIMEIRO.md](CMC_Biblioteca/LEIA_PRIMEIRO.md).
4. Registre o resultado de cada rodada no [checklist](docs/CHECKLIST_DESENVOLVIMENTO.md).

## Estrutura

| Caminho | Uso |
|---|---|
| `builds/` | HTMLs completos para teste manual. |
| `CMC_Biblioteca/dados/` | Tabelas JSON de criaturas, arena, física, capitães, efeitos e progresso. |
| `CMC_Biblioteca/src/engine/` | Regras de turno, dano, colisão, IA e habilidades. |
| `CMC_Biblioteca/src/ui/` | Mira, ponteiro, HUD, desenho, efeitos e telas. |
| `CMC_Biblioteca/styles/` | CSS separado por responsabilidade. |
| `CMC_Biblioteca/assets/` | Assets locais do projeto. |
| `CMC_Biblioteca/compilar.py` | Gera `dist/CMC_Modular.html` a partir da biblioteca. |
| `docs/` | Decisões, progresso, QA e checklist. |

## Build atual de teste

A versão publicada é `TESTgordon/BATALHA_CENTRALIZADA.html`. `TESTgordon/TESTE26gordon.html` é a base histórica e não deve ser editada.

As builds `TESTE LULA 26 - ARRASTO CORRIGIDO.html` e `TESTE LULA 26 - IMÃ DANO ALIADO CORRIGIDO.html`, em `builds/`, estão **corrompidas**: a partir do byte 393.216 o conteúdo é ilegível, sem script nem fechamento do HTML, e o jogo não inicia. Elas foram mantidas só como registro.

## Testes automáticos

Precisa do Node.js 20 ou mais novo. Na primeira vez:

```
npm ci
npx playwright install chromium
```

Depois, para rodar partidas completas no navegador contra a versão publicada:

```
npm test
```

Os testes ficam em `tests/partida/` e cobrem equipe, dano, pausa, vitória, derrota, reinício e progresso salvo (casos R01 a R04 e R06). Eles não substituem o teste em um Android real (R05).

## Atenção sobre as duas linhas de trabalho

`TESTgordon/BATALHA_CENTRALIZADA.html` é a referência para testar o jogo. `CMC_Biblioteca/` é a biblioteca editável preservada da linha modular anterior. Não recompile a biblioteca esperando substituir automaticamente a versão publicada: a consolidação entre as duas linhas é uma tarefa pendente e está registrada no checklist.

## Princípios de desenvolvimento

- Uma alteração de mecânica por vez.
- Sempre manter uma build HTML funcional para teste.
- Aliados atravessados podem gerar combo, mas não recebem dano de colisão no turno do lançador.
- Dano por impacto deve ocorrer uma vez por contato válido, sem repetição por frame.
- Não marcar item como concluído sem teste executado.


## Versão para jogar online

A publicação da interface centralizada está preparada para GitHub Pages. Veja [ativação e publicação](docs/GITHUB_PAGES.md). Gere o site com `npm run build:pages`.
