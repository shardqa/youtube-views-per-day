# YouTube Views Per Day

Extensao para Firefox que calcula e exibe a media de visualizacoes por dia em videos do YouTube.

O objetivo e ajudar a identificar rapidamente videos com maior tracao (principalmente em cards de recomendacao/busca e na pagina de watch).

## O que a extensao faz

- Pagina de video (`/watch`): adiciona um badge com `~X views/dia (Yd)`.
- Cards de video (home, busca, sidebar, grid, playlists): adiciona um badge compacto `~X/dia`.
- Classifica por faixa de cor:
  - `vpd-low`: abaixo de `mediumMin`
  - `vpd-medium`: entre `mediumMin` e `highMin`
  - `vpd-high`: acima de `highMin`
- Permite configurar os limites (`mediumMin` e `highMin`) via pagina de opcoes.
- Reprocessa badges em navegacao SPA do YouTube e em mudancas dinamicas de DOM.

## Como funciona (resumo tecnico)

1. O content script e injetado em `*://*.youtube.com/*` (`manifest.json`).
2. Na inicializacao, carrega configuracoes do `browser.storage.sync`.
3. Em `/watch`:
   - extrai visualizacoes do DOM;
   - extrai data de publicacao (JSON-LD/metas) e/ou tempo relativo;
   - calcula `viewsPerDay = views / dias`;
   - insere badge no bloco de informacoes do video.
4. Em listas/cards:
   - identifica texto de views e texto de tempo relativo;
   - converte para numeros (`k`, `m`, `bi`, etc.);
   - calcula views/dia e insere badge no metadata container.
5. Um `MutationObserver` faz debounce e dispara novo processamento quando o YouTube renderiza novos elementos.

## Estrutura do projeto

- `manifest.json`: definicao da extensao e ordem de carregamento dos scripts.
- `styles.css`: estilo e classes de cor dos badges.
- `content/00-core.js`: namespace global, seletores e constantes.
- `content/08-settings.js`: configuracoes, defaults, sincronizacao e refresh.
- `content/01-utils.js`: funcoes utilitarias (formatacao, dias, cor).
- `content/02-parsers.js`: parser de views abreviadas e tempo relativo.
- `content/03-watch-extract.js`: extracao de views/tempo na watch page.
- `content/03-watch-date.js`: extracao de data via JSON-LD/metas.
- `content/04-watch-process.js`: calculo e insercao de badge na watch page.
- `content/05-cards.js`: calculo e insercao de badge em cards.
- `content/06-observer.js`: observer/debounce para updates dinamicos.
- `content/07-navigation-init.js`: hooks de navegacao SPA e bootstrap.
- `options/options.html` e `options/options.js`: interface de configuracao.
- `Makefile`: empacotamento para `.xpi`.

## Instalar localmente no Firefox (desenvolvimento)

1. Abra `about:debugging`.
2. Entre em **This Firefox**.
3. Clique em **Load Temporary Add-on...**.
4. Selecione o arquivo `manifest.json` deste projeto.

Observacao: a extensao temporaria sai ao reiniciar o Firefox.

## Configuracao de limites

Na pagina de opcoes da extensao:

- `mediumMin` (padrao: `10000`)
- `highMin` (padrao: `50000`, sempre maior que `mediumMin`)

Valores invalidos sao normalizados automaticamente no carregamento.

## Build

Gerar pacote `.xpi`:

```bash
make build
```

Comandos disponiveis:

- `make build`: gera `youtube-views-per-day.xpi`
- `make clean`: remove o `.xpi`
- `make rebuild`: clean + build

## Permissoes

- `storage`: salvar e sincronizar limites de classificacao.

Nao ha backend, coleta de dados ou envio de telemetria.

## Limitacoes conhecidas

- O YouTube altera markup com frequencia; alguns seletores podem quebrar com mudancas de layout.
- Parsing de textos depende de formatos de idioma/locale presentes no DOM.
- Em casos sem data confiavel, o calculo depende do tempo relativo encontrado na pagina.
