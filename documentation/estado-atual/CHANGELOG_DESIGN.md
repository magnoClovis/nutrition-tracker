> **Cópia documental — histórico de entregas.** Fonte: `/CHANGELOG_DESIGN.md`, sincronizada em 21/12/2026. O original da raiz continua sendo a fonte operacional.

# Trofia — Changelog de Design e UX

Este documento registra continuamente rodadas de ajustes visuais e de
experiência do usuário. Bugs técnicos continuam catalogados separadamente em
`bug-inventory.txt`.

Cada rodada deve receber uma seção datada, um título curto e uma tabela com o
escopo, os principais arquivos afetados e a referência de implementação.

## 2026-12-21 — RV-35 · Auditoria da versão 38 e correções em validação

A versão 38 foi publicada no teste interno em 20/12. Os ajustes abaixo são posteriores a esse pacote. A evidência por estado e tema está na matriz de 308 verificações e no histórico da frente Trofia-UIUX.

| Escopo | Arquivos | Referência |
| --- | --- | --- |
| Exclusão de pesagem e seleção dos cinco gráficos | autosave-scheduler.js, metrics-screen.js, body-metrics-charts.js | RV-35.01 e .06 |
| Erros de foto, verificação de e-mail e abertura preventiva sem alterar a animação | image-meal-screen.js, image-meal-analysis-screen.js, verify-email-screen.js | RV-35.02 a .04 |
| Água com lápis e exclusão confirmada na linha de hoje, sugestões com ingredientes e porções primeiro | diary-screen.js, ga-result-card.js, nutrition-tracker-controller.js | RV-35.05 e .07 |
| Temas, traduções, 36 passos de ajuda, doses, refeições e revisão da porção | one-ui.css, tutorial-overlay.js, pantry-screen.js, add-screen.js | RV-35.08 e .09 |
| Busca externa explícita, erro distinto de ausência de resultados e estado da IA | open-food-facts.js, settings-panel.js, pantry-screen.js, add-screen.js | RV-35.10 |
| Integração da Despensa e proteção contra reutilização do código anterior | nutrition-tracker-controller.js, tests/unit/nutrition-tracker-controller.test.js | RV-35.11, dbb18e1 e 86b27ea |

A persistência autenticada 5/5 precedeu a integração. Em 86b27ea foram confirmados 1.766 unitários, build Vite e verificações locais de busca e porção. Os checks de 593e2ae não cobrem esses commits.

## 2026-12-20 — RV-34 · Entrada numérica em validação local

| Escopo | Arquivos | Referência |
| --- | --- | --- |
| Teclado unificado do perfil, da composição e dos nutrientes, unidades, sinais e modo automático | metrics-screen.js, nutrition-tracker-controller.js, one-ui.css | MetricsScreen.dc.html, FLOW §4.2 e §5.5, telas 22 a 24 |
| Limites e preservação do valor ao cancelar | tests/unit/metrics-screen.test.js e Chromium local | Sete larguras nos dois temas. Reabertura autenticada e Galaxy pendentes. |

## 2026-12-20 — RV-33 · Metas de nutrientes em validação local

| Escopo | Arquivos | Referência |
| --- | --- | --- |
| Lista, origem, unidades, edição isolada e retorno ao automático | metrics-screen.js, nutrition-tracker-controller.js, one-ui.css | MetricsScreen.dc.html, FLOW §4.3 e tela 19 nos dois temas |
| Estado local e preservação das demais metas | tests/unit/metrics-screen.test.js, tests/unit/nutrition-tracker-controller.test.js | Chromium em sete larguras e três idiomas. Persistência autenticada pendente. |

## 2026-12-20 — RV-32 · Seletores de Metas em validação local

| Escopo | Arquivos | Referência |
| --- | --- | --- |
| Seleção de atividade e objetivo, foco e confirmação | choice-field.js, metrics-screen.js, nutrition-tracker-controller.js, one-ui.css | MetricsScreen.dc.html, FLOW §5.4 e imagens 20 e 21 em claro e escuro |
| Testes de seleção e geometria | tests/unit/metrics-screen.test.js, tests/smoke/metrics-choice-field.visual.spec.js | Sete larguras no Chromium local. Prova autenticada pendente. |

## 2026-12-20 — RV-31 · Metas e perfil em validação local

| Escopo | Arquivos | Referência |
| --- | --- | --- |
| Metas por tipo de dia, lista condicional e edição com confirmação | metrics-screen.js, choice-field.js, one-ui.css, tutorial-overlay.js | MetricsScreen.dc.html e 18-goals-top nos dois temas |
| Comparação com o Diário e contrato dos seletores | tests/unit/metrics-screen.test.js, tests/smoke/metrics-choice-field.visual.spec.js | Chromium local em sete larguras. Validação autenticada pendente. |

## 2026-12-20 — Auditoria 37 · Abertura e Métricas

| Item | Ajuste local | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Estabilidade do centro antes da pulsação no Android | index.html e fixture legada | H2 e gravações do Galaxy |
| 2 | Confirmação flutuante, contraste de relatórios e edição com mudança válida | app-header-navigation.js, nutrition-tracker-controller.js, metrics-screen.js e one-ui.css | Metrics Journey 05, 11 e 12 |
| 3 | Preferência de idioma na sessão restaurada | i18n.js e entradas Vite e legada | Auditoria 37 |

## 2026-12-20 — RV-28 a RV-30 · Histórico e pesagens

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Histórico compacto, variação conforme a meta, paginação e disponibilidade de relatórios | `metrics-screen.js`, `one-ui.css` | Metrics Journey 05–06 |
| 2 | Teclado integrado, rascunho com quatro campos, data e validação | `temporal-field.js`, `metrics-screen.js`, `one-ui.css` | 07–10 |
| 3 | Edição preenchida, preservação da altura, proteção do último registro e desfazer | `nutrition-tracker-controller.js`, `metrics-screen.js` | 11–12 e FLOW |

## 2026-12-20 — MARCA-J-MOV · Abertura e entrada no Diário

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | T pulsante, expansão até a H2, pingo âmbar e entrada suave da tela. Assinatura estática para quem reduz movimento. | `index.html`, `one-ui.css`, fixture legada e testes de abertura | Vídeos aprovados nos temas claro e escuro |

## 2026-12-20 — MARCA-J · Identidade Trofia no Android e na web

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Ícone I4 em degradê, variante temática monocromática e abertura nativa com superfícies diurna e noturna. | `android/app/src/main/res`, `assets/brand`, `scripts/generate-brand-icons.mjs`, `manifest.json` | Rodada J, pacote oficial I4 |
| 2 | Assinatura H2 em curvas nos dois temas da abertura, entrada e cabeçalho com nome do app. | `index.html`, `one-ui.css`, `login-screen.js`, `app-header-navigation.js` | H2 aprovada, biblioteca I8 Livre |

## 2026-10-12 — I4-B antecipada em paralelo

Referência geral: depois do fechamento da I4-A, o usuário antecipou expressamente a orquestração do sheet Adicionar sem interromper I8-A e I10-A. A alteração não muda a prioridade geral das quatro abas nem inclui Barcode.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | A I4-B avança em worktree própria, em paralelo ao fechamento de I8-A/I10-A, com serialização obrigatória apenas dos gates autenticados; implementação e gate local integral estão verdes, restando PR, CI e merge. | `add-screen.js`, controller, navegação, `one-ui.css`, testes e documentação | I4-B — em andamento desde 12/10/2026 |
| 2 | O sheet Adicionar reúne destino e horário no cabeçalho, repetição recente em um toque com Undo, entrada manual explícita e retorno ao contexto de origem. | `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, fluxo Adicionar e persistência diária existente | Escopo funcional aprovado; Barcode permanece fora |

## 2026-10-11 — Métricas recebida e quatro abas no caminho crítico

Referência geral: auditoria integral do pacote `UI_visuals/trofia-metrics-journey`, com FLOW aprovado, referência interativa e 46 PNGs claro/escuro. O planejamento passa a cobrir as quatro abas principais e adota duas passagens para priorizar sua entrega.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | A I10 deixa de ser placeholder e é dividida em I10-A (shell/jornada), I10-B (gráficos/composição/previsão), I10-C (pesagens/histórico) e I10-D (metas/perfil/nutrientes). Modelos, callbacks e hooks tutoriais atuais devem ser preservados. | `UI_visuals/trofia-metrics-journey`, `metrics-screen.js`, `body-metrics-model.js`, `body-metrics-charts.js`, cálculos/metas, i18n e testes | I10-A–D — planejamento aprovado; código não iniciado |
| 2 | A prioridade passa a ser uma primeira passagem pelos núcleos visuais de Diário, Alimentos/Despensa, Semana e Métricas, seguida da conclusão funcional das quatro abas. I4-B/C, I5-R, I6-E e I7 ficam fora do caminho crítico enquanto não forem pré-requisitos. | `UI-VISUALS-FATIAMENTO.md`, I6, I8, I9 e I10 | Ordem aprovada em 11/10/2026 |
| 3 | Configurações poderá ser redesenhada futuramente quando chegar novo material; essa reabertura será registrada como I5-R e não apagará nem reclassificará entregas históricas anteriores. | Futuro pacote de Configurações, `settings-panel.js`, D7 | I5-R — aguardando desenho |

## 2026-10-10 — I4 aprovada e pacotes `UI_visuals` distribuídos

Referência geral: protótipo HTML externo da I4 aprovado, decisões textuais de escopo e auditoria dos dois pacotes locais `UI_visuals`. A I4-A entrou em implementação nesta worktree; os demais pacotes gerados continuam sendo referência sob revisão e não aprovação automática.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | A I4-A adota o FAB estendido “Adicionar” e um menu com quatro caminhos: tirar foto, descrever refeição, montar manualmente e usar refeição salva. Código de barras continua fora. No mesmo PR/gate, launcher e equivalentes web passam à marca “T + folha”, com safe zones e variantes Android/web; texto, aura, pulso e screenshot ficam fora do asset estático. O runtime, os assets determinísticos e a cobertura focada já foram implementados; os recortes autenticados e gates completos estão pendentes. | Protótipo `i4-create-menu-prototype`, navegação/Diário, fluxo Adicionar, `one-ui.css`, `mipmap-*`, adaptive/round/monochrome icon, favicon/PWA/Apple Touch Icon | I4-A — implementação em andamento |
| 2 | A antiga I4-D foi absorvida pela I4-A por ser uma alteração pequena e compartilhar a mesma entrega; não haverá fatia, PR ou gate independente para o ícone. | Documentação I4-A e verificadores Android/Vite | Redistribuição aprovada em 10/10/2026 |
| 3 | A I6-A inclui avatar por iniciais, data/cabeçalho, resumo e navegação. Upload de fotografia de perfil não entra nesta fatia. | `app-header-navigation.js`, perfil existente, Configurações, `diary-screen.js`, `one-ui.css` | I6-A — direção aprovada; composição final pendente |
| 4 | A I6-B concentra timeline, água, Agora, próximo horário e estados vazio/parcial/preenchido, sem omitir refeições ou ações reais. | `diary-screen.js`, água/entradas, i18n e Playwright | I6-B — referência sob revisão |
| 5 | A validação futura deve cobrir todas as refeições configuradas, listas e nomes longos, claro/escuro, PT/EN/ES, fonte a 200%, mobile e uma decisão separada para desktop, preservando o contrato já entregue por D2. | Protótipo futuro da I6, `one-ui.css`, testes unitários e visuais legado/Vite | I6 — requisito planejado; implementação não iniciada |
| 6 | O primeiro pacote foi separado em I4-B (sheet/orquestração), I4-C (pesquisa/bandeja) e I6-C (histórico/calendário), além das integrações com I4-A/I6-A/I6-B. Barcode permanece pendente. | `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, `UI-VISUALS-FATIAMENTO.md` | Subfatias formais; referências sob revisão |
| 7 | O segundo pacote foi separado em I6-D (nutrientes/IA), I6-E (suplementos/notas) e I6-F (detalhe da refeição). I6-E exige auditoria de dados; nenhuma delas compartilha gate ou merge obrigatório. | `UI_visuals/trofia-diary-supplements-notes-meal-detail`, modelos diário/nutricional e persistência | Subfatias formais; visuais sob revisão |
| 8 | Classificação diária, pontos semanais/mensais, totais de consistência e mensagens derivadas foram atribuídos à I7. O pacote não define todo o contador opcional nem substitui o protótipo da I7. | `daily-nutrition-model.js`, metas/médias, Configurações e i18n | I7 — escopo refinado; implementação não iniciada |
| 9 | O diretório `handoff/` é consolidação, não terceira parte. Câmera e resultado continuam nas CAM-RED já existentes; I4 apenas encaminha a foto e reutiliza `MealResultSheet`. | CAM-RED-7/8/9, I4 e `MealResultSheet` | Limite entre frentes preservado |

## 2026-09-26 — I2: protótipo aprovado do registro progressivo

Referência geral: protótipo HTML externo aprovado antes da implementação; nenhum arquivo de runtime foi alterado nesta etapa.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | O cadastro passa a apresentar uma decisão por tela, com indicador de progresso, Voltar/Continuar e revisão antes de salvar. | Protótipo `i2-registro-progressivo.html`; futuros `login-screen.js` e `required-profile-modal.js` | I2 — protótipo aprovado; runtime pendente |
| 2 | As sete etapas cobrem nome, nascimento, opção usada pelo cálculo atual, peso/altura, atividade, objetivo com magnitude/prazo quando aplicável e revisão final. | ChoiceField/TemporalField, validação e cálculo nutricional existente | Núcleo essencial confirmado |
| 3 | As transições devem ser fluidas e dinâmicas, sem aparecimento abrupto, mantendo alternativa compatível com `prefers-reduced-motion`. | CSS de transição, foco e futura cobertura Playwright | I2 — requisito aprovado |
| 4 | PT/EN/ES e claro/escuro preservam a mesma ordem, explicações e hierarquia. Perguntas opcionais vistas em referências — padrão alimentar, restrições, refeições e rotina — exigem decisão futura sobre necessidade e privacidade; não entram implicitamente em I2. | i18n, privacidade e futuro contrato de perfil | Fora do núcleo aprovado |
| 5 | O protótipo aprovado permanece como especificação visual anterior ao código. | `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\i2-registro-progressivo.html` | Aprovado em 26/09/2026 |

## 2026-09-26 — D3: protótipo aprovado da tela Alimentos desktop

Referência geral: protótipo HTML externo aprovado antes da implementação; nenhum arquivo de runtime foi alterado nesta etapa.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | A tela deixa de se comportar como uma coluna mobile centralizada e passa a usar a largura disponível em uma grade desktop: biblioteca no painel principal, ações/refeições salvas em trilho auxiliar e suplementos em terceira coluna somente em 1920 px. | Protótipo `d3-alimentos-desktop.html`; futuros `pantry-screen.js`, `src/components/pantry-screen.js`, `one-ui.css` | D3 — protótipo aprovado; runtime pendente |
| 2 | O painel principal mantém busca como entrada dominante e posiciona código de barras e “Novo alimento” como ações complementares. Linhas da biblioteca exibem ícone, nome, porção e macronutrientes sem exigir abertura prévia. | Busca, biblioteca de alimentos, ícones SVG e shell D1 | D3 — protótipo aprovado |
| 3 | A responsividade preserva prioridades: 1440 px usa duas áreas equilibradas; 1920 px abre a coluna de suplementos; 1280 px compacta o conjunto e pode ocultar gordura na linha, sem remover nome, porção, calorias ou ações. Estados vazio e preenchido mantêm a mesma grade. | Breakpoints 1280/1440/1920 px, estados vazio/preenchido | D3 — protótipo aprovado |
| 4 | A linguagem visual segue D1/D2: Glass UI, superfícies arredondadas, sombra contida, espaçamento arejado, verde para ação principal, teal para nutrição e âmbar/azul apenas como diferenciação semântica. Ícones são lineares, simples e proporcionais. | Tokens visuais claro/escuro e iconografia | Referência futura para mobile; não copiar proporções desktop literalmente |
| 5 | O protótipo cobre claro/escuro, vazio/preenchido e 1280/1440/1920 px. Uma eventual adaptação mobile deve reaproveitar hierarquia, tokens e estilo de ícones, mas receber composição, densidade e aprovação próprias; D3 não altera mobile. | `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\d3-alimentos-desktop.html` | Aprovado em 26/09/2026 |

## 2026-09-26 — I1: protótipo aprovado do carregamento animado

Referência geral: protótipo HTML externo aprovado antes da implementação; nenhum arquivo de runtime foi alterado nesta etapa.

| Item | Mudança aprovada | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | A espera inicial usa a marca Trofia como foco central, com aura discreta e pulso/expansão progressivos, substituindo a sensação de tela parada ou spinner genérico. | Protótipo `i1-carregamento-animado.html`; futuros bootstrap/loading e CSS | I1 — protótipo aprovado; runtime pendente |
| 2 | A sequência demonstra permanência mínima pretendida de 800–1000 ms, reprodução controlada e mensagens localizadas honestas, sem inventar fases técnicas que o bootstrap não fornece. | Temporização futura, i18n PT/EN/ES e futura cobertura Playwright | I1 — protótipo aprovado |
| 3 | Claro e escuro preservam contraste e identidade; `prefers-reduced-motion` mantém marca, estado e transição perceptíveis sem pulsação/escala contínua. | Tokens de tema e media query de movimento reduzido | I1 — protótipo aprovado |
| 4 | O escopo aprovado se limita ao carregamento do app; não redefine loaders internos, splash nativa ou estados de câmera. | `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\i1-carregamento-animado.html` | Aprovado em 26/09/2026 |
## 2026-09-26 — D2: Diário responsivo em telas largas

Referência visual aprovada: `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\d2-diario-desktop.html`. A implementação está em andamento; PR ainda não determinado.

| Item | Mudança | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | O resumo desktop passa a usar quatro cards proporcionais — calorias, proteína, carboidratos e água — com valor/meta, barra de progresso e ícone linear semântico. Os dois cards e a hierarquia existentes no mobile permanecem inalterados. | `diary-screen.js`, `one-ui.css` | D2 — em andamento |
| 2 | Em 1280/1440/1920px, o Diário usa uma área principal ampla para refeições e um trilho contextual para água, estado do dia, notas, suplementos e ações, eliminando a coluna de celular e o posicionamento absoluto que causava sobreposição. | `one-ui.css` | D2 — em andamento |
| 3 | A linguagem visual aprovada usa ícones lineares, raios de bloco/control já existentes, superfícies Glass UI discretas, cores nutricionais semânticas e espaçamento progressivo. Esse vocabulário fica documentado para futura adaptação mobile, fora do escopo desta fatia. | `CHANGELOG_DESIGN.md`, documentação de estado/histórico | D2 — em andamento |
| 4 | A cobertura protege separação desktop/mobile, quatro cards sem interseção, ausência de overflow, estados vazio/preenchido, temas claro/escuro e larguras 1280/1440/1920 nos runtimes legado e Vite. | `tests/unit/desktop-diary-layout.test.js`, `tests/unit/diary-screen.test.js`, `tests/smoke/desktop-diary.visual.spec.js` | D2 — em andamento |

## 2026-09-10 — D1: shell desktop, cabeçalho e navegação

Referência geral: PR draft [#187](https://github.com/magnoClovis/nutrition-tracker/pull/187), commit [`80f9056`](https://github.com/magnoClovis/nutrition-tracker/commit/80f9056).

| Item | Mudança | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Removida a margem negativa de `42px` que colocava a navegação desktop sobre o peso/IMC e os indicadores do cabeçalho. A barra passa a ocupar toda a largura útil do shell, com margem positiva e alinhamento de até `1080px`. | `app-header-navigation.js`, `one-ui.css` | PR #187 — em andamento |
| 2 | Os hosts standalone do Diário e interno das demais abas receberam identificação explícita para compartilhar o mesmo contrato visual sem alterar a navegação fixa de mobile. | `app-header-navigation.js`, `tests/unit/app-header-navigation.test.js` | PR #187 — em andamento |
| 3 | Adicionada cobertura de regressão estrutural e visual: ausência de margem negativa, alinhamento lateral, inexistência de interseção com status/peso, ausência de overflow, três larguras desktop e temas claro/escuro. | `tests/unit/desktop-shell-layout.test.js`, `tests/smoke/desktop-shell.visual.spec.js` | PR #187 — em andamento |

## 2026-09-01 — S9: diálogo genérico do Trofia

Referência geral: PR [#172](https://github.com/magnoClovis/nutrition-tracker/pull/172), commit [`40795f3`](https://github.com/magnoClovis/nutrition-tracker/commit/40795f3).

| Item | Mudança | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Criado `GenericDialog` reutilizável para aviso, confirmação comum/destrutiva e entrada de texto, com portal, foco contido/restaurado, Escape/Enter, Android Back, HTML/ARIA nativo, temas claro/escuro e visual One UI 8/Glass UI. | `generic-dialog.js`, `src/components/generic-dialog.js`, `one-ui.css`, entrypoints | PR #172 |
| 2 | Substituídos os cinco usos ativos de `alert`, `confirm` e `prompt`: erro de exportação, água personalizada, exclusão de refeição salva, substituição de dia importado e redirecionamento de feedback. | `backup-modal.js`, `nutrition-tracker-controller.js` | PR #172 |
| 3 | Adicionada cobertura unitária e visual autenticada em legado/Vite, desktop/mobile e claro/escuro; o overlay foi elevado acima do modal de backup para preservar interação e leitura. | testes de `generic-dialog`, hosts e `tests/smoke/generic-dialog.visual.spec.js` | PR #172 |

## 2026-08-31 — S8: checkboxes e sliders semânticos

Referência geral: PR mesclado [#166](https://github.com/magnoClovis/nutrition-tracker/pull/166), commits [`9a7194b`](https://github.com/magnoClovis/nutrition-tracker/commit/9a7194b), [`597457b`](https://github.com/magnoClovis/nutrition-tracker/commit/597457b) e [`4f59fc0`](https://github.com/magnoClovis/nutrition-tracker/commit/4f59fc0); CI autenticado [`33446146673`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33446146673).

| Item | Mudança | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Criados `CheckboxField` e `SliderField` reutilizáveis com aparência One UI 8/Glass UI e semântica HTML nativa preservada. Checkboxes usam formato quadrado arredondado único nos dois temas; ranges mantêm teclado, leitor de tela, `min`, `max` e `step`. | `selection-controls.js`, `src/components/selection-controls.js`, `one-ui.css` | PR #166 — mesclado |
| 2 | Migradas a seleção múltipla de alimentos e as opções avançadas da sugestão de refeição, incluindo sliders de tamanho e flexibilidade de proteína. | `diary-screen.js`, entrypoints e testes | PR #166 — mesclado |
| 3 | Migrada a seleção de categorias da restauração de backup acessada por Configurações, sem alterar lógica de backup ou persistência. | `backup-modal.js`, entrypoints e testes | PR #166 — mesclado |

## 2026-07-31 — Correções visuais e refinamentos de uso

Referência geral: este PR draft.

| Item | Mudança | Arquivos principais | Referência |
|---:|---|---|---|
| 1 | Eliminada a duplicação do tooltip de ontem nos gráficos semanais de proteína e calorias. | `week-screen.js`, `tests/unit/week-screen.test.js` | Este PR, Fatia 1 |
| 2 | Reposicionado o botão contextual de ajuda para não sobrepor a navegação de data, o botão Hoje ou o fechamento do modal Adicionar; a navegação de data passou a acomodar duas linhas. | `nutrition-tracker-controller.js`, `add-screen.js`, `meal-review-modal.js` e testes correspondentes | Este PR, Fatia 2 |
| 3 | Centralizados “Nutrientes” e a seta de expansão como um único bloco horizontal no Diário. | `diary-screen.js`, `tests/unit/diary-screen.test.js` | Este PR, Fatia 1 |
| 4 | Adicionado o item “Trofia IA” sem remover “Configurações”. O novo modal apresenta o estado da última chamada da sessão sem round-trip adicional; o Worker passou a distinguir limites por usuário, globais e diários no contrato 429. O deploy dessa alteração do Worker fica para depois do merge. | `nutrition-tracker-controller.js`, `ai-client.js`, `worker/src/ai-worker.js`, `src/composite/android-back-navigation.js`, `app.js`, `nutrition-tracker.jsx` e testes correspondentes | Este PR, Fatia 7 |
| 5 | Auditados o fluxo e os requisitos da futura tela “Dados de usuário”. A implementação de nome, sobrenome e troca confirmada de e-mail foi separada desta rodada por envolver reautenticação real e terá PR próprio. | Nenhum arquivo de produto alterado nesta rodada | PR separado — Tarefa 0 pendente |
| 6 | O modal de registro de refeição agora fecha somente após persistência bem-sucedida e retorna à aba, data e posição de rolagem de origem. Erros de validação, IA ou persistência mantêm o fluxo aberto. | `nutrition-tracker-controller.js`, `meal-review-modal.js` e testes correspondentes | Este PR, Fatia 4 |
| 7 | O Diário passou a ocultar categorias vazias, exibir um único botão global “+ Adicionar” e ordenar categorias preenchidas pelo horário real mais antigo, com a ordem histórica como fallback e desempate. | `diary-screen.js`, `nutrition-tracker-controller.js` e testes correspondentes | Este PR, Fatia 5 |
| 8 | Compactado o registro de água em um resumo colapsável com total, meta e barra fina; valores rápidos, valor personalizado, registros e ajuste de meta permanecem disponíveis ao expandir. | `diary-screen.js`, `nutrition-tracker-controller.js`, `tests/unit/diary-screen.test.js` | Este PR, Fatia 6 |
| 9 | Adicionado o controle discreto “+ Informar horário” ao registro de refeição. Quando aberto, o horário escolhido é aplicado a todos os itens; quando não utilizado, permanece o horário do sistema no momento da gravação. | `add-screen.js`, `nutrition-tracker-controller.js` e testes correspondentes | Este PR, Fatia 3 |
