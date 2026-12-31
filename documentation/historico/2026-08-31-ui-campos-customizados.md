# Histórico da frente de UI — campos customizados e seletores do Trofia

## Escopo, autoria e método

Este arquivo registra exclusivamente a frente de UI/UX desenvolvida nesta conversa: substituição de controles nativos do navegador/Android por componentes próprios do Trofia, integração desses componentes nas telas autorizadas e validação visual correspondente. A atribuição foi determinada pela memória integral da conversa e confirmada pelos branches `codex/ui-*`, pelos commits e pelos pull requests citados em cada item.

O registro não reivindica trabalhos intercalados de App Check, arquitetura de dados, score, avaliação nutricional ou IA. Esses PRs aparecem na mesma cronologia da `main`, mas pertencem a outras conversas. Também não apresenta protótipos ou decisões aprovadas como se fossem código entregue: itens sem arquivo versionado são identificados explicitamente como auditoria, prototipação ou planejamento.

As datas dos itens implementados são as datas de merge ou dos commits confirmadas no Git/GitHub. Todos os horários observados foram normalizados pelo histórico Git local para `Europe/Madrid`; como o formato solicitado usa data civil, os horários não são reproduzidos abaixo.

### Relação com os códigos formais do projeto

- Os componentes `ChoiceField`, `SearchableChoiceField`, `TemporalField` e `NumericField` não correspondem diretamente a nenhum item C01–C28, N01–N09 ou bug formal A01–A12, G01, B05 ou F06. Por isso, seus títulos não recebem códigos artificiais.
- A cobertura transversal de CI e Playwright corresponde à manutenção e ampliação de **C07 — Testes autenticados e CI verde**; essa associação aparece somente no item específico de validação.
- O trabalho não resolveu C01, C11 nem qualquer bug formal do inventário. Semelhanças de tela ou tecnologia não foram tratadas como equivalência de escopo.

## Estado resumido da frente

| Entrega | Estado confirmado em 10/09/2026 |
|---|---|
| PRs #126, #130, #133, #136, #138, #141, #144, #146 e #148 | Mesclados na `main` |
| PR #150 — S7b | Mesclado na `main` no merge `d3fdab0`, após correção final e CI autenticado verde |
| S8 — checkboxes e sliders | Mesclada na `main` pelo PR #166, com CI autenticado integralmente verde |
| S9 — diálogo genérico | Implementada, validada e mesclada na `main` pelo PR #172 |
| Fechamento S1–S9 | Concluído: todas as fatias S1–S9 integram a `main` |
| Sequência I1–I7 | I1 concluída e integrada à `main`; I2 implementada e em validação no draft PR #293; I3–I7 permanecem planejadas |

### [I1] - Carregamento animado

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 28/09/2026.
- **Tempo decorrido:** 9 h 54 min 18 s, do primeiro commit funcional `38f55ad` ao merge `b0e20f4`.
- **Minutos de CI:** 1 h 15 min 45 s — 46 s leves (`36358744468`: 21 s; `36363011969`: 25 s) e 1 h 14 min 59 s pesados (`36358744469`: 37 min 37 s; `36363011937`: 37 min 22 s).
- **Propósito:** validar antes da implementação uma espera inicial que pareça deliberada e vinculada à identidade do Trofia, evitando tanto uma tela estática sem resposta quanto um spinner genérico desconectado do produto.
- **O que se planeja fazer:** prototipar e, após aprovação específica, implementar a marca do Trofia pulsando e expandindo durante o bootstrap, com permanência visual mínima entre 800 e 1.000 ms, temas claro e escuro, textos localizados e uma alternativa sem pulsação/escala para usuários com `prefers-reduced-motion`.
- **Recursos/arquivos principais envolvidos:** protótipo externo `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\i1-carregamento-animado.html`; `index.html`; `tests/fixtures/index.legacy.html`; bootstrap/loading do app; marca Trofia; CSS de animação; temporização JavaScript; i18n PT/EN/ES; e cobertura unitária/Playwright visual.
- **O que foi feito:** foi produzido e revisado um protótipo HTML interativo com alternância entre claro/escuro, PT/EN/ES e movimento normal/reduzido, além de controle para reproduzir novamente a sequência. A composição aprovada usa a marca como foco central, aura discreta, pulso/expansão progressivos e mensagens de carregamento sem simular uma fase técnica que o bootstrap não informe de verdade. A variante normal demonstra a permanência mínima pretendida para que a transição seja perceptível; a variante de movimento reduzido mantém estado e identidade visíveis sem depender de escala ou pulsação contínua. O responsável aprovou visualmente o protótipo em 26/09/2026.

  A implementação runtime foi iniciada em 27/09/2026 na branch isolada `codex/i1-loading`. `index.html` e a fixture legada agora compartilham a camada inicial com marca Trofia, aura, indicador indeterminado, cópia honesta `Carregando…`/`Loading…`/`Cargando…`, tokens próprios para claro/escuro, permanência mínima de 900 ms e remoção idempotente. `prefers-reduced-motion` elimina pulsação, escala e deslocamento contínuos, mantendo a identidade e o estado visíveis. O tratamento de falha de bootstrap cancela timers pendentes, restaura a camada e mantém a mensagem de erro observável, portanto a espera estética não mascara falhas nem libera interação antes da prontidão real.

  A cobertura focada passou com 8/8 unitários e matriz visual de 6/6 no legado mais 6/6 no Vite. O primeiro gate integral confirmou preflight, 1.513/1.513 unitários e smoke legado completo; no Vite, 144 casos passaram e apenas o cenário mobile de round trip de backup falhou antes de abrir o menu. Os artefatos mostraram o Diário plenamente renderizado e a camada de I1 já removida, sem erro de página, mas o teste havia executado um segundo `page.reload({waitUntil:'domcontentloaded'})` e imediatamente forçado o clique na engrenagem, sem aguardar `#loading` desaparecer. A reprodução focada falhou 3/3 exatamente no botão `Backup e restaurar`; ao acrescentar a mesma barreira de prontidão usada por `openApp()` e `setAppLanguage()`, o recorte passou 3/3 (mais o setup autenticado), demonstrando que o runtime de backup e a navegação estavam corretos e que a expectativa do harness ficou obsoleta diante da permanência mínima aprovada. A correção limita-se a sincronizar esse smoke com a prontidão já pública, sem aumentar timeout, retry, `force:true` adicional ou alteração do produto.

  O gate integral repetido após essa correção ficou totalmente verde na mesma árvore: preflight aprovado; 1.513/1.513 unitários; smoke legado com 135 aprovados e 10 skips estruturais; smoke Vite 145/145; e matriz cutover 60/60. O cenário de backup passou tanto em desktop quanto em mobile. No PR #280, tanto o HEAD funcional quanto o HEAD de registro das métricas concluíram integralmente verdes nos pares leve/pesado `36358744468`/`36358744469` e `36363011969`/`36363011937`; o check final de consolidação também ficou verde e não foi somado novamente. Após aprovação explícita, o PR saiu do draft e foi mesclado na `main` em `b0e20f4`.
- **Alinhamento:** 100%. A implementação corresponde ao protótipo e ao escopo aprovados: identidade Trofia, permanência mínima perceptível, textos honestos, PT/EN/ES, temas claro/escuro, movimento reduzido e falha observável foram preservados. A única correção adjacente foi no harness, sem mudança funcional de backup ou relaxamento dos gates; impacto final positivo.
- **PRs/commits relacionados:** protótipo externo aprovado e registro documental anterior no PR #263, commit `59ef675`; implementação no commit `38f55ad`; registros de CI nos commits `5b41d48` e `f379eb5`; [PR #280](https://github.com/magnoClovis/nutrition-tracker/pull/280), merge `b0e20f4`; runs `36358744468`, `36358744469`, `36363011969` e `36363011937`. — **Chat-Origin:** Trofia-UIUX.

### [I2] - Registro progressivo por campo

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 09/10/2026.
- **Tempo decorrido:** 9 dias 23 h 10 min 39 s, do primeiro commit funcional `ade7d8b` ao merge `f09ac0b`.
- **Minutos de CI:** 3 h 02 min 32 s — 1 min 11 s leves (`36590911387`: 26 s; `37213603369`: 21 s; `37930046314`: 24 s) e 3 h 01 min 21 s pesados (`36590911079`, tentativa 1: 44 min 42 s; tentativa 2: 46 min 51 s; `37213604958`: 42 min 46 s; `37930046423`: 47 min 02 s).
- **Propósito:** reduzir a carga cognitiva do cadastro obrigatório ao apresentar uma decisão por vez, explicar por que cada dado é solicitado e permitir uma revisão clara antes de salvar o perfil nutricional.
- **O que se planeja fazer:** substituir o formulário concentrado por sete etapas progressivas — nome, nascimento, opção usada pelo cálculo nutricional atual, peso/altura, atividade, objetivo e revisão — com avanço e retorno previsíveis, indicador de progresso, PT/EN/ES, temas claro/escuro, transições fluidas e dinâmicas e alternativa compatível com `prefers-reduced-motion`.
- **Recursos/arquivos principais envolvidos:** protótipo externo `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\i2-registro-progressivo.html`; contrato versionado `documentation/estado-atual/I2-REGISTRO-PROGRESSIVO.md`; pontos de integração `login-screen.js` e `required-profile-modal.js`; ChoiceField/TemporalField; validação de nome, data, peso, altura, atividade e objetivo; i18n PT/EN/ES; foco/teclado/leitor de tela; movimento reduzido; e matriz Playwright.
- **O que foi feito:** foi produzido e aprovado em 26/09/2026 um protótipo HTML interativo com sete passos, indicador numérico e barra de progresso, navegação Voltar/Continuar, revisão final e alternância de idioma e tema. A revisão textual confirmou que o núcleo necessário ao cálculo atual está coberto: identificação nominal, data de nascimento, opção binária hoje exigida pela fórmula vigente, peso e altura, rotina de atividade, objetivo de manter/perder/ganhar peso e, quando aplicável, magnitude e prazo pretendidos. A comparação com Foodvisor e Calz manteve fora do escopo perguntas adicionais sem finalidade e contrato aprovados. Em 29/09/2026 o percurso principal foi implementado na branch isolada `codex/i2-registration`: credenciais antecedem as sete decisões, cada etapa valida somente seus próprios dados, Voltar preserva valores, a revisão é o único ponto que cria a conta e a persistência reutiliza `userName`, `birthDate`, `gender`, `weightHistory`, `activityLevel`, `goalType`, `goalKg`, `goalWeeks` e `language`. O checkpoint existente continua separando criação e persistência; o modal de perfil obrigatório passou a apresentar progressivamente seu contrato anterior de seis chaves, sem duplicar nome ou medidas. A transição respeita `prefers-reduced-motion`, temas claro/escuro e PT/EN/ES. A primeira matriz legada expôs apenas uma expectativa textual obsoleta no helper (`Weight maintenance` em vez da cópia aprovada `Maintain weight`); o helper foi alinhado sem alteração de runtime e os 14 cenários afetados passaram. Os recortes Vite passaram 50/50, com 9 skips autenticados esperados por ausência deliberada de credenciais naquele recorte público. O primeiro gate integral autenticado terminou verde: preflight; 1.514/1.514 unitários; smoke legado com 149 aprovados e 10 skips estruturais; smoke Vite 159/159; cutover 60/60. Depois das falhas intermitentes do CI serem investigadas separadamente pelo Principal, a branch incorporou em 04/10/2026 a `origin/main` no merge local `c41b0ad`, incluindo o diagnóstico sanitizado `INC-I2-AUTH` do commit `0823472`, sem conflito e sem alteração funcional da I2. Os recortes na base integrada passaram 59/59 no legado e 59/59 no Vite. O novo gate integral ficou verde: preflight; 1.524/1.524 unitários; smoke legado 161/161; smoke Vite 161/161; cutover 60/60. Em 09/10/2026 a branch incorporou os marcadores sanitizados ampliados do PR #310/commit `35698f6` no merge local `9c60a36`; os cinco recortes I2 passaram 63/63 no legado e 63/63 no Vite. Uma primeira execução integral ficou inconclusiva após a perda do executor, sem resultado terminal nem artefato Playwright, e não foi contabilizada. A retomada terminou com `npm test` em código 0, smoke Vite 161/161 e cutover 60/60, liberando lease e portas. O CI real do HEAD `b1f6b8f` ficou integralmente verde: 1.525/1.525 unitários, Worker 44/44 + 9/9 runtime, Functions 74/74, smoke legado 151 aprovados + 10 skips estruturais e smoke Vite 161/161. Não houve recorrência de `#loading` nesses passes, mas a causa comum das ocorrências anteriores permanece não confirmada e o resultado verde não é apresentado como correção causal. O PR #293 foi mesclado na `main` em `f09ac0b`.
- **Alinhamento:** 100%. A entrega corresponde ao protótipo e ao escopo aprovados: sete decisões progressivas, revisão antes da criação, checkpoint, recuperação de perfil, PT/EN/ES, temas, acessibilidade e movimento reduzido foram preservados sem ampliar o contrato de backend. A instrumentação adicional pertenceu ao diagnóstico do bootstrap e não alterou a função da I2.
- **PRs/commits relacionados:** protótipo externo citado acima; registro inicial no PR #263; início documental no commit `0223edf`; implementação no commit `ade7d8b`; diagnóstico separado do Principal no commit `0823472`; merge local `c41b0ad`; instrumentação do Principal no PR #310/commit `35698f6`; merge local atualizado `9c60a36`; PR funcional #293, merge `f09ac0b`; runs leves `36590911387`, `37213603369`, `37930046314`; runs pesados `36590911079` (tentativas 1 e 2), `37213604958`, `37930046423`. — **Chat-Origin:** Trofia-UIUX.

### [D3] - Protótipo aprovado da responsividade de Alimentos no desktop

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; esta etapa foi exclusivamente um protótipo HTML externo, sem alteração de runtime ou execução de CI.
- **Propósito:** definir antes do código como a tela Alimentos deve aproveitar telas largas sem continuar presa à largura de mobile, preservando legibilidade, prioridade das ações e coerência com o shell desktop D1 e com a linguagem visual aprovada para D2.
- **O que se planeja fazer:** implementar, em fatia posterior e após os gates próprios, uma composição desktop responsiva para 1280, 1440 e 1920 px. O painel principal reunirá cabeçalho contextual, busca, leitura por código de barras, criação de alimento e biblioteca de alimentos salvos; trilhos laterais acomodarão ações contextuais e refeições salvas; em 1920 px, suplementos poderão ocupar uma terceira coluna dedicada. A fatia D3 não altera mobile. As decisões documentadas aqui formam uma referência de estilo para eventual adaptação móvel futura, que deverá receber escopo e aprovação próprios.
- **Recursos/arquivos principais envolvidos:** protótipo externo `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\d3-alimentos-desktop.html`; futuros pontos de integração `pantry-screen.js`, `src/components/pantry-screen.js` e `one-ui.css`; shell desktop D1; componentes de busca, listas e ações; ícones SVG de traço; temas claro/escuro; estados vazio/preenchido; e futura matriz Playwright em 1280/1440/1920 px.
- **O que foi feito:** foi produzido e aprovado em 26/09/2026 um protótipo HTML interativo que permite alternar largura, tema e densidade de conteúdo. A composição usa a navegação de largura total de D1 e distribui Alimentos em uma área principal dominante e trilhos auxiliares, evitando transformar o desktop em uma coluna móvel cercada por espaço vazio. O cabeçalho de contexto apresenta contagens da biblioteca; a barra de busca permanece a entrada dominante, acompanhada por ações de código de barras e novo alimento; os resultados usam linhas legíveis com ícone, nome, porção e macronutrientes; as ações de IA/base e as refeições salvas ficam visualmente próximas, mas fora do fluxo primário; e suplementos ganham coluna própria somente quando 1920 px oferece largura suficiente. Em 1280 px, informações de menor prioridade, como gordura na linha compacta, podem ser omitidas sem remover a ação nem os dados essenciais. Estados vazio e preenchido preservam a mesma grade para impedir saltos estruturais. A linguagem visual foi registrada para reuso consciente: superfícies Glass UI, bordas suaves, cantos arredondados, sombras contidas, espaçamento arejado, verde como ação principal, teal para dados nutricionais e uso restrito de âmbar/azul como diferenciação semântica; ícones permanecem simples, lineares e proporcionais aos alvos de toque. Esses princípios podem orientar uma futura versão mobile, mas as proporções, número de colunas e densidade não devem ser copiadas literalmente para telas pequenas. Nenhum código do app foi modificado e nenhuma implementação de D3 foi iniciada.
- **PRs/commits relacionados:** não há PR ou commit funcional de D3 nesta etapa; o artefato aprovado é o protótipo externo citado acima. O registro documental foi versionado no draft PR #263, a partir do commit `59ef675`, sem alteração de runtime. — **Chat-Origin:** Trofia-UIUX.

## ChoiceField reutilizável para tipo de refeição

**Data (se determinável):** 30/08/2026.

**Propósito:** substituir o `<select>` nativo usado para escolher o tipo de refeição por um controle visualmente coerente com One UI 8/Glass UI. A mudança precisava eliminar a lista de radio buttons “crua” apresentada pelo Android, manter o valor controlado pelo host e preservar funcionamento, idioma e acessibilidade nos runtimes legado e Vite.

**Recursos:**

- React, com componente controlado e estado de apresentação local.
- HTML semântico e atributos ARIA para diálogo, listbox, opções e gerenciamento de foco.
- CSS responsivo em `one-ui.css`, incluindo temas claro e escuro, safe areas e bottom sheet com efeito de vidro.
- SVGs próprios de traço fino para chevron, seleção e fechamento, sem dependência de biblioteca genérica de ícones.
- Node.js Test Runner e Playwright Chromium.
- Build Vite e loader legado mantidos em paridade.
- Firebase Authentication/App Check apenas na fixture do teste visual autenticado; nenhuma lógica de autenticação foi alterada.

**Arquivos:**

- `choice-field.js`
- `src/components/choice-field.js`
- `add-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/fixtures/index.legacy.html`
- `tests/smoke/choice-field.visual.spec.js`
- `tests/unit/add-screen.test.js`
- `tests/unit/app-entry.test.js`
- `tests/unit/choice-field.test.js`

**O que foi feito:**

- Foi criado o `ChoiceField` como componente UMD reutilizável, recebendo o runtime React explicitamente para funcionar tanto no bundle Vite quanto no carregamento legado.
- O componente manteve a responsabilidade de persistência no host: recebe `value`, `options` e `onChange`, normaliza valores e labels, aceita opções desabilitadas e pode espelhar o valor em um `input type="hidden"` quando um formulário exige `name`/`required`.
- O primeiro uso substituiu a seleção nativa de tipo de refeição no fluxo de Adicionar, com oito opções e apresentação em bottom sheet.
- A seleção passou a confirmar imediatamente: clicar ou ativar uma opção por teclado chama `onChange`, fecha a lista e devolve foco ao gatilho, sem botão de confirmação redundante.
- A acessibilidade incluiu `aria-haspopup`, `aria-expanded`, `aria-controls`, `role="dialog"`, `aria-modal`, `role="listbox"`, `role="option"`, `aria-selected`, foco inicial na opção selecionada, navegação por setas/Home/End, ativação por Enter/Espaço, fechamento por Escape e contenção de Tab no diálogo.
- O scroll do `body` é bloqueado somente durante o bottom sheet e restaurado no cleanup. Clique no backdrop fecha o diálogo sem transformar cliques internos em fechamento acidental.
- Chevron e check foram redesenhados em SVG com `strokeWidth` fino, extremidades arredondadas e `vectorEffect="non-scaling-stroke"`, atendendo à decisão de evitar símbolos genéricos.
- Correções posteriores no mesmo PR estabilizaram o raio do campo fechado e do sheet em telas autenticadas, evitando que estilos antigos reduzissem os cantos aprovados.
- A integração foi registrada nos dois entrypoints e coberta por testes unitários e por Playwright autenticado em claro/escuro, desktop/mobile e legado/Vite.

**PRs/commits relacionados:**

- [PR #126 — Fatia 1: ChoiceField reutilizável para tipo de refeição](https://github.com/magnoClovis/nutrition-tracker/pull/126).
- [Commit `532d869` — criação do ChoiceField](https://github.com/magnoClovis/nutrition-tracker/commit/532d869c64c751011e777df10a83e6fc6ee025f1).
- [Commit `0c9ee63` — fixture App Check para o smoke visual](https://github.com/magnoClovis/nutrition-tracker/commit/0c9ee63fe82e74dbe0532c62f1992e714c2147e0).
- [Commit `19d64f5` — preservação do raio do controle](https://github.com/magnoClovis/nutrition-tracker/commit/19d64f530e1cbb1fb6af08444cb4986c360bab6c).
- [Commit `4b2d917` — consistência do raio do sheet](https://github.com/magnoClovis/nutrition-tracker/commit/4b2d917c693571f8af9af534d8e7881f5095319f).
- [Merge `1f8beee`](https://github.com/magnoClovis/nutrition-tracker/commit/1f8beee1b1f5d0d6e19f96441873bf7a10edb11d).

## ChoiceField nos seletores estáticos de refeição

**Data (se determinável):** 30/08/2026.

**Propósito:** estender o componente aprovado aos seletores estáticos relacionados à composição e ao destino de refeições, evitando soluções isoladas e removendo mais controles nativos dos fluxos de análise, edição e reaproveitamento de refeições.

**Recursos:**

- React e o `ChoiceField` compartilhado.
- CSS One UI 8/Glass UI com tokens dos temas claro e escuro.
- SVGs internos do componente e indicadores cromáticos semânticos.
- Playwright autenticado, Node.js Test Runner, Vite e runtime legado.

**Arquivos:**

- `choice-field.js`
- `meal-estimate-editor.js`
- `saved-meal-card.js`
- `diary-screen.js`
- `nutrition-tracker-controller.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/smoke/authenticated-flows.spec.js`
- `tests/smoke/choice-field.visual.spec.js`
- `tests/unit/choice-field.test.js`
- `tests/unit/meal-estimate-editor.test.js`
- `tests/unit/saved-meal-card.test.js`
- `tests/unit/diary-screen.test.js`
- `tests/unit/nutrition-tracker-controller.test.js`

**O que foi feito:**

- O `ChoiceField` foi aplicado aos quatro contextos aprovados: categoria da foto, refeição alvo, refeição padrão e confiança da estimativa.
- Categoria da foto, refeição alvo e refeição padrão permaneceram em bottom sheet porque cada lista contém oito opções; a escolha continua fechando imediatamente e atualizando o campo correspondente.
- Confiança da estimativa, apesar de ter apenas três níveis, permaneceu em bottom sheet porque cada opção possui texto explicativo. Essa decisão antecipou a regra posteriormente formalizada: descrição por opção torna a decisão mais complexa que uma lista compacta inline.
- O modelo de opção recebeu suporte a `description` e a um `tone` sanitizado. O `tone` gera uma barra/indicador visual próprio, permitindo diferenciar os níveis de confiança sem transformar cor na única fonte de significado.
- Labels, descrições, títulos e ações foram fornecidos pelo idioma selecionado dentro do Trofia em PT/EN/ES; o componente não consulta o idioma do sistema operacional.
- Os hosts continuaram responsáveis pelos valores e callbacks existentes, preservando os contratos de dados de refeição em vez de introduzir um novo schema persistido.
- Os testes verificaram integração nos fluxos autenticados e contratos de renderização dos editores/cartões, sem modificar backend, Firestore ou autenticação.

**PRs/commits relacionados:**

- [PR #130 — UI: ChoiceField nos seletores estáticos de refeição](https://github.com/magnoClovis/nutrition-tracker/pull/130).
- [Commit `3ccce71` — expansão para os contextos de refeição](https://github.com/magnoClovis/nutrition-tracker/commit/3ccce719088d61c12aa0d3f8292c2a984d923370).
- [Merge `b77208f`](https://github.com/magnoClovis/nutrition-tracker/commit/b77208f835545f60224bdc06906b98e99dd05c97).

## ChoiceField no Cadastro e Perfil obrigatório

**Data (se determinável):** 30/08/2026.

**Propósito:** substituir os seletores nativos de gênero, atividade física e objetivo nos dois pontos de coleta de perfil, usando uma regra visual previsível em vez de obrigar toda decisão a abrir um bottom sheet.

**Recursos:**

- React e `ChoiceField` compartilhado.
- CSS de disclosure inline e bottom sheet Glass UI.
- APIs ARIA de listbox/dialog e navegação por teclado.
- Localização PT/EN/ES já mantida pelos hosts.
- Playwright em páginas públicas e autenticadas, Node.js Test Runner, Vite e loader legado.

**Arquivos:**

- `choice-field.js`
- `login-screen.js`
- `required-profile-modal.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/smoke/app-orchestration.spec.js`
- `tests/smoke/app.smoke.spec.js`
- `tests/smoke/auth.setup.js`
- `tests/smoke/cutover-visual-matrix.spec.js`
- `tests/smoke/profile-choice-field.visual.spec.js`
- `tests/unit/choice-field.test.js`
- `tests/unit/login-screen.test.js`
- `tests/unit/required-profile-modal.test.js`

**O que foi feito:**

- Foi formalizado no cabeçalho do próprio `choice-field.js` o contrato de apresentação usado pelo projeto: até cinco opções sem descrição usam expansão inline; mais de cinco opções ou qualquer descrição usam bottom sheet.
- `resolveChoiceFieldMode` passou a calcular o modo a partir das opções normalizadas, impedindo que cada tela escolhesse um padrão arbitrário.
- Gênero, com duas opções e sem descrição, passou a expandir no fluxo do documento: a lista aparece logo abaixo do campo e empurra o conteúdo seguinte, sem overlay.
- Atividade física, com cinco opções descritas, e objetivo, com três opções descritas, usam bottom sheet. A presença de explicações foi tratada como critério de complexidade, não apenas a contagem bruta.
- Em ambos os modos, a escolha confirma e fecha imediatamente. O campo fechado mostra a seleção nova e o foco retorna ao gatilho.
- O mesmo comportamento foi integrado tanto no cadastro (`login-screen.js`) quanto no modal de perfil obrigatório, reduzindo divergência entre a criação da conta e o preenchimento posterior.
- O CSS do modo inline recebeu transição curta de disclosure, vidro discreto e espaçamento compatível com os campos vizinhos. O sheet preservou a linguagem já aprovada.
- Uma correção no mesmo PR impediu que regras das telas autenticadas sobrescrevessem os raios aprovados do `ChoiceField`.
- A matriz visual confirmou a convivência de um campo inline com campos em bottom sheet na mesma tela, nos dois temas e nos dois tamanhos de viewport.

**PRs/commits relacionados:**

- [PR #133 — UI: ChoiceField em Cadastro e Perfil obrigatório](https://github.com/magnoClovis/nutrition-tracker/pull/133).
- [Commit `c50bf7` — modos do ChoiceField no perfil](https://github.com/magnoClovis/nutrition-tracker/commit/c50bf7b9db0344fd0dc90e26ee6d419f169936f1).
- [Commit `5932d64` — correção de raio em telas autenticadas](https://github.com/magnoClovis/nutrition-tracker/commit/5932d648b26e4b87a9bd55175af05bf8040caa4e).
- [Merge `5f9cf8b`](https://github.com/magnoClovis/nutrition-tracker/commit/5f9cf8bb07c292bd2f8f7f01185d6d1858bcfd84).

## ChoiceField nas metas de Métricas

**Data (se determinável):** 30/08/2026.

**Propósito:** reaproveitar em Métricas o mesmo contrato de atividade física e objetivo já aprovado no perfil, evitando que a edição posterior das metas voltasse a abrir seletores nativos ou apresentasse uma interação diferente para a mesma decisão.

**Recursos:**

- React e `ChoiceField` compartilhado.
- CSS One UI 8/Glass UI já aprovado.
- Playwright autenticado, Node.js Test Runner, Vite e runtime legado.
- Localização interna PT/EN/ES.

**Arquivos:**

- `metrics-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `tests/smoke/metrics-choice-field.visual.spec.js`
- `tests/unit/metrics-screen.test.js`

**O que foi feito:**

- Os seletores de atividade e objetivo da área de metas em Métricas foram substituídos pelo `ChoiceField` descrito.
- As listas reutilizam os mesmos labels, descrições e valores de perfil; por conterem descrições, ambas abrem bottom sheet conforme a regra do componente.
- A integração preservou os callbacks e o cálculo de metas existentes. O PR alterou a camada de entrada/apresentação, não o modelo nutricional nem a persistência dos dados.
- A escolha fecha imediatamente e a tela passa a refletir o valor selecionado, mantendo consistência entre cadastro, perfil obrigatório e edição de metas.
- Testes unitários verificaram o contrato da `MetricsScreen`; o smoke autenticado validou textos PT/EN/ES, temas claro/escuro e comportamento visual nos dois runtimes.

**PRs/commits relacionados:**

- [PR #136 — UI: ChoiceField em Métricas](https://github.com/magnoClovis/nutrition-tracker/pull/136).
- [Commit `42568ac` — uso do ChoiceField nas metas](https://github.com/magnoClovis/nutrition-tracker/commit/42568ac96bc999da14131a5767d3a4eb8da25035).
- [Merge `d98eafd`](https://github.com/magnoClovis/nutrition-tracker/commit/d98eafdf5df338067d2925af1384316037e2372f).

## ChoiceField nas unidades de Alimentos

**Data (se determinável):** 30/08/2026.

**Propósito:** remover os selects nativos de unidade nos formulários de alimento e suplemento, aplicando o critério inline/sheet também na Despensa/Alimentos sem alterar o significado dos valores persistidos.

**Recursos:**

- React e `ChoiceField` compartilhado.
- CSS responsivo nos temas claro e escuro.
- Playwright autenticado, Node.js Test Runner, Vite e loader legado.
- Sistema interno de idioma PT/EN/ES.

**Arquivos:**

- `pantry-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `tests/smoke/pantry-choice-field.visual.spec.js`
- `tests/unit/pantry-screen.test.js`

**O que foi feito:**

- A unidade de alimento, com três opções sem descrição, passou a usar expansão inline e fechamento imediato após a seleção.
- A unidade de suplemento, com seis opções, passou a usar bottom sheet por exceder o limite de cinco opções, mesmo sem descrições.
- Os valores continuaram controlados pela `PantryScreen`; a mudança não renomeou unidades persistidas nem modificou o schema dos alimentos/suplementos.
- A integração foi mantida nos entrypoints Vite e legado e coberta por teste visual autenticado em claro/escuro, desktop/mobile e PT/EN/ES.
- Um commit de teste adicional estabilizou a troca de idioma no fluxo da Despensa para que a validação aguardasse o estado localizado real, em vez de depender de timing incidental.

**PRs/commits relacionados:**

- [PR #138 — UI: ChoiceField nas unidades de Alimentos](https://github.com/magnoClovis/nutrition-tracker/pull/138).
- [Commit `4de9027` — ChoiceField nas unidades da Despensa](https://github.com/magnoClovis/nutrition-tracker/commit/4de902767f86cb0a3f4f1d0fc1167bd5f06d2a9d).
- [Commit `3602275` — estabilização da validação de idioma](https://github.com/magnoClovis/nutrition-tracker/commit/360227568b1bf87c73cefa482c575c4f34f72c58).
- [Merge `f59cd45`](https://github.com/magnoClovis/nutrition-tracker/commit/f59cd459ea2c2952b38b3959c0efb52f33a61369).

## SearchableChoiceField para listas dinâmicas

**Data (se determinável):** 30/08/2026.

**Propósito:** oferecer um seletor próprio para coleções dinâmicas ou potencialmente longas, nas quais o `ChoiceField` estático não seria suficiente. Os casos iniciais foram ingrediente de refeição salva e suplemento no Diário, ambos com necessidade de localizar rapidamente uma opção existente.

**Recursos:**

- React e componente UMD reutilizável.
- Busca local em JavaScript com normalização Unicode NFD e remoção de diacríticos.
- HTML semântico com combobox, listbox, diálogo modal, live region e controle de foco.
- CSS One UI 8/Glass UI, scrollbar temática e estados claro/escuro.
- SVGs próprios para busca, chevron, seleção e fechamento.
- Playwright autenticado, Node.js Test Runner, Vite e loader legado.

**Arquivos:**

- `searchable-choice-field.js`
- `src/components/searchable-choice-field.js`
- `saved-meal-card.js`
- `diary-screen.js`
- `nutrition-tracker-controller.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/fixtures/index.legacy.html`
- `tests/smoke/searchable-choice-field.visual.spec.js`
- `tests/unit/searchable-choice-field.test.js`
- `tests/unit/saved-meal-card.test.js`
- `tests/unit/diary-screen.test.js`
- `tests/unit/nutrition-tracker-controller.test.js`

**O que foi feito:**

- Foi criado o `SearchableChoiceField`, sempre em bottom sheet porque o número de opções pode mudar em runtime e o campo de busca faz parte do contrato do componente.
- O componente normaliza opções sem alterar o valor fornecido pelo host e filtra sobre label e descrição. A busca remove diacríticos e diferenças de caixa, permitindo, por exemplo, encontrar o mesmo termo com ou sem acento.
- A busca permanece fixa na parte superior do sheet enquanto os resultados rolam. Uma região `aria-live="polite"` anuncia a contagem filtrada.
- O input usa `role="combobox"`, `aria-autocomplete="list"`, `aria-controls` e `inputMode="search"`; seta para baixo transfere foco ao primeiro resultado habilitado.
- Resultados usam `role="option"`, `aria-selected`, navegação por setas/Home/End, ativação por teclado e check customizado para a seleção atual. Marcas fornecidas pelo host ou iniciais calculadas ajudam na diferenciação visual sem substituir o texto.
- Busca sem correspondência produz estado vazio localizado e ação para limpar o termo. O botão de limpar devolve foco ao input.
- A seleção continua imediata: atualiza o host, limpa a busca, fecha o sheet e restaura o foco do gatilho.
- A scrollbar lateral recebeu trilho e polegar coerentes com o tema ativo, removendo o contraste inadequado da scrollbar escura nativa no tema claro.
- O componente foi integrado ao ingrediente de refeição salva e ao suplemento do Diário, preservando as coleções e callbacks já existentes.
- Commits de teste posteriores eliminaram dependência de timing na busca e ajustaram a ação localizada do suplemento, mantendo PT/EN/ES e os dois runtimes no gate.

**PRs/commits relacionados:**

- [PR #141 — UI: seletores dinâmicos pesquisáveis](https://github.com/magnoClovis/nutrition-tracker/pull/141).
- [Commit `50b774b` — criação e integração dos seletores pesquisáveis](https://github.com/magnoClovis/nutrition-tracker/commit/50b774bbc03c71f1abe6b6bf787fd5dc9fd6c626).
- [Commit `b5c6237` — estabilização do smoke pesquisável](https://github.com/magnoClovis/nutrition-tracker/commit/b5c623721fcb90a19d43d5d5036ab376ac1e4d0d).
- [Commit `4ea5a18` — correspondência da ação localizada de suplemento](https://github.com/magnoClovis/nutrition-tracker/commit/4ea5a18f7062617358c41a13492825f4206e19dc).
- [Merge `fd85d0e`](https://github.com/magnoClovis/nutrition-tracker/commit/fd85d0e8525071e5446bfcd8388e0d9899cb640c).

## TemporalField de horário

**Data (se determinável):** 30/08/2026.

**Propósito:** substituir o relógio nativo do Android no horário da refeição. Além da diferença visual, o picker do sistema seguia o idioma do sistema operacional, criando inconsistência quando o usuário escolhia outro idioma dentro do Trofia.

**Recursos:**

- React e módulo UMD `temporal-field.js`.
- Contrato de valor de 24 horas (`HH:mm`) independente de locale.
- Numeric keypad interno em React para entrada direta de hora/minuto.
- CSS Glass UI com safe areas, claro/escuro e SVGs próprios.
- ARIA dialog, status/live regions, focus trap e navegação por teclado.
- Playwright autenticado, Node.js Test Runner, Vite e loader legado.

**Arquivos:**

- `temporal-field.js`
- `src/components/temporal-field.js`
- `add-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/fixtures/index.legacy.html`
- `tests/smoke/temporal-field.visual.spec.js`
- `tests/unit/temporal-field.test.js`
- `tests/unit/add-screen.test.js`
- `tests/unit/app-entry.test.js`

**O que foi feito:**

- Foi criado o `TemporalField` em modo horário com contrato controlado `HH:mm`, validação de hora `0–23` e minuto `0–59` e sem dependência do formato/idioma do picker do sistema.
- O sheet apresenta segmentos separados de hora e minuto. Cada segmento mantém botões de incremento/decremento; horas circulam em 24 posições e minutos usam passo configurável de cinco minutos.
- Tocar diretamente no número abre o keypad interno aprovado. O usuário pode substituir rapidamente hora ou minuto e confirmar; valores fora do intervalo produzem mensagem localizada sem fechar o sheet.
- Setas para cima/baixo também ajustam o segmento pelo teclado físico. Os botões possuem labels acessíveis específicos para aumentar, diminuir e editar.
- A ação “agora” usa a hora local fornecida pelo host/runtime e atualiza os dois segmentos; confirmar emite um único valor normalizado ao host.
- Todo texto visível — título, labels, ações e erros — é fornecido pelo idioma PT/EN/ES selecionado dentro do app. O locale do sistema não controla a interface.
- O `TemporalField` substituiu o input nativo de horário da refeição em `add-screen.js`; persistência e regras da refeição permaneceram no host.
- O sheet, keypad, estados de foco e cores foram validados por `getComputedStyle` em claro/escuro, desktop/mobile e legado/Vite.

**PRs/commits relacionados:**

- [PR #144 — Fatia 5: TemporalField de horário](https://github.com/magnoClovis/nutrition-tracker/pull/144).
- [Commit `84946ef` — picker de horário local ao app](https://github.com/magnoClovis/nutrition-tracker/commit/84946efaa0a0e602d4e03ac55bc59121f11c48f3).
- [Merge `182a197`](https://github.com/magnoClovis/nutrition-tracker/commit/182a1977bdc5ad0def9a0f8cb76fc3d014a82324).

## TemporalField de data de nascimento

**Data (se determinável):** 30/08/2026.

**Propósito:** retirar o calendário nativo de data de nascimento no cadastro e no perfil obrigatório, garantindo a mesma linguagem visual e o mesmo idioma interno do Trofia, com navegação eficiente para datas distantes no passado.

**Recursos:**

- React e extensão do módulo `temporal-field.js` com `DateField`.
- Datas civis no formato ISO `YYYY-MM-DD` e cálculos UTC apenas para evitar deslocamento de dia durante formatação do calendário.
- `Intl.DateTimeFormat` parametrizado pelo locale fornecido pelo app.
- Numeric keypad interno para salto direto de ano.
- CSS Glass UI, SVGs próprios e temas claro/escuro.
- Playwright, Node.js Test Runner, Vite e loader legado.

**Arquivos:**

- `temporal-field.js`
- `login-screen.js`
- `required-profile-modal.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/smoke/app-orchestration.spec.js`
- `tests/smoke/app.smoke.spec.js`
- `tests/smoke/auth.setup.js`
- `tests/smoke/cutover-visual-matrix.spec.js`
- `tests/smoke/temporal-field-date.visual.spec.js`
- `tests/smoke/test-helpers.js`
- `tests/unit/login-screen.test.js`
- `tests/unit/required-profile-modal.test.js`
- `tests/unit/temporal-field.test.js`

**O que foi feito:**

- O módulo temporal recebeu o `DateField`, mantendo o valor externo como data civil ISO e separando esse contrato da apresentação localizada.
- O sheet oferece três vistas: calendário mensal, salto por mês/ano e keypad de ano. Essa divisão evita centenas de toques para alcançar um ano de nascimento distante.
- A barra mensal possui anterior/próximo e botão de mês/ano. A vista de salto permite avançar/recuar o ano, selecionar um dos 12 meses ou tocar no ano para digitá-lo diretamente.
- O grid usa `role="grid"`/`role="gridcell"`, `aria-selected` e labels completos de cada dia no locale do app. Dias fora de `min`/`max` ficam desabilitados.
- A quantidade de dias respeita mês e ano bissexto; mudança de mês/ano limita o dia atual ao último dia válido do novo período.
- PT/EN/ES controlam nomes de mês, dias da semana, títulos, ações e mensagens. `Intl.DateTimeFormat` recebe explicitamente o locale do Trofia e `timeZone: "UTC"` para formatar os campos civis sem deslocá-los.
- O calendário substituiu os inputs nativos em `login-screen.js` e `required-profile-modal.js`, mantendo a validação e os callbacks de perfil existentes.
- O teste visual cobre calendário, salto por ano, dois temas, desktop/mobile, os dois runtimes e os três idiomas.

**PRs/commits relacionados:**

- [PR #146 — S6: substituir datas de nascimento pelo TemporalField](https://github.com/magnoClovis/nutrition-tracker/pull/146).
- [Commit squash/merge `26328fa` — date picker local ao app](https://github.com/magnoClovis/nutrition-tracker/commit/26328fa061af9dbfc97e8e4b1e28f2e3f7baba14).

## NumericField para quantidade de alimento

**Data (se determinável):** implementação inicial em 31/08/2026; correção final e merge em 10/09/2026.

**Propósito:** reduzir a dependência do teclado numérico do sistema em um campo de uso frequente, sem criar um IME Android. O keypad deveria ser um componente normal dentro do app, preservar acessibilidade e oferecer feedback de validação coerente com a linguagem visual do Trofia.

**Recursos:**

- React e `NumericField` incorporado ao módulo `temporal-field.js` para reutilizar sheet, foco e keypad.
- JavaScript para entrada decimal, limites e normalização de valor.
- CSS Glass UI com estados neutro, inválido e válido em claro/escuro.
- ARIA dialog, `role="status"`, `aria-live`, labels de apagar/separador/confirmar e focus trap.
- Playwright autenticado, Node.js Test Runner, Vite e loader legado.

**Arquivos:**

- `temporal-field.js`
- `add-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/smoke/authenticated-flows.spec.js`
- `tests/smoke/numeric-field.visual.spec.js`
- `tests/unit/add-screen.test.js`
- `tests/unit/temporal-field.test.js`

**O que foi feito:**

- Foi criado o `NumericField` controlado, usando o keypad interno de dígitos `0–9`, separador decimal, apagar e confirmar, sem código nativo Android e sem substituir o IME global do aparelho.
- O primeiro escopo foi a quantidade de alimento, campo de alta frequência. O trigger fechado apresenta valor e unidade; abrir o sheet cria um draft que só é enviado ao host após confirmação válida.
- O componente aceita mínimo, máximo, casas decimais, unidade e mensagens localizadas. O separador mostrado é vírgula, enquanto a normalização interna mantém um número compatível com o contrato existente.
- A validação visual foi corrigida após revisão: campo vazio começa neutro; vermelho aparece apenas depois de tentativa inválida; verde de ação aparece somente após existir um valor válido. Isso evita indicar erro antes de qualquer interação e evita tratar ausência como sucesso.
- A mensagem de erro usa live region e o botão Confirmar respeita o estado do draft, preservando uso por leitor de tela e teclado.
- O input nativo `type="number"` deixou de ser visível nesse fluxo, mas a lógica de quantidade e o callback de inclusão do alimento permaneceram no `AddScreen`.
- A cobertura verificou edição decimal, apagar, confirmação, localização PT/EN/ES, `getComputedStyle`, desktop/mobile, claro/escuro e paridade legado/Vite.

**PRs/commits relacionados:**

- [PR #148 — S7a: teclado numérico para quantidade de alimento](https://github.com/magnoClovis/nutrition-tracker/pull/148).
- [Commit `217ec37` — NumericField da quantidade](https://github.com/magnoClovis/nutrition-tracker/commit/217ec37f2ee45c61a7c891a5cdc88a8106dc57d6).
- [Commit `fcc2b0e` — feedback neutro antes da interação](https://github.com/magnoClovis/nutrition-tracker/commit/fcc2b0ebb086248ea998f850dc2c643e58bb779a).
- [Merge `e00257c`](https://github.com/magnoClovis/nutrition-tracker/commit/e00257c3f51b8271492509677cc1d04d0ebd5690).

## NumericField para medidas corporais

**Data (se determinável):** 31/08/2026.

**Propósito:** ampliar o keypad aprovado aos campos numéricos mais frequentes de Métricas — peso, gordura corporal, cintura e massa muscular — mantendo o mesmo padrão de entrada e feedback da quantidade de alimento.

**Recursos:**

- React e `NumericField` compartilhado.
- CSS One UI 8/Glass UI.
- Playwright autenticado e Node.js Test Runner.
- GitHub Actions com conta Firebase/App Check de teste para o gate real.
- Vite e runtime legado.

**Arquivos:**

- `metrics-screen.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/smoke/metrics-numeric-field.visual.spec.js`
- `tests/unit/metrics-screen.test.js`

**O que foi feito:**

- O branch do PR #150 substituiu quatro inputs numéricos visíveis na seção de acompanhamento de Métricas por `NumericField`: peso, percentual de gordura, cintura e massa muscular.
- Cada campo recebeu unidade, limites, precisão e mensagens PT/EN/ES específicas, mantendo os callbacks da `MetricsScreen` e o registro conjunto das medidas.
- O teste unitário foi ajustado para contar e validar os campos na seção correta de acompanhamento, evitando misturar o formulário de metas.
- O smoke visual foi criado para verificar os quatro triggers, ausência de `input[type="number"]` visível, estado neutro inicial, entrada decimal, confirmação, idioma, temas e viewports.
- A primeira execução autenticada mostrou o keypad renderizado atrás do conteúdo de Métricas. O diagnóstico identificou containing/stacking context criado pela animação do container; o commit `ac6dc45` tentou neutralizar `animation`/`transform` do `[data-app-main="metricas"]` enquanto o overlay estivesse aberto.
- O gate seguinte demonstrou que a correção era insuficiente: `[data-tutorial="metrics-measures"]` também aplica `backdrop-filter` e `overflow: hidden`, recortando o sheet dentro do cartão e fazendo o conteúdo da tela interceptar o clique no dígito `7`.
- O primeiro teste autenticado expirou; as falhas seguintes foram cascata de `ERR_CONNECTION_REFUSED` após o servidor encerrar. O PR permaneceu draft até que a causa visual e a concorrência de portas fossem isoladas, sem usar cliques forçados para mascarar o defeito.
- Na reconciliação final, a branch foi atualizada sobre a `origin/main`. A investigação confirmou um segundo containing/stacking context no próprio cartão Glass `[data-tutorial="metrics-measures"]`: `backdrop-filter: blur(6px)` e `overflow: hidden` mantinham o overlay preso mesmo depois da neutralização do container principal.
- A correção final desativa `backdrop-filter` e clipping **somente** nesse cartão e **somente** enquanto ele contém um overlay temporal/numérico aberto. Ao fechar o `NumericField`, o vidro e o recorte normais voltam a valer; não houve mudança visual permanente no cartão.
- O smoke autenticado passou a verificar por `getComputedStyle` a ausência temporária de animação/transform no app main, a ausência temporária de backdrop e o `overflow: visible` no cartão, além de clicar normalmente no keypad em desktop/mobile e claro/escuro.
- O primeiro CI após essa correção apontou que o seletor CSS ainda mirava o ancestral direto da tela, não o cartão real aninhado. O seletor foi estreitado para `[data-screen="metricas"] [data-tutorial="metrics-measures"]:has(...)`, e o teste impediu que esse falso positivo fosse aceito.
- O gate local final passou preflight, 1.258/1.258 unitários, smoke legado e Vite e cutover 60/60. Uma diferença intermitente de 15 pixels (0,00449% do frame, delta máximo 9) no canto inferior do caso Métricas ES/mobile/claro foi diagnosticada como antialiasing subpixel: DOM e estilos eram idênticos, os frames eram visualmente indistinguíveis e o caso passou 3/3 isolado antes da repetição integral 60/60.
- O CI autenticado final `34412674372` passou com 93 testes no legado e somente os oito skips exclusivos/documentados do Vite, 101/101 no Vite e nenhuma falha. O PR #150 foi então mesclado, tornando as medidas corporais customizadas disponíveis na `main` e concluindo a sequência S1–S9.

**PRs/commits relacionados:**

- [PR #150 — S7b: teclado numérico nas métricas corporais — mesclado](https://github.com/magnoClovis/nutrition-tracker/pull/150).
- [Commit `0059a8d` — NumericField nas medidas corporais](https://github.com/magnoClovis/nutrition-tracker/commit/0059a8dff11e3dad97e68fb0c0a831f65cdbd871).
- [Commit `73f24c7` — escopo dos asserts na seção de acompanhamento](https://github.com/magnoClovis/nutrition-tracker/commit/73f24c75694e3b9fd83815c8ecd4837a90168342).
- [Commit `ac6dc45` — tentativa de neutralizar a animação do container](https://github.com/magnoClovis/nutrition-tracker/commit/ac6dc453383540cedf521907485198ef4deb57a5).
- [CI autenticado `33374098903` — falha que bloqueou o merge](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33374098903).
- [Commit `bb7665c` — neutralização e prova computada do contexto adicional](https://github.com/magnoClovis/nutrition-tracker/commit/bb7665c).
- [Commit `8202eb6` — seletor final direcionado ao cartão Glass real](https://github.com/magnoClovis/nutrition-tracker/commit/8202eb6).
- [CI autenticado final `34412674372`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34412674372).
- [Merge `d3fdab0`](https://github.com/magnoClovis/nutrition-tracker/commit/d3fdab09eac2f9801861d6a1692a07942d356796).

## Controles semânticos de checkbox e slider

**Data (se determinável):** 31/08/2026.

**Propósito:** substituir checkboxes e sliders ainda apresentados pelo estilo cru do navegador/Android por controles coerentes com One UI 8/Glass UI, sem perder as garantias dos elementos nativos. A fatia precisava aplicar uma semântica visual previsível — quadrado arredondado para seleção múltipla, círculo reservado a escolha exclusiva e switch reservado a preferência persistente — e manter teclado, leitor de tela, `min`, `max`, `step`, foco e valor acessível.

**Recursos:**

- React com componentes controlados e runtime injetado para paridade UMD/legado e ESM/Vite.
- Inputs HTML nativos `type="checkbox"` e `type="range"` como fonte semântica e de interação.
- CSS One UI 8/Glass UI com tokens de tema do Trofia, cores de ação/proteína, foco visível e responsividade.
- SVG próprio de traço fino para o check, sem glifo do sistema ou biblioteca genérica.
- Node.js Test Runner para contratos do componente, hosts e composição dos dois runtimes.
- Playwright Chromium autenticado com Firebase Authentication/App Check para a matriz legado/Vite, desktop/mobile e claro/escuro.

**Arquivos:**

- `selection-controls.js`
- `src/components/selection-controls.js`
- `diary-screen.js`
- `backup-modal.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `one-ui.css`
- `tests/fixtures/index.legacy.html`
- `tests/unit/selection-controls.test.js`
- `tests/unit/diary-screen.test.js`
- `tests/unit/backup-modal.test.js`
- `tests/unit/app-entry.test.js`
- `tests/smoke/selection-controls.visual.spec.js`
- `CHANGELOG_DESIGN.md`
- `documentation/estado-atual/CHANGELOG_DESIGN.md`
- `documentation/estado-atual/RESUMO-STATUS.md`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`

**O que foi feito:**

- O protótipo interativo foi aprovado após corrigir uma inconsistência percebida entre círculos, quadrados e um switch aparente. A regra final tornou todos os usos múltiplos um único checkbox quadrado arredondado de `24 × 24 px`, raio de `7 px` e check SVG fino; tema não altera o tipo visual do controle.
- Foi criado `SelectionControlsModule`, com `CheckboxField` e `SliderField` controlados. O módulo UMD recebe React explicitamente, e a fachada ESM reutiliza o mesmo contrato para evitar duas implementações visuais divergentes.
- `CheckboxField` mantém um `input type="checkbox"` real associado ao texto por `label`. O input fica transparente e posicionado sobre toda a linha de toque, continuando focável e expondo `checked`, `disabled`, `required`, `name`, `value` e `aria-describedby`; o evento nativo é traduzido para `onChange(checked, event)`. Essa cobertura integral também evita que automação e tecnologias de entrada precisem acertar um alvo recortado de `1 px`.
- `SliderField` mantém um `input type="range"` real, com `min`, `max`, `step`, setas do teclado, `aria-valuetext` e `output` associado por `htmlFor`. O preenchimento visual é calculado entre os limites, sem substituir a mecânica nativa do range.
- No Diário, a seleção individual de alimentos da despensa e “usar todos” migraram para `CheckboxField`. A seleção manual permanece no estado quando “usar todos” é ligado e desligado; descrições de calorias/proteína ficaram associadas ao checkbox para leitura contextual.
- Os ajustes avançados da sugestão de refeição migraram para `SliderField`: tamanho entre `−40%` e `+40%`, com valor/calorias atualizados, e flexibilidade de proteína entre `5%` e `50%`, exibida somente quando seu `CheckboxField` dependente está ativo.
- Na restauração de backup acessada por Configurações, cada categoria importável passou a usar o mesmo `CheckboxField`, preservando total, itens novos/existentes e as estratégias posteriores de anexar/substituir. Nenhuma lógica de backup, Firestore, autenticação ou persistência foi alterada.
- A preferência de tema em Configurações permaneceu como o botão já existente. Não foi criado um switch novo nesta fatia, porque sua aparência ainda não teve protótipo próprio; a regra semântica aprovada apenas reserva o formato de switch para esse tipo de preferência futura.
- O CSS usa tokens já existentes do Trofia nos dois temas, alvo efetivo de toque de pelo menos `44 px`, foco visível, estado desabilitado, marca quadrada invariável e trilhas action/protein distintas. `prefers-reduced-motion` continua sendo respeitado pela camada global do app.
- Os testes focados cobriram os componentes e três hosts em UMD e ESM, incluindo callbacks, associação de descrição, limites, clamp e progresso. A suíte unitária completa passou com 1.206 testes e nenhum skip; o Playwright local ficou nos skips esperados por ausência de credenciais, não sendo aceito como substituto do CI autenticado.
- O primeiro CI autenticado do PR #166 revelou que recortar o checkbox nativo para `1 × 1 px` preservava teclado, mas impedia o `.check()` real da restauração de backup de manter o estado. O input transparente passou a cobrir toda a linha de `44 px`, ampliando o alvo nativo sem mudar semântica ou aparência. O mesmo run mostrou que o Chromium do runner não expõe `getComputedStyle` do pseudo-elemento interno do range; a asserção foi direcionada às propriedades computadas efetivas de progresso e `accent-color`, mantendo a prova de tema sem depender de API inconsistente.
- Depois dessas correções, o gate autenticado final passou com 93/93 testes e nenhum skip. O PR #166 foi mesclado na `main` em 01/09/2026.

**PRs/commits relacionados:** [PR #166 — mesclado](https://github.com/magnoClovis/nutrition-tracker/pull/166); [commit `9a7194b` — componentes, migrações, testes e documentação inicial](https://github.com/magnoClovis/nutrition-tracker/commit/9a7194b); [commit `597457b` — alvo nativo integral e asserções visuais estáveis](https://github.com/magnoClovis/nutrition-tracker/commit/597457b); [commit `4f59fc0` — documentação final da fatia](https://github.com/magnoClovis/nutrition-tracker/commit/4f59fc0); [run autenticado final `33446146673`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33446146673); [merge `e68bc20`](https://github.com/magnoClovis/nutrition-tracker/commit/e68bc20).

## GenericDialog para avisos, confirmações e entradas

**Data (se determinável):** 01/09/2026.

**Propósito:** encerrar a fatia S9 substituindo os diálogos nativos do navegador — visualmente inconsistentes no Android/WebView e dependentes da apresentação do sistema — por um serviço único do Trofia. O componente precisava cobrir aviso, confirmação comum, confirmação destrutiva e entrada de texto sem alterar a lógica funcional dos fluxos consumidores; manter PT/EN/ES controlado pelo app; e reconstruir as garantias de foco, teclado, leitor de tela e navegação de retorno que os diálogos nativos forneciam.

**Recursos:**

- React e `createPortal` para renderização do diálogo fora dos stacking contexts das telas consumidoras.
- Elementos HTML nativos `button` e `input`, roles e atributos ARIA para nome, descrição, modalidade, estado inválido e associação de mensagens.
- CSS One UI 8/Glass UI com tokens existentes do Trofia, temas claro/escuro, safe areas, responsividade e `prefers-reduced-motion`.
- SVGs próprios de traço fino para aviso, confirmação, ação destrutiva, entrada e fechamento.
- Dispatcher de Android Back já existente, integrado somente pela interface pública do app.
- Node.js Test Runner, Playwright Chromium autenticado, Firebase Authentication/App Check, runtime legado e build Vite.

**Arquivos:**

- `generic-dialog.js`
- `src/components/generic-dialog.js`
- `app.js`
- `nutrition-tracker.jsx`
- `src/App.jsx`
- `backup-modal.js`
- `nutrition-tracker-controller.js`
- `one-ui.css`
- `tests/fixtures/index.legacy.html`
- `tests/unit/generic-dialog.test.js`
- `tests/unit/backup-modal.test.js`
- `tests/unit/nutrition-tracker-controller.test.js`
- `tests/unit/app-entry.test.js`
- `tests/smoke/generic-dialog.visual.spec.js`

**O que foi feito:**

- Foi criado `GenericDialogModule` com API assíncrona baseada em Promises para `alert`, `confirm` e `prompt`. A fachada ESM reutiliza a implementação UMD, mantendo o mesmo contrato nos entrypoints Vite e legado.
- O diálogo é renderizado por portal, bloqueia o scroll do `body`, torna o conteúdo principal inerte e `aria-hidden` enquanto aberto, captura Tab dentro do overlay e devolve o foco ao elemento acionador no fechamento. Escape e Android Back cancelam; Enter confirma somente quando a ação está habilitada.
- O estado de aviso apresenta uma ação neutra; confirmações comuns usam a cor verde de ação; vermelho fica restrito ao modo destrutivo explícito. No modo de entrada, o botão principal permanece desabilitado enquanto o texto obrigatório está vazio, sem antecipar feedback inválido antes da interação.
- Os textos e rótulos são recebidos dos hosts já internacionalizados, portanto seguem PT/EN/ES escolhido dentro do Trofia em vez do idioma do sistema operacional.
- Foram substituídos os cinco usos ativos de APIs nativas: aviso de falha ao exportar backup, entrada de volume personalizado de água, confirmação de exclusão de refeição salva, confirmação de substituição ao importar um dia e confirmação para abrir o canal externo de feedback.
- A integração preservou callbacks e efeitos existentes. Nenhuma regra de backup, Firestore, autenticação, sincronização ou Worker foi alterada.
- O overlay recebeu `z-index: 100100`, acima do maior nível existente do modal de backup (`100006`). Essa correção evita que um alerta disparado durante a exportação fique visualmente atrás do modal que o originou.
- A camada visual cobre claro/escuro e desktop/mobile, mantém área de toque, foco visível, largura responsiva e redução de movimento. Os símbolos usam SVG fino coerente com os demais campos customizados.
- Os testes unitários cobrem resolução, cancelamento, entrada, foco, teclado, desmontagem e integrações consumidoras. O smoke autenticado cobre os quatro estados aprovados, ação comum/destrutiva, prompt vazio/válido, ARIA, inert, foco, claro/escuro, desktop/mobile e os dois runtimes.
- O gate local final passou com 1.239 testes unitários sem skip; smokes legado e Vite tiveram somente os 57 skips esperados em cada runtime por ausência local de credenciais; a matriz isolada de cutover passou 60/60 sem skip. O resultado autenticado real do PR é registrado quando disponível no mesmo item.
- O primeiro CI autenticado revelou um erro no próprio roteiro visual: depois de cancelar a confirmação de feedback, o teste tentava fechar o menu tocando novamente na engrenagem, embora o backdrop do menu corretamente intercepte esse toque. O roteiro passou a fechar pelo toque externo disponível ao usuário e a verificar que o menu desapareceu. O timeout desse caso também explicava as 68 falhas posteriores por `ERR_CONNECTION_REFUSED`, causadas pelo encerramento ocioso do servidor após quatro minutos sem requisições; não eram 68 regressões do app.
- O CI seguinte avançou além desse ponto e revelou uma segunda precondição ausente no roteiro: a ação de configurar uma medida personalizada de água fica dentro do disclosure de água, fechado por padrão. O teste passou a expandir esse painel quando necessário e a exigir que o botão esteja visível antes do clique; novamente, as 68 falhas posteriores eram somente a cascata do timeout inicial.
- O terceiro CI autenticado expôs uma sobreposição real exclusiva do layout desktop: o contêiner visual não interativo `[data-diary-metrics]`, posicionado acima do cartão de água por seu stacking context, interceptava o clique em `[data-water-configure]` depois que o disclosure era expandido. A correção mínima definiu `pointer-events: none` nesse contêiner, preservando integralmente seu desenho e permitindo que o controle visível receba o clique real. O smoke passou a verificar também o valor computado de `pointer-events` em desktop, sem recorrer a `force: true` ou mascarar a interação.
- Depois da correção, o gate local completo confirmou 1.239 testes unitários, 38 casos de smoke legado, 38 casos de smoke Vite e 60/60 casos da matriz de cutover. A primeira tentativa isolada do cutover foi interrompida por queda pontual do servidor estático Vite na porta 8776; uma repetição limpa, com as portas previamente verificadas e o timeout ocioso local ampliado, completou toda a matriz em PT/EN/ES, desktop/mobile e claro/escuro, sem skip ou falha.
- O CI autenticado seguinte confirmou que a fixture de refeição salva e o cartão visual eram renderizados, mas revelou que o botão de exclusão expunha ao leitor de tela apenas o caractere visual `×`: o `title` localizado não substituía esse conteúdo como nome acessível. O botão manteve o `×` visual e recebeu `aria-label` igualmente localizado como `Apagar`, `Delete` ou `Eliminar`; testes de contrato UMD/ESM passaram a verificar os três idiomas e a preservação do símbolo. O timeout inicial desse caso encerrou o servidor ocioso e causou 69 falhas posteriores por conexão recusada, tratadas como cascata e não como regressões independentes. Após a correção, o gate local completo passou com 1.241 testes unitários sem skip, 38 casos de smoke legado e 38 de Vite com apenas os 57 skips autenticados locais esperados em cada runtime, além de 60/60 casos de cutover sem skip.
- O CI posterior avançou por todos os fluxos anteriores e revelou uma fixture de falha de exportação desatualizada, não uma regressão do app: o exportador web passou a usar uma URL `data:` como caminho primário e `URL.createObjectURL` somente como fallback, enquanto o teste simulava erro apenas no fallback. A fixture passou a lançar a mesma falha controlada no clique de âncoras com atributo `download` e a manter a falha em `createObjectURL`, cobrindo os dois caminhos reais sem alterar o exportador nem qualquer lógica do aplicativo. O gate local repetido após esse ajuste passou com preflight limpo, 1.241 testes unitários sem skip, 38 casos de smoke legado e 38 de Vite com somente os 57 skips autenticados locais esperados em cada runtime, além de 60/60 casos de cutover sem skip em PT/EN/ES, desktop/mobile e claro/escuro.
- O run autenticado `33488032008`, executado sobre o merge de teste do PR com a `main` em `e39f6bd`, confirmou preflight, unitários, Worker e Functions, mas terminou com 87 casos Playwright aprovados, os mesmos 8 skips autenticados documentados e duas falhas. A falha pertencente à S9 era uma expectativa visual incorreta do próprio smoke: o CSS aprovado mantém `28px` no diálogo desktop e reduz intencionalmente o raio para `25px` no breakpoint móvel de até 420px, enquanto a asserção exigia `28px` nos dois projetos. O teste passou a derivar a expectativa da largura real do viewport (`28px` desktop; `25px` mobile), sem alterar CSS ou comportamento do app. O gate local completo repetido após essa correção passou com preflight limpo, 1.241 testes unitários sem skip, 38 casos legado e 38 Vite com somente os 57 skips autenticados locais esperados por runtime e cutover 60/60 sem skip em toda a matriz PT/EN/ES, desktop/mobile e claro/escuro. Antes do novo push, a branch foi reconciliada com a `main` em `141da41`; o único conflito real era documental em `RESUMO-STATUS.md` e foi resolvido preservando tanto o estado da S9 quanto o incidente App Check/C14-A. Nenhuma lógica concorrente foi editada manualmente. O gate completo sobre essa base final passou novamente: preflight limpo, 1.252 unitários sem skip, 40 smokes legado e 40 Vite com apenas os 57 skips autenticados locais esperados por runtime e cutover 60/60 sem skip.
- A segunda falha do run `33488032008` não pertencia à S9 e foi preservada como evidência para investigação externa: no caso `takes unit labels and controls from the PT, EN, and ES app language`, de `pantry-choice-field.visual.spec.js`, o projeto desktop abriu o app autenticado, executou sequencialmente `setAppLanguage` e o fluxo completo da unidade de alimento/suplemento em PT e EN, então chamou `setAppLanguage('es')`. Esse helper grava `appLang=es` no `localStorage`, persiste `language=es` em `window.storage`, recarrega a página, aguarda o fim de `#loading` e fecha tutorial/aviso se presente. Na tentativa seguinte de abrir `[data-tutorial="tab-despensa"]`, o alvo não existia; o fallback também não encontrou botão `Alimentos`. O snapshot anexado mostrou que o reload havia retornado à tela pública de login já traduzida para espanhol (`Iniciar sesión`, `Crear cuenta`, `Contraseña`), isto é, a preferência de idioma persistiu, mas a sessão autenticada não. A falha ocorreu uma vez no projeto desktop; o mesmo caso, com o mesmo ciclo PT/EN/ES, passou integralmente no projeto mobile durante o próprio run. Ela não apareceu nos gates locais porque esses casos exigem credenciais reais e permanecem entre os skips locais esperados. Portanto, com a evidência disponível nesse ponto, a ocorrência é **intermitente ou específica do projeto desktop no CI, ainda não reproduzida de forma determinística**; nenhuma lógica de autenticação, persistência ou App Check foi alterada neste chat.
- O run autenticado seguinte, `33497924576`, trouxe evidência adicional e impediu o merge condicional. No runtime legado, os 97 casos terminaram com **89 aprovados e os mesmos 8 skips esperados**; tanto o GenericDialog quanto o caso de Alimentos/Despensa com o ciclo PT/EN/ES passaram em desktop e mobile. No Vite, o GenericDialog também passou em desktop e mobile, e o caso de Alimentos/Despensa passou nos dois projetos, mostrando que a queda anterior não é determinística. Porém, no projeto Vite mobile, o caso `uses PT, EN, and ES app-language copy and exposes an accessible empty state`, de `searchable-choice-field.visual.spec.js`, ficou em `#loading` após o reload feito por `setAppLanguage`: o helper esperou 15 segundos pela remoção do elemento, que permaneceu presente nas seis sondagens registradas. O job alcançou então o limite global de **30 minutos** do GitHub Actions e foi cancelado; ficaram 87 casos Vite aprovados e 9 não executados, sem um resumo final de skips para esse segundo runtime. Assim, esta execução não é um gate verde e não autoriza o merge. A recorrência em outro teste autenticado que alterna PT/EN/ES, agora no Vite mobile e presa no loading em vez de retornar explicitamente à tela pública, reforça a hipótese de persistência/restauração de sessão inconsistente após reload, mas não permite determinar a causa. Esta frente não alterou nem tentou corrigir autenticação, App Check, Firestore ou sincronização.
- Para medir a reprodutibilidade sem tocar na causa raiz, o mesmo caso de `SearchableChoiceField` foi executado isoladamente **três vezes** no projeto Vite mobile autenticado, no run `33502189291`. Cada repetição percorreu sequencialmente PT, EN e ES, recarregou o app em cada idioma, abriu o ingrediente de refeição salva e o suplemento no Diário e validou o estado vazio localizado; as três passaram em 15,4 s, 14,6 s e 15,4 s. Contando o auth setup, o Playwright terminou com 4/4 casos aprovados em 58 s e `SMOKE_OUTCOME: success`. A instrumentação temporária registrou 438 chamadas `storage.get`: todas as 438 terminaram, nenhuma lançou erro e nenhuma listagem `storage.list` foi necessária nesse fluxo. A leitura mais lenta observada foi `language`, em aproximadamente 1,0 s; a operação mais lenta foi a gravação assíncrona de `lastLoginAt`, em 1,484 s. Não houve `pageerror`, mensagem de console do tipo erro, `requestfailed` nem requisição Firestore pendente. O único aviso repetido foi o warning conhecido do Firebase de que `127.0.0.1` não está autorizado para operações OAuth por popup/redirect; o caso usa a sessão email/senha já preparada e esse aviso não impediu nenhuma das nove trocas de idioma. Cinco das 96 gravações assíncronas iniciadas ainda não tinham emitido o marcador de conclusão quando o último teste encerrou, mas não eram leituras, não produziram erro e não bloquearam `#loading`. A conclusão é que o travamento observado no run anterior é **intermitente e não foi reproduzido em 3/3 tentativas isoladas**; portanto não foi possível atribuí-lo a uma leitura específica. Nenhuma correção foi tentada. A instrumentação e o comando isolado foram removidos integralmente logo após a coleta; o run aparece globalmente vermelho apenas porque o teste unitário que protege o comando canônico do workflow detectou, como esperado, a substituição diagnóstica temporária de `npm run test:smoke`, enquanto o passo Playwright isolado ficou verde.
- Depois de a intermitência ser aceita para monitoramento, o gate canônico foi repetido no attempt 2 do run `33504751303`. Preflight, 1.252 testes unitários, Worker e Functions passaram sem skip; o runtime legado completou os 97 casos com **89 aprovados e os 8 skips esperados**. No Vite, 96 casos passaram e um falhou no projeto desktop, deixando o gate vermelho e impedindo o merge. A falha ocorreu dentro do roteiro do GenericDialog, mas antes de abrir o diálogo destrutivo: após validar feedback e quantidade personalizada de água, a página permaneceu rolada na parte baixa do Diário, com o disclosure de Água expandido e uma refeição de nove itens. O helper resolveu corretamente `<button data-tutorial="tab-despensa">Alimentos</button>`, porém o botão estava fora do viewport; `locator.click({ force: true })` tentou rolar e terminou com `Element is outside of the viewport`. O screenshot e o snapshot semântico confirmam que o conteúdo do Diário estava visível, enquanto a navegação existia na árvore mas não na área capturada. Não houve falha de aparência, ARIA ou comportamento do `GenericDialog`; o mesmo roteiro passou no legado e no projeto Vite mobile. Mesmo assim, o incidente é **não resolvido**, pode refletir estado de scroll/fixture acumulada ou comportamento da navegação, e não foi mascarado com clique por JavaScript nem novo `force`. Nenhuma correção foi aplicada sem aprovação.
- A navegação do smoke foi estabilizada sem `force: true` e sem exigir o estado frágil `window.scrollY === 0`: o roteiro localiza a aba Alimentos, executa `scrollIntoViewIfNeeded()`, comprova `toBeInViewport()` e somente então realiza o clique normal. A mesma regra passou a valer em desktop e mobile. Isso testa o caminho interativo real e evita confundir a posição residual do scroll do Diário com uma falha do diálogo.
- Uma execução posterior encontrou oito falhas reproduzíveis nos fluxos de refeição, todas também presentes na `main` e fora do escopo do `GenericDialog`. A investigação isolada confirmou que não eram flakiness do servidor nem mudança da S9. O chat principal diagnosticou o incidente como efeito das rules C14-B2 e realizou a reversão/correção separada; esta frente não modificou `firestore.rules`, Firestore, autenticação ou sincronização. Depois de incorporar a `main` corrigida no commit `8e3738c`, o gate local integral da S9 voltou a passar.
- O gate local final sobre a base corrigida concluiu preflight, **1.254/1.254 testes unitários**, 40 casos disponíveis no legado e 40 no Vite, com apenas os 57 skips locais esperados por runtime por ausência de credenciais; a matriz de cutover passou **60/60** em PT/EN/ES, desktop/mobile e claro/escuro. O Worker passou 29 testes Node e 5 de runtime, sem skip; Functions e rules passaram 72/72 testes nos emuladores, também sem skip. Como outro worktree disputava intermitentemente a porta padrão 8080, a suíte de emuladores foi executada em portas temporárias isoladas e a configuração transitória foi removida ao terminar, sem alteração versionada.

**PRs/commits relacionados:** [PR #172 — S9: diálogo genérico do Trofia](https://github.com/magnoClovis/nutrition-tracker/pull/172); [commit `40795f3` — componente, integrações e testes](https://github.com/magnoClovis/nutrition-tracker/commit/40795f3); [commit `6f531d5` — gesto real de fechamento no smoke](https://github.com/magnoClovis/nutrition-tracker/commit/6f531d5); [commit `7d79c71` — precondição do disclosure de água](https://github.com/magnoClovis/nutrition-tracker/commit/7d79c71); [commit `00a51f3` — correção da sobreposição do contêiner de métricas](https://github.com/magnoClovis/nutrition-tracker/commit/00a51f3); [commit `84a28a7` — nome acessível localizado da exclusão](https://github.com/magnoClovis/nutrition-tracker/commit/84a28a7); [commit `58d8e56` — fixture dos caminhos primário e fallback da exportação web](https://github.com/magnoClovis/nutrition-tracker/commit/58d8e56); [commit `cc9cbe5` — instrumentação isolada temporária](https://github.com/magnoClovis/nutrition-tracker/commit/cc9cbe5); [commit `9e2950f` — remoção integral da instrumentação](https://github.com/magnoClovis/nutrition-tracker/commit/9e2950f); [commit `51fe5fd` — navegação responsiva da aba Alimentos no smoke](https://github.com/magnoClovis/nutrition-tracker/commit/51fe5fd); [commit `8e3738c` — reconciliação com a correção externa do incidente C14-B2](https://github.com/magnoClovis/nutrition-tracker/commit/8e3738c); [run autenticado `33457347380` — diagnóstico do gesto de fechamento](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33457347380); [run autenticado `33460811991` — diagnóstico da precondição do disclosure de água](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33460811991); [run autenticado `33461785140` — diagnóstico da sobreposição do contêiner de métricas](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33461785140); [run autenticado `33478313769` — diagnóstico do nome acessível do botão de exclusão](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33478313769); [run autenticado `33483115991` — diagnóstico da fixture do caminho primário de exportação](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33483115991); [run autenticado `33488032008` — raio responsivo e queda de sessão no ciclo ES desktop](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33488032008); [run autenticado `33497924576` — legado verde, recorrência no reload PT/EN/ES do Vite mobile e timeout global](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33497924576); [run isolado `33502189291` — três repetições Vite mobile sem reprodução do travamento](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33502189291); [run canônico `33504751303`, attempt 2 — navegação fora do viewport no Vite desktop](https://github.com/magnoClovis/nutrition-tracker/actions/runs/33504751303/attempts/2).

## D1 - Shell desktop, cabeçalho e navegação em largura total

**Data (se determinável):** 10/09/2026.

**Propósito:** eliminar a sobreposição histórica entre a navegação principal e o conteúdo do cabeçalho em telas web largas. O layout anterior puxava a barra Diário/Alimentos/Semana/Métricas `42px` para cima no breakpoint desktop; dependendo da aba, essa mesma faixa já continha peso/IMC ou indicadores compactos de proteína e calorias. A D1 também materializa a escolha visual aprovada de usar toda a largura útil do shell, em vez da alternativa compacta alinhada à direita.

**Recursos:**

- React 18 e o componente apresentacional UMD/ESM compartilhado do cabeçalho.
- CSS responsivo One UI 8/Glass UI no breakpoint desktop de `1024px`.
- Node Test para contratos estruturais UMD/ESM e proteção do CSS.
- Playwright para medição de `getBoundingClientRect`, viewport, overflow e estilos computados.
- Build Vite e carregador legado comparados pela matriz de cutover.

**Arquivos:**

- `app-header-navigation.js`
- `one-ui.css`
- `tests/unit/app-header-navigation.test.js`
- `tests/unit/desktop-shell-layout.test.js`
- `tests/smoke/desktop-shell.visual.spec.js`
- `CHANGELOG_DESIGN.md`
- `documentation/estado-atual/CHANGELOG_DESIGN.md`
- `documentation/estado-atual/RESUMO-STATUS.md`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`

**O que foi feito:**

- A margem negativa `margin-top: -42px`, causa direta da colisão, foi removida do contrato desktop. A navegação agora começa com margem positiva de `14px`, depois do conteúdo anterior no fluxo.
- A barra passou a usar `width: 100%`, `max-width: 1080px`, `box-sizing: border-box` e `align-self: stretch`, acompanhando a largura útil já usada pelo cabeçalho e pelo conteúdo principal.
- Os dois hosts históricos da navegação foram identificados por `data-app-nav-placement`: `standalone` no Diário e `header` nas demais abas. O host standalone usa `min(1080px, calc(100% - 64px))` e margens automáticas, alinhando suas bordas às do status em 1280, 1440 e 1920px sem deslocar a navegação móvel fixa.
- Nenhum conteúdo, callback, estado, idioma, regra de navegação ou layout interno das telas foi alterado. Em particular, os cards de macros do Diário permanecem reservados para a D2; a D1 não tentou corrigir esse problema adjacente no mesmo PR.
- O contrato unitário verifica a classificação dos dois hosts e protege largura, alinhamento, margem positiva e ausência de margem negativa. O smoke autenticado percorre as quatro abas em 1280/1440/1920, claro/escuro, mede status, navegação e botão de peso/IMC, reprova qualquer interseção e exige alinhamento lateral e ausência de overflow horizontal.
- O teste focado unitário passou em 9/9. A comparação determinística focada de Diário, Alimentos, Semana e Métricas em claro/escuro passou em 8/8, com DOM, estilos e pixels equivalentes entre legado e Vite.
- O gate local passou com preflight limpo, 1.275 testes unitários sem skip, 40 smokes legado e 40 Vite; os 63 skips de cada runtime são exclusivamente os testes autenticados esperados quando as credenciais locais não estão configuradas. A matriz completa de cutover passou 60/60 sem skip em PT/EN/ES, desktop/mobile e claro/escuro.
- A primeira tentativa do cutover completo não chegou a executar porque os servidores da comparação focada permaneceram órfãos nas portas 8775/8776 no Windows. Os processos foram confirmados como `tests/smoke/serve-static.js` iniciados pela própria D1, encerrados de forma direcionada, e a repetição integral passou 60/60; não houve alteração de infraestrutura nem uso de `force: true`.
- O primeiro CI autenticado do PR (`34457136315`) executou 93 smokes, manteve apenas os 8 skips canônicos, mas reprovou os dois projetos Playwright no novo contrato geométrico. O artifact mostrou que, ao sair do Diário para Alimentos em 1280px, o status estava centralizado entre `left: 100px` e `right: 1180px`, enquanto a navegação interna preservava 1080px de largura ancorados em `left: 0`; portanto, não havia mais sobreposição, mas a escolha aprovada de largura total do shell ainda não estava realmente alinhada.
- A correção adicional foi restrita ao mesmo contrato desktop: `margin-left/right: auto` passou da regra exclusiva do host standalone para a regra base de `[data-app-nav]`. Assim, tanto o Diário quanto Alimentos/Semana/Métricas centralizam a barra de 1080px no shell, sem alterar dimensões, callbacks ou o breakpoint móvel. O teste unitário foi reforçado para exigir a centralização na regra compartilhada.

**PRs/commits relacionados:** [PR #187](https://github.com/magnoClovis/nutrition-tracker/pull/187), mesclado em `3ccb852`; commits [`80f9056`](https://github.com/magnoClovis/nutrition-tracker/commit/80f9056), [`72fca87`](https://github.com/magnoClovis/nutrition-tracker/commit/72fca87) e [`09ce928`](https://github.com/magnoClovis/nutrition-tracker/commit/09ce928); [run autenticado `34457136315` — diagnóstico do desalinhamento do host interno](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34457136315); [run autenticado final `34464670583`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34464670583), verde em legado/Vite, desktop/mobile e claro/escuro.

### [D2] - Responsividade do Diário

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 26/09/2026.

- **Data de conclusão:** 27/09/2026.

- **Tempo decorrido:** 5 h 09 min 07 s, do primeiro commit `c9cd072` ao merge `9d3eb03`.

- **Minutos de CI:** 69 min 02 s — pesado 68 min 06 s (`36286683625`: 30 min 35 s; `36288512798`: 37 min 31 s) + leve/documental 56 s (`36286683646`: 24 s; `36288512800`: 32 s).

- **Propósito:** corrigir a composição web do Diário em telas largas, onde cards nutricionais podiam se sobrepor ao conteúdo e a maior parte da experiência permanecia comprimida numa coluna com proporções de celular, desperdiçando a largura disponível. A fatia deve aproveitar o shell desktop corrigido pela D1 sem modificar a experiência mobile já existente.

- **O que se planeja fazer:** transpor para o runtime o protótipo HTML aprovado `d2-diario-desktop.html`, validado em 1280, 1440 e 1920 px, nos temas claro e escuro e nos estados vazio e preenchido. O desktop terá uma faixa estável de quatro resumos — calorias, proteína, carboidratos e água — seguida de uma área de trabalho que distribui refeições, leitura do dia, ações rápidas e sugestão contextual em duas colunas, com aproveitamento adicional em 1920 px quando houver espaço real. Cards, ícones lineares, raios, espaçamentos, cores semânticas e hierarquia tipográfica devem ser registrados como referência para uma adaptação mobile futura; esta fatia não altera breakpoints, DOM nem aparência mobile.

- **Recursos/arquivos principais envolvidos:** protótipo externo `C:\Users\clovi\.codex\visualizations\2026\08\24\01a03230-1014-72b3-a9e6-3906a00e02ea\d2-diario-desktop.html`; `diary-screen.js` e equivalente ESM; controlador e dados já existentes do Diário; `one-ui.css`; componentes de macros, água, refeições, notas, suplementos e sugestão; `CHANGELOG_DESIGN.md` e sua cópia em `documentation/estado-atual/`; testes unitários estruturais; Playwright visual legado/Vite em 1280/1440/1920, vazio/preenchido e claro/escuro.

- **O que foi feito:** o protótipo interativo foi transposto para o runtime apenas nos breakpoints desktop. `diary-screen.js` passou a expor quatro resumos estáveis — calorias, proteína, carboidratos e água — com iconografia SVG linear, mantendo no mobile o resumo anterior de dois cards. `one-ui.css` ampliou o shell do Diário até 1680 px e organizou a experiência em coluna principal de refeições e trilho contextual para leitura do dia, hidratação, notas e suplementos; o seletor de data ocupa a largura útil e a ação global de adicionar refeição permanece prioritária. A navegação larga só é aplicada ao shell standalone, preservando fluxos embutidos, e a transição de `padding` foi removida porque causava deriva geométrica nos screenshots sem acrescentar valor perceptível. A cobertura adicionada valida 1280/1440/1920 px, temas claro/escuro e estados vazio/preenchido no legado e no Vite, além de provar que o mobile continua com a composição anterior. Os testes estruturais focados passaram em 50/50; os recortes visuais focados passaram em 7/7 no legado e 7/7 no Vite; o gate local integral terminou verde com preflight, 1.488/1.488 unitários, smoke autenticado legado/Vite e cutover 60/60. O lock autenticado e as portas dos servidores foram liberados ao final. Os dois HEADs do PR #270 passaram nos CIs pesados `36286683625` e `36288512798` e nos preflights documentais `36286683646` e `36288512800`, sem relaxar requisitos. O PR foi retirado do draft e mesclado na `main` em `9d3eb03`.

- **Alinhamento:** 100%. A entrega correspondeu integralmente ao protótipo e ao escopo aprovados: desktop responsivo nas três larguras e nos dois temas/estados, preservação explícita do mobile, iconografia e linguagem visual documentadas e cobertura legado/Vite. A remoção da transição de `padding` foi uma correção técnica interna para manter geometria determinística, sem desvio visual ou funcional do plano; impacto final neutro para o escopo e positivo para a estabilidade dos testes.

- **PRs/commits relacionados:** [PR #270](https://github.com/magnoClovis/nutrition-tracker/pull/270), mesclado em [`9d3eb03`](https://github.com/magnoClovis/nutrition-tracker/commit/9d3eb03bdcd6aeecb8ce1680059297e914cbf22c); commit funcional [`c9cd072`](https://github.com/magnoClovis/nutrition-tracker/commit/c9cd0722b3a64099d727a373302728b3b5b7f882) e fechamento pré-merge [`588dcfe`](https://github.com/magnoClovis/nutrition-tracker/commit/588dcfe68befe92c4523900f4d15da8b878f5541); CI pesado [`36286683625`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36286683625) e [`36288512798`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36288512798), além dos preflights documentais [`36286683646`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36286683646) e [`36288512800`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36288512800), todos verdes. — **Chat-Origin:** Trofia-UIUX.

### [TEST-D2-FILLED-FIXTURE] - Fixture determinística do Diário preenchido

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 28/09/2026.
- **Data de conclusão:** 28/09/2026.
- **Tempo decorrido:** PR #282: 12 h 18 min 13 s; PR documental #283: 2 min 07 s.
- **Minutos de CI:** PR #282: 82 min 17 s — 54 s leves e 81 min 23 s pesados; PR documental #283: 25 s — 25 s leves e 0 s pesados.
- **Propósito:** tornar determinística a comprovação visual do estado preenchido da D2. O gate do PR #265/C14-F2 passou integralmente no commit funcional `97d1054`, mas o run `36341945423`, tentativa 2, executado após o commit exclusivamente documental `30418eb`, encontrou somente o Diário vazio e encerrou com `desktop-diary-state-not-found:filled`; o PR originador não altera Diário nem o teste D2.
- **O que se planeja fazer:** executar primeiro uma Tarefa 0 sanitizada, em worktree própria baseada na `origin/main`, que agregue apenas sucesso/falha das leituras, quantidade de dias com alguma refeição e avanço da navegação, sem imprimir datas, nomes, nutrientes, UID, credenciais ou tokens. Se a causa for a dependência de dados preexistentes, substituir a busca oportunista por um estado preenchido controlado: capturar o log anterior do dia civil escolhido, gravar uma refeição sintética pela porta compatível legado/Vite, comprovar persistência e renderização antes das asserções, validar os mesmos layouts vazio/preenchido e restaurar exatamente o snapshot anterior no `finally`. Retry, timeout maior, `force:true`, relaxamento geométrico e mudanças em Auth/Firestore/runtime ficam proibidos.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/desktop-diary.visual.spec.js`; `window.storage.readDailyStateCompatible` e `replaceDailyAggregate`; `DateUtils.localToday()`/`addCivilDays()`; Playwright legado/Vite; conta descartável; artefatos `error-context.md`, screenshot e `vite-playwright-results.json` do run `36341945423` tentativa 2; gate local integral e CI autenticado real.
- **O que foi feito:** o artefato `playwright-failure-36341945423-2` foi baixado e preservado fora do Git. O snapshot final mostra 27/08/2026 após o roteiro partir do dia corrente de 27/09/2026 e acionar 31 vezes o botão anterior, provando que a navegação percorreu toda a janela prevista; o estado final exibe explicitamente “Sem registros para este dia”, métricas zeradas e nenhuma falha visível. A Tarefa 0 sanitizada passou no Vite desktop: 32/32 leituras compatíveis e 32/32 avanços da navegação concluíram sem erro; no estado observado, 25 das 32 leituras e 21 das 32 telas continham alguma refeição. A auditoria posterior confirmou que o D2 usava hoje−2/hoje−3 e “Refeição retroativa” declarava hoje−1; `playwright.config.js` mantém `workers: 1` e `fullyParallel: false`, descartando execução simultânea. No gate integral, porém, a navegação relativa do D2 abriu 26/09/2026 e encontrou um marcador residual “Refeição retroativa”, em vez da fixture D2. A correção eliminou ambas as dependências: hoje−14 e hoje−15 ficam reservados ao teste — 14/09/2026 e 13/09/2026 na prova de 28/09/2026 —; seus snapshots são lidos antes da escrita; um contexto escritor aguarda `replaceDailyAggregate`; outro contexto confirma servidor; só depois um terceiro contexto abre a UI e seleciona cada ISO diretamente pelo calendário. O estado preenchido exige exatamente o card `D2 controlled visual meal`, não apenas qualquer refeição; o vazio exige zero cards. O `finally` restaura os dois snapshots e os reconfirma em contexto novo. Um marcador D2 idêntico deixado por eventual interrupção anterior é reconhecido como resíduo próprio e removido sem apagar conteúdo diferente. Não houve retry, aumento de timeout, `force:true`, relaxamento visual ou mudança de runtime, Auth, Firestore e layout. O recorte solicitado — autenticação, “Refeição retroativa” e D2 no legado mobile — passou 3/3 em 1 min 42 s, incluindo restauração. O gate local integral passou com preflight; 1.513/1.513 unitários; smoke legado com 135 aprovados e 10 skips estruturais; smoke Vite 145/145; cutover 60/60. O CI autenticado real também ficou verde: run pesado `36465413429` em 39 min 38 s e preflight leve `36465413410` em 28 s. Os 10 skips do legado são os mesmos casos estruturais Vite-only/diagnóstico e foram executados no runtime Vite; nenhum skip novo foi introduzido. O diagnóstico temporário não foi versionado.
- **Conferência pós-merge:** o padrão vigente exige a duração real dos runs concluídos e não contém exceção que permita excluir um ciclo disparado por commit documental. No PR #282, além do ciclo funcional — pesado `36465413429`, 18:28:23–19:08:01 UTC, 39 min 38 s; leve `36465413410`, 18:28:24–18:28:52 UTC, 28 s —, o commit documental `6037eb6` executou outro ciclo verde — pesado `36473901516`, 19:40:53–20:22:38 UTC, 41 min 45 s; leve `36473901458`, 19:40:53–19:41:19 UTC, 26 s. O total corrigido do #282 é 82 min 17 s, dividido em 81 min 23 s pesados e 54 s leves. No PR documental #283, o primeiro commit `c096996` ocorreu às 21:52:16 UTC e o merge `2a24ead` às 21:54:23 UTC, totalizando 2 min 07 s; o preflight `36488927232` durou 25 s, das 21:52:27 às 21:52:52 UTC. As descrições pós-merge dos dois PRs foram sincronizadas com esses mesmos valores. O `RESUMO-STATUS.md` permaneceu inalterado porque seu formato não exige métricas de tempo ou CI.
- **Alinhamento:** 100%. O diagnóstico distinguiu corretamente dependência de dados mutáveis de uma falha de persistência; a fixture passou a isolar datas, marcador, confirmação no servidor e restauração sem modificar runtime, Auth, Firestore, layout, timeout ou força de interação. Os estados vazio e preenchido continuam cobertos nos dois runtimes e os 10 skips estruturais do legado permanecem cobertos pelo Vite.
- **PRs/commits relacionados:** origem da evidência: PR #265, run [`36341945423`, tentativa 2](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36341945423/attempts/2), HEAD `30418eb1a2e18cd69acb886c0a3a844a8137f259`; correção no [PR #282](https://github.com/magnoClovis/nutrition-tracker/pull/282), iniciada em [`08eefdf`](https://github.com/magnoClovis/nutrition-tracker/commit/08eefdf570fa2a9c6ae6a57deeb94fe5a6b7e18e), implementada em [`ea5e292`](https://github.com/magnoClovis/nutrition-tracker/commit/ea5e2929e3224b67c163a48d5212cfa3ed2f5244), consolidada em [`6037eb6`](https://github.com/magnoClovis/nutrition-tracker/commit/6037eb6a1cb9084d0e5cda957e20f7ee92e0ba5d) e mesclada em [`fdfab8a`](https://github.com/magnoClovis/nutrition-tracker/commit/fdfab8ad4678caa667c490345513469e4462c769); ciclos verdes pesado/leve [`36465413429`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36465413429), [`36465413410`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36465413410), [`36473901516`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36473901516) e [`36473901458`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36473901458). Fechamento no [PR #283](https://github.com/magnoClovis/nutrition-tracker/pull/283), commit [`c096996`](https://github.com/magnoClovis/nutrition-tracker/commit/c09699677eb9433aa95e6e8d0dc7b9d632a748cc), merge [`2a24ead`](https://github.com/magnoClovis/nutrition-tracker/commit/2a24eadf7cfa6ef886b1280fab2e681713b41bbf) e preflight verde [`36488927232`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/36488927232). — **Chat-Origin:** Trofia-UIUX.

## C07 - Cobertura visual autenticada dos componentes customizados

**Data (se determinável):** 30–31/08/2026.

**Propósito:** preservar o gate C07 durante a substituição de controles nativos. Como esses controles carregam acessibilidade e comportamento do sistema por padrão, os componentes customizados precisavam provar não apenas aparência, mas foco, teclado, idioma, responsividade e integração em sessão autenticada real.

**Recursos:**

- GitHub Actions em runner Windows.
- Firebase Authentication e App Check com conta/fixture descartável do CI.
- Playwright Chromium.
- Node.js Test Runner.
- Vite e servidor legado.
- `getComputedStyle`, snapshots de erro e artifacts do Playwright.

**Arquivos:**

- `tests/smoke/choice-field.visual.spec.js`
- `tests/smoke/profile-choice-field.visual.spec.js`
- `tests/smoke/metrics-choice-field.visual.spec.js`
- `tests/smoke/pantry-choice-field.visual.spec.js`
- `tests/smoke/searchable-choice-field.visual.spec.js`
- `tests/smoke/temporal-field.visual.spec.js`
- `tests/smoke/temporal-field-date.visual.spec.js`
- `tests/smoke/numeric-field.visual.spec.js`
- `tests/smoke/metrics-numeric-field.visual.spec.js`
- `tests/smoke/selection-controls.visual.spec.js`
- `tests/smoke/generic-dialog.visual.spec.js`
- `tests/smoke/cutover-visual-matrix.spec.js`
- `tests/smoke/app-orchestration.spec.js`
- `tests/smoke/authenticated-flows.spec.js`
- `tests/smoke/app.smoke.spec.js`
- `tests/smoke/auth.setup.js`
- `tests/smoke/test-helpers.js`
- Testes unitários dos componentes e hosts citados nos itens anteriores.

**O que foi feito:**

- Cada fatia mesclada adicionou ou atualizou teste focado do componente e teste do host que consome seu valor; o `npm test` completo continuou sendo o gate local antes do push.
- Os smokes visuais não se limitaram a screenshots: verificaram propriedades calculadas de fundo, cor, raio, backdrop, overflow e largura, além do valor/estado dos controles.
- A matriz cobriu desktop e mobile, modo claro e escuro, runtime legado e Vite e os idiomas PT/EN/ES escolhidos dentro do app.
- Os testes autenticados usaram a fixture App Check do CI em vez de considerar skips locais como evidência de sucesso. Skips locais por ausência de credenciais foram tratados como esperados, nunca como substituto do run real.
- Foram validados contratos acessíveis como roles, nomes, foco inicial, devolução de foco, Escape, navegação de opções, live regions e estados selecionados.
- Falhas reais produziram artifacts para diagnóstico. No PR #150, esse mecanismo revelou que um teste aparentemente correto em DOM ainda era inutilizável por interceptação de pointer events, impedindo um merge indevido.
- C07 já constava como concluído antes desta frente; este trabalho não reivindica sua criação original. A contribuição foi ampliar e manter o gate para os novos componentes.

**PRs/commits relacionados:**

- PRs [#126](https://github.com/magnoClovis/nutrition-tracker/pull/126), [#130](https://github.com/magnoClovis/nutrition-tracker/pull/130), [#133](https://github.com/magnoClovis/nutrition-tracker/pull/133), [#136](https://github.com/magnoClovis/nutrition-tracker/pull/136), [#138](https://github.com/magnoClovis/nutrition-tracker/pull/138), [#141](https://github.com/magnoClovis/nutrition-tracker/pull/141), [#144](https://github.com/magnoClovis/nutrition-tracker/pull/144), [#146](https://github.com/magnoClovis/nutrition-tracker/pull/146), [#148](https://github.com/magnoClovis/nutrition-tracker/pull/148), [#150](https://github.com/magnoClovis/nutrition-tracker/pull/150), [#166](https://github.com/magnoClovis/nutrition-tracker/pull/166) e [#172](https://github.com/magnoClovis/nutrition-tracker/pull/172).
- Commits de teste específicos: [`0c9ee63`](https://github.com/magnoClovis/nutrition-tracker/commit/0c9ee63fe82e74dbe0532c62f1992e714c2147e0), [`3602275`](https://github.com/magnoClovis/nutrition-tracker/commit/360227568b1bf87c73cefa482c575c4f34f72c58), [`b5c6237`](https://github.com/magnoClovis/nutrition-tracker/commit/b5c623721fcb90a19d43d5d5036ab376ac1e4d0d), [`4ea5a18`](https://github.com/magnoClovis/nutrition-tracker/commit/4ea5a18f7062617358c41a13492825f4206e19dc) e [`73f24c7`](https://github.com/magnoClovis/nutrition-tracker/commit/73f24c75694e3b9fd83815c8ecd4837a90168342).

## Auditoria dos controles nativos e arquitetura S1–S9

**Data (se determinável):** não determinado.

**Propósito:** identificar todos os controles que delegavam apresentação ao navegador/Android e propor uma migração coerente, reutilizável e fatiada, em vez de substituir campos isoladamente sem padrão comum.

**Recursos:**

- Inspeção estática do código React/HTML/CSS do Trofia.
- Inventário de `<select>`, inputs de data/hora/número, checkboxes, ranges e diálogos.
- Avaliação de acessibilidade WAI-ARIA e comportamento esperado em Android/WebView.
- Memória da conversa como fonte de autoria e decisões; Git como confirmação das fatias efetivamente entregues.

**Arquivos:** nenhum arquivo versionado foi criado ou alterado por esta auditoria. Os módulos examinados incluíram telas de cadastro, perfil obrigatório, Adicionar, Diário, Métricas, Alimentos/Despensa e Configurações, mas leitura não é reivindicada como modificação.

**O que foi feito:**

- Foi levantado o uso de seletores nativos em tipo de refeição, categorias/destinos de refeição, confiança, gênero, atividade, objetivo, unidades, ingredientes/suplementos dinâmicos, data de nascimento e horário.
- Foi separado o problema em componentes reutilizáveis: listas estáticas (`ChoiceField`), listas longas/dinâmicas (`SearchableChoiceField`), data/horário (`TemporalField`), números frequentes (`NumericField`), seleção múltipla/faixas (`CheckboxField`/`SliderField`) e diálogos (`GenericDialog`).
- A substituição de um teclado Android real/IME foi explicitamente excluída. O escopo aprovado limitou-se a keypad renderizado dentro da tela do app, preservando o teclado do sistema fora dos campos específicos.
- A auditoria definiu como requisitos transversais PT/EN/ES controlados pelo app, temas claro/escuro, leitor de tela, foco, teclado, desktop/mobile e validação autenticada em legado/Vite.
- O fatiamento aprovado foi S1–S9. Todas as fatias foram implementadas, validadas em CI autenticado e mescladas; o fechamento integral ocorreu com o merge da S7b no PR #150 em 10/09/2026.

**PRs/commits relacionados:** não há PR ou commit próprio da auditoria. As decisões materializadas podem ser rastreadas nos PRs #126–#150, #166 e #172 descritos acima.

## Protótipos e critérios visuais aprovados

**Data (se determinável):** não determinado.

**Propósito:** validar visualmente cada novo tipo de controle antes de alterar o app, reduzindo retrabalho e impedindo que uma decisão de gosto fosse embutida em código sem aprovação explícita.

**Recursos:**

- Protótipos HTML/CSS/JavaScript interativos apresentados na conversa.
- Mockups conceituais fornecidos pelo responsável como referência, não como especificação obrigatória.
- Linguagem visual existente do Trofia: One UI 8/Glass UI, cores por categoria, raios, tipografia e temas claro/escuro.
- SVGs desenhados para os componentes, em vez de ícones de prateleira.

**Arquivos:** nenhum protótipo foi versionado no repositório. Os arquivos externos `trofia_numeric_input_keypad_mockup.html` e `trofia_choicefield_temporalfield_mockup.html` foram fornecidos pelo responsável e usados somente como referência; esta frente não reivindica sua autoria nem modificação.

**O que foi feito:**

- Foram prototipados ChoiceField, TemporalField de horário, TemporalField de data, NumericField, SearchableChoiceField, CheckboxField, SliderField e GenericDialog antes das respectivas implementações.
- O ChoiceField recebeu regra objetiva: até cinco opções sem descrição expandem inline; mais de cinco opções ou qualquer descrição abrem bottom sheet.
- Foi aprovado o fechamento imediato ao selecionar, tanto inline quanto em sheet, eliminando confirmação extra.
- Foi aprovada a combinação de steppers com digitação direta para horário e ano, evitando sequências longas de incrementos.
- Check, chevron, mais/menos, busca, fechar e apagar foram tratados como desenhos de traço fino coerentes com o Trofia.
- O keypad foi inicialmente restrito à quantidade e depois ampliado para medidas corporais frequentes; não foi generalizado para todo campo numérico.
- Cada protótipo contemplou claro/escuro. O protótipo pesquisável recebeu correção específica da scrollbar para acompanhar o tema.
- No protótipo S8, uma inconsistência aparente entre círculo, quadrado e switch foi corrigida antes do código. Ficou documentada a semântica: círculo para escolha exclusiva, quadrado arredondado para checkbox múltiplo e switch para preferência persistente.
- O protótipo S9 validou separadamente aviso, confirmação, entrada e modo escuro; hierarquia de cancelar/agir, bloqueio da confirmação com campo vazio e vermelho exclusivo para ação destrutiva foram aprovados antes do código.
- As aprovações ocorreram na conversa e não deixaram PR/commit independente. Somente as partes materializadas nos PRs citados são consideradas implementadas.

**PRs/commits relacionados:** não há PR ou commit exclusivo dos protótipos. As implementações resultantes estão nos PRs #126, #130, #133, #136, #138, #141, #144, #146, #148, no draft #150, no PR #166 e no PR #172.

## Câmera embutida — protótipo visual C1

**Data de conclusão:** não determinada.

**Tempo decorrido:** não aplicável; C1 foi um protótipo externo sem commit ou merge próprio que permita medir o intervalo exigido.

**Minutos de CI:** não aplicável; C1 não alterou código versionado e não abriu PR.

**Propósito:** validar, antes de qualquer integração nativa, uma câmera para reconhecimento de refeição que ocupe uma seção dedicada da tela em vez de cobrir o Trofia inteiro. O protótipo precisava demonstrar que o restante da interface continuaria reconhecível, que abrir/capturar não produziria mudanças abruptas e que estados de permissão e movimento reduzido teriam tratamento explícito.

**Recursos:**

- Protótipo interativo em HTML, CSS e JavaScript apresentado fora do código de produção.
- Linguagem One UI 8/Glass UI já aprovada no Trofia.
- Temas claro e escuro, layouts desktop e mobile e media query `prefers-reduced-motion`.
- Área visual simulada de câmera; nenhuma API de câmera, foto real ou permissão Android foi acionada pelo protótipo.

**Arquivos:** nenhum arquivo do protótipo C1 foi versionado no repositório. A prova visual permaneceu externa ao app e não alterou runtime, Android ou fluxo de reconhecimento por foto.

**O que se planeja fazer:** construir, antes de qualquer código real, um protótipo interativo que mostrasse a câmera como seção dedicada do fluxo de foto nos estados fechado, abrindo, ativo, capturado e permissão negada. O desenho aprovado deveria contemplar desktop/mobile, claro/escuro, expansão na abertura, contração na captura e alternativa sem animação para `prefers-reduced-motion`, sem assumir que a superfície nativa aceitaria o mesmo acabamento do HTML.

**O que foi feito:**

- Foram apresentados os estados fechado, abrindo, câmera ativa, capturado e permissão negada, nos temas claro e escuro e em dimensões desktop/mobile.
- A abertura expande a área dedicada até o enquadramento ativo; após a captura, a mesma área contrai e preserva a fotografia no espaço reservado, sem substituir a tela inteira.
- A variante mobile recebeu uma correção específica para que a contração não causasse salto ou recorte inadequado do conteúdo.
- Em `prefers-reduced-motion: reduce`, a troca de estado permanece funcional, mas a pulsação/interpolação visual é removida.
- O responsável revisou o arquivo interativo, confirmou a animação em movimento e aprovou definitivamente a direção antes da C2.

**Alinhamento:** 100%. Todos os estados, temas, larguras e variantes de movimento aprovados foram apresentados antes da prova técnica; como era uma etapa exclusivamente visual, não houve desvio de escopo nem impacto sobre o runtime. O impacto final foi positivo para o projeto porque isolou decisões de aparência antes de assumir dependências Android.

**PRs/commits relacionados:** não há PR ou commit; C1 foi exclusivamente uma etapa de prototipação e aprovação visual.

## Câmera embutida — prova técnica Android C2

**Data de conclusão:** 10/09/2026.

**Tempo decorrido:** 9 h 24 min 54 s, do primeiro commit da fatia (`1cd1d18`, 10/09/2026 às 03:31:24 UTC) ao merge (`a20a492`, 10/09/2026 às 12:56:18 UTC).

**Minutos de CI:** 37 min 53 s no total — leve: 35 s (`Documentation preflight`, run `34473574053`); pesado: 37 min 18 s (`CI`, run `34473574033`).

**Propósito:** comprovar que o app Capacitor Android pode hospedar uma vista nativa de câmera limitada a um retângulo medido da interface, sem abrir o picker de câmera em tela cheia e sem antecipar a integração visual/funcional da C3. A prova também precisava preservar integralmente o fluxo atual enquanto o risco técnico de geometria, compatibilidade do plugin e compilação Android era isolado.

**Recursos:**

- Capacitor 8.4.2 e `@capacitor-community/camera-preview` 8.0.1.
- API nativa Android do plugin Camera Preview, configurada com câmera traseira e limites `x`, `y`, `width` e `height` em DIP.
- React/Vite apenas como composição do runtime; o fluxo visual de reconhecimento existente não foi substituído.
- Node.js Test Runner, Vite, Capacitor CLI, Gradle, Android SDK e JDK 21 do Android Studio.
- Playwright para regressão completa dos runtimes legado/Vite e da matriz PT/EN/ES, desktop/mobile e claro/escuro.

**Arquivos:**

- `package.json`
- `package-lock.json`
- `android/capacitor.settings.gradle`
- `android/app/capacitor.build.gradle`
- `src/App.jsx`
- `src/composite/embedded-camera-preview.js`
- `src/composite/embedded-camera-preview-runtime.js`
- `tests/unit/embedded-camera-preview.test.js`

**O que se planeja fazer:** instalar e isolar o Camera Preview compatível com Capacitor 8, medir uma superfície DOM em coordenadas aceitas pelo Android, provar abertura/captura/parada e compilar o projeto nativo sem substituir ainda o callback de produção. A validação deveria separar o risco geométrico e de plugin da futura composição visual, conservar o fallback web e não publicar APK/AAB.

**O que foi feito:**

- O plugin Camera Preview foi fixado em 8.0.1, cuja dependência de `@capacitor/core >= 8.0.2` é compatível com a versão 8.4.2 do Trofia, e sincronizado como módulo Gradle do Android.
- Foi criado um serviço isolado, disponível somente no runtime Capacitor Android, sem trocar o callback `captureFromCamera` atual e sem alterar a tela de reconhecimento; a integração com os estados e transições aprovados permanece responsabilidade da C3.
- `measureEmbeddedPreview` converte o `getBoundingClientRect()` da superfície dedicada em inteiros compatíveis com DIP e rejeita elementos ausentes, medidas não finitas ou áreas menores que 48 × 48.
- `start()` exige Android nativo, impede sessões duplicadas e inicia a câmera traseira com `toBack: false`, `storeToFile: false`, zoom habilitado e o retângulo explícito. Nesta prova, a vista nativa fica acima do WebView somente dentro dos limites informados, evitando tornar todo o fundo do app transparente.
- `capture()` exige sessão ativa, solicita JPEG de até 1280 × 1280 com qualidade máxima para posterior pré-processamento pelo contrato C24 existente e rejeita retorno nativo vazio. `stop()` é idempotente quando a câmera já está inativa e sempre restaura o estado interno mesmo se o plugin falhar ao encerrar.
- Seis testes focados cobrem medição, opções nativas exatas, captura, parada, plataforma web, geometria inválida, duplicidade e normalização de falhas, sem skips.
- O build Vite foi verificado, `npx cap sync android` reconheceu os sete plugins e `gradlew assembleDebug` terminou com `BUILD SUCCESSFUL` usando Android SDK local e JDK 21. O APK gerado foi somente artefato local de debug e não foi publicado.
- O gate local passou com 1270/1270 testes unitários, smoke legado/Vite sem falhas funcionais e cutover 60/60. Os smokes locais omitiram 61 cenários autenticados por runtime por ausência deliberada de credenciais locais; esses cenários permanecem obrigatórios no CI autenticado do PR.
- Uma primeira execução do cutover foi interrompida em 44/60 por `ERR_CONNECTION_REFUSED`. A investigação comprovou que a worktree `.codex-diary-menu-b` iniciou simultaneamente servidores nas mesmas portas fixas 8775/8776. Nenhuma correção de app/teste foi feita na C2; após a suíte concorrente terminar, a repetição isolada passou 60/60.
- A validação física foi concluída em um Galaxy S25 Ultra SM-S938B (Android, 1440 × 3120 px físicos, densidade 600) conectado por USB. Como a C2 não expõe ainda um gatilho de produção, foi usado um harness visual temporário somente no build debug; ele não foi versionado.
- Para preservar integralmente a instalação real versionCode 12 e seus dados, a tentativa de substituição foi abandonada diante dos bloqueios Android `INSTALL_FAILED_VERSION_DOWNGRADE` e `INSTALL_FAILED_UPDATE_INCOMPATIBLE`. O harness foi instalado como pacote paralelo temporário `com.hermegas.trofia.c2proof`, com assinatura debug, e removido ao fim da prova.
- Com a permissão inicialmente revogada, tocar em abrir apresentou o pedido nativo real de câmera do Android; a opção de uso em primeiro plano foi concedida e `dumpsys package` confirmou `android.permission.CAMERA: granted=true`.
- O preview traseiro abriu dentro do retângulo DOM medido de `348 × 420` CSS px, na origem `18,113`, sem ocupar a tela inteira. Título, status e botões externos permaneceram visíveis e acionáveis; a imagem nativa não vazou para fora dos limites retangulares informados.
- A captura física retornou JPEG Base64 não vazio com 690.208 caracteres, a fotografia foi renderizada de volta no espaço dedicado e o serviço executou `stop()`. O log de câmera registrou `DISCONNECT device 0` para o pacote da prova, confirmando a liberação da sessão nativa.
- A prova confirmou o risco visual que fica deliberadamente para C3: com `toBack: false`, a superfície nativa respeita o retângulo, mas se sobrepõe ao acabamento WebView e portanto não herda automaticamente cantos arredondados/borda CSS. A integração deverá desenhar o enquadramento de forma compatível com essa limitação, sem confundir a comprovação geométrica da C2 com o polimento visual da C3.

**Alinhamento:** 100%. A fatia entregou exatamente a prova técnica isolada, compilação, testes e validação física aprovados, mantendo a integração visual fora do escopo. O bloqueio de instalação sobre o pacote oficial levou ao uso seguro de um pacote paralelo temporário, sem alterar o objetivo nem a aplicação distribuída; o impacto foi positivo por preservar dados do usuário e ainda produzir evidência física equivalente para a geometria nativa.

**PRs/commits relacionados:**

- [PR #185 — Android: prova técnica da câmera embutida (C2)](https://github.com/magnoClovis/nutrition-tracker/pull/185), mesclado na `main`.
- [Commit `1cd1d18` — serviço e integração técnica Android](https://github.com/magnoClovis/nutrition-tracker/commit/1cd1d1847f313b683a553ea2a0c8f2c5286ab7e4).

## Câmera embutida — integração visual e funcional C3

**Data de conclusão:** 12/09/2026.

**Tempo decorrido:** 1 h 32 min 37 s, do primeiro commit da fatia (`02805cd`, 12/09/2026 às 10:33:57 UTC) ao merge (`c6a4e4f`, 12/09/2026 às 12:06:34 UTC).

**Minutos de CI:** 28 min 28 s no total — leve: 26 s (`Documentation preflight`, run `34688905498`); pesado: 28 min 02 s (`CI`, run `34688905479`).

**Propósito:** substituir, no Android, a abertura de câmera em tela cheia do fluxo C24 por uma captura realmente embutida na tela de reconhecimento de refeição, sem perder o pré-processamento seguro já existente. A integração precisava reproduzir o protótipo aprovado — área expansível, preview limitado ao card, moldura Glass UI arredondada, controles sobre a imagem e contração após capturar — e resolver a limitação técnica observada na C2, em que `toBack: false` colocava a superfície nativa acima de qualquer acabamento HTML.

**Recursos:**

- Capacitor 8.4.2 e `@capacitor-community/camera-preview` 8.0.1.
- React e máquina de estados controlada do reconhecimento por foto.
- WebView Android transparente de forma condicionada e Camera Preview traseiro com `toBack: true`.
- Pipeline C24 já existente para decodificação, correção de orientação, redesenho em JPEG, remoção de metadados, redução para até 1280 px e limite de 1,5 MB.
- CSS One UI 8/Glass UI, tokens de tema claro/escuro, `clip-path`, máscaras radiais de canto, `backdrop-filter` e `prefers-reduced-motion`.
- Node.js Test Runner, Vite, Playwright e Galaxy S25 Ultra físico para a prova curta da composição nativa.

**Arquivos:**

- `src/composite/embedded-camera-preview.js`
- `src/App.jsx`
- `image-meal-flow.js`
- `image-meal-screen.js`
- `nutrition-tracker-controller.js`
- `one-ui.css`
- `tests/unit/embedded-camera-preview.test.js`
- `tests/unit/embedded-camera-integration.test.js`
- `tests/unit/image-meal-flow.test.js`
- `tests/unit/image-meal-screen.test.js`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`
- `documentation/estado-atual/RESUMO-STATUS.md`

**O que se planeja fazer:** conectar a prova C2 ao fluxo real C24 usando `toBack:true`, transparência localizada da WebView, card arredondado com controles HTML acima do preview, estados explícitos de abertura/atividade/captura, contração após a foto e fallback intacto fora do Android. A viabilidade da moldura sobre a superfície nativa deveria ser comprovada fisicamente antes da implementação definitiva.

**O que foi feito:**

- Antes da integração, foi executado um harness temporário e não versionado no Galaxy S25 Ultra, sob o pacote paralelo `com.hermegas.trofia.c3proof`, para validar especificamente `toBack: true` sem tocar na instalação real do Trofia. O preview traseiro ficou restrito a `348 × 420` CSS px na origem `18,162`; a área local do WebView tornou-se transparente, enquanto o restante da tela permaneceu protegido.
- A prova física confirmou os três critérios condicionantes: imagem nativa visível somente no viewport; indicador “Câmera ativa”, foco, Cancelar e captura HTML clicáveis acima dela; e moldura arredondada sem vazamento nos cantos ou fora do retângulo. Cancelar gerou `CANCEL_OK` e desconexão da câmera; a captura gerou `CAPTURE_OK`, JPEG Base64 não vazio com 112.300 caracteres e desconexão. O pacote, arquivos e capturas temporários foram removidos após a prova.
- O serviço C2 passou a iniciar a superfície com `toBack: true`. A câmera continua recebendo somente `x`, `y`, `width` e `height` medidos do elemento real, portanto não produz pixels fora do card mesmo quando a cadeia do WebView fica transparente durante a sessão.
- A máquina de estados ganhou `camera-opening`, `camera-active` e `camera-capturing`. Em Android nativo, “Tirar foto” abre o viewport dentro da própria tela; em web ou plataforma não compatível, o callback anterior continua acionando o seletor/captura do navegador, preservando o fallback.
- O resultado Base64 do preview é convertido em `Blob` JPEG e entregue a `preprocessMealImage`; nenhuma segunda implementação de tratamento de imagem foi criada. Orientação, descarte de metadados, dimensões, compressão, URL transitória, descarte e payload da análise continuam sob o contrato C24.
- A interface usa botões HTML semânticos para Cancelar e Capturar, `role=status` com `aria-live=polite` para abertura/atividade/captura e rótulos localizados em PT/EN/ES. Falta de permissão reutiliza o erro específico existente; indisponibilidade de abertura recebe mensagem própria com recuperação pela galeria.
- Quatro máscaras radiais HTML cobrem os cantos do retângulo nativo e mantêm raio de 26 px no desktop e 24 px no mobile. Indicador, quadro de foco e barra de ações permanecem acima da câmera com contraste independente do tema; cores externas vêm dos tokens ativos do Trofia.
- A abertura usa expansão por `clip-path`; ao capturar, o mesmo card contrai antes de mostrar a foto processada. Em `prefers-reduced-motion: reduce`, as animações são eliminadas sem remover estados ou ações.
- O encerramento é acionado ao cancelar, fechar/desmontar a tela, descartar ou concluir a captura. Foi coberta também a corrida em que o usuário cancela antes de `CameraPreview.start()` terminar: o serviço tenta parar imediatamente e repete a limpeza após o `start` atrasado, impedindo uma sessão nativa órfã.
- Os testes focados terminaram com 107/107 casos e nenhum skip. O gate local completo passou com preflight limpo, 1.328/1.328 testes unitários sem skip, smokes legado e Vite sem falhas no perfil local e cutover 60/60 sem skip em PT/EN/ES, desktop/mobile e claro/escuro. Os 63 skips por runtime nos smokes locais são exclusivamente os testes autenticados já documentados, ausentes por falta deliberada de credenciais locais; o CI autenticado do PR permanece o gate externo obrigatório.
- O PR passou pelo CI autenticado, foi retirado do modo draft por autorização explícita e mesclado na `main`. Nenhum APK/AAB foi publicado.

**Alinhamento:** 100%. A composição final reproduziu o protótipo aprovado e resolveu a limitação `toBack:false` descoberta na C2 por meio de `toBack:true`, transparência localizada e máscaras HTML, sem duplicar o pipeline de imagem nem ampliar funções fotográficas. A adaptação técnica foi parte prevista da prova condicionante e teve impacto positivo ao manter controles acessíveis e o acabamento Glass UI sobre a câmera real.

**PRs/commits relacionados:**

- [PR #190 — Android: integrar câmera embutida no reconhecimento (C3)](https://github.com/magnoClovis/nutrition-tracker/pull/190), mesclado na `main`.
- [Commit `02805cd` — integração visual e funcional da câmera embutida](https://github.com/magnoClovis/nutrition-tracker/commit/02805cd).
- [Merge `c6a4e4f` — incorporação do PR #190 na `main`](https://github.com/magnoClovis/nutrition-tracker/commit/c6a4e4f9aaccf768d1fbd85f25ed9bb49a4bb72f).

## Câmera embutida — robustez nativa e ciclo de vida C4a

**Data de conclusão:** 12/09/2026.

**Tempo decorrido:** 1 h 01 min 30 s, do primeiro commit da fatia (`ad84f4f`, 12/09/2026 às 14:06:14 UTC) ao merge (`e6f8bef`, 12/09/2026 às 15:07:44 UTC).

**Minutos de CI:** 30 min 43 s no total — leve: 23 s (`Documentation preflight`, run `34699425320`); pesado: 30 min 20 s (`CI`, run `34699425213`).

**Propósito:** tornar a câmera embutida da C3 resiliente aos eventos e falhas reais do Android sem ampliar seu conjunto de funções. A subfatia precisava impedir sessões nativas órfãs quando o usuário cancela, usa Voltar, envia o app ao background ou abandona uma operação ainda pendente; limitar esperas indefinidas do plugin; estabilizar a geometria entre WebView e superfície nativa; e tratar permissão, captura vazia e indisponibilidade de maneira previsível. Zoom, troca de câmera, flash, gestos e edição fotográfica permaneceram explicitamente fora do escopo.

**Recursos:**

- Capacitor 8.4.2, `@capacitor-community/camera-preview` 8.0.1, `@capacitor/app` 8.1.1 e `@capacitor/camera` 8.2.1.
- Eventos Android `appStateChange` e `backButton`, Camera Preview traseiro com `toBack:true` e API de permissão real do Capacitor Camera.
- React e máquina de estados do fluxo C24 para coordenar abertura, captura, interrupção, descarte e recuperação.
- CSS One UI 8/Glass UI para congelamento temporário de scroll/overscroll somente durante a sessão nativa.
- Node.js Test Runner, Vite, Playwright, Capacitor CLI, Gradle, Android SDK, JDK 21 e inspeção ADB com `dumpsys media.camera`/`dumpsys window`.
- Galaxy S25 Ultra SM-S938B físico, conectado por USB, para validação de permissão, geometria, orientação, captura e ciclo de vida reais.

**Arquivos:**

- `src/composite/embedded-camera-preview.js`
- `src/composite/embedded-camera-preview-runtime.js`
- `src/composite/android-app-runtime.js`
- `src/composite/android-back-navigation.js`
- `src/App.jsx`
- `image-meal-flow.js`
- `nutrition-tracker-controller.js`
- `one-ui.css`
- `tests/unit/embedded-camera-preview.test.js`
- `tests/unit/embedded-camera-integration.test.js`
- `tests/unit/image-meal-flow.test.js`
- `tests/unit/android-app-runtime.test.js`
- `tests/unit/android-back-navigation.test.js`
- `tests/unit/nutrition-tracker-controller.test.js`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`
- `documentation/estado-atual/RESUMO-STATUS.md`

**O que se planeja fazer:** endurecer exclusivamente a operação nativa já aprovada contra permissão negada, timeouts, falhas de parada, resultados assíncronos tardios, background, Voltar e mudança de orientação; comprovar repetição, captura e liberação da câmera no Galaxy; e manter zoom, flash, troca de câmera, gestos e edição explicitamente fora do escopo.

**O que foi feito:**

- O runtime da câmera passou a receber o plugin Capacitor Camera exclusivamente para consultar e solicitar `CAMERA`; estados `granted`/`limited` permitem a abertura, `prompt` aciona a solicitação nativa e negativa explícita retorna `camera-permission-denied` antes de iniciar o preview.
- `start`, `capture` e cada tentativa de `stop` receberam limite de 12 segundos. A parada nativa tenta novamente uma única vez após falha transitória e sempre devolve o serviço ao estado `idle`, evitando bloqueio permanente da interface.
- A janela assíncrona de abertura foi fechada em dois caminhos: cancelamento enquanto `start()` está pendente e resolução do plugin depois de um timeout. Em ambos, uma limpeza tardia adicional impede que a superfície nativa reapareça após a UI já ter abandonado a câmera.
- Uma captura que termina depois de cancelamento é rejeitada como `preview-capture-cancelled` e não pode restaurar a fase ativa. Retorno nativo sem Base64 é classificado como foto inválida; falhas/timeouts de abertura, captura ou encerramento reutilizam a recuperação existente de câmera indisponível, mantendo a galeria acessível.
- O Camera Preview passou a usar `lockAndroidOrientation:true` para impedir que uma rotação invalide as coordenadas DOM já enviadas à superfície nativa. `enableZoom:false` registra tecnicamente o escopo aprovado de captura simples, sem introduzir gesto ou recurso novo.
- O runtime Android ganhou inscrição removível em `appStateChange`. Ao perder o foreground, o controlador interrompe apenas uma câmera embutida ativa, preservando a fotografia anterior quando existente. A limpeza também ocorre no teardown do listener.
- O resolvedor central de Voltar recebeu `imageMealCameraActive` no nível das superfícies do fluxo de adição. O primeiro Voltar cancela a câmera e permanece na tela; só um Voltar posterior continua a hierarquia normal de navegação.
- Enquanto `[data-camera-native-active="true"]` existe, o `body` bloqueia scroll e overscroll, estabilizando o retângulo passado ao Android sem alterar a rolagem normal antes/depois da sessão.
- A prova física usou um APK debug temporário e isolado no pacote `com.hermegas.trofia.c4proof`, construído com os serviços reais da branch. O pacote não substituiu a instalação oficial, não foi publicado e foi desinstalado ao fim; os fontes temporários do harness não foram versionados.
- No Galaxy, o Android apresentou a permissão real (interface do sistema em espanhol) e a concessão “durante o uso” abriu a câmera traseira como cliente `com.hermegas.trofia.c4proof`. O preview permaneceu confinado ao card arredondado, com indicador e botões HTML visíveis/clicáveis sobre a imagem.
- Uma solicitação temporária de rotação para 90° manteve a Activity e o viewport em `ROTATION_0`/`portrait-primary`; as configurações originais de autorrotação foram restauradas imediatamente depois.
- Home liberou o cliente da câmera antes do retorno; Voltar produziu `BACK_STOPPED`, manteve a Activity aberta e removeu o cliente nativo. Três ciclos consecutivos abrir/cancelar tiveram câmera ativa ao abrir e liberação confirmada após cada cancelamento.
- A captura física retornou JPEG Base64 não vazio com 664.996 caracteres, exibiu a fotografia no espaço dedicado, retornou a fase a `idle` e deixou `dumpsys media.camera` sem cliente do pacote. A negativa real de permissão retornou `START_ERROR camera-permission-denied` sem abrir ou prender a câmera.
- Depois da prova, o bundle Vite de produção foi restaurado no projeto Android, `npx cap sync android` reconheceu os sete plugins e `gradlew assembleDebug` concluiu com `BUILD SUCCESSFUL` usando o JDK 21 do Android Studio.
- O gate focado final passou com 105/105 casos sem skip, cobrindo permissões, timeouts, segunda limpeza tardia, retry de parada, captura após cancelamento, background, Voltar e integração UMD/ESM. O gate local completo terminou com preflight limpo, 1.337/1.337 unitários sem skip, smokes legado e Vite com 40 aprovações e somente os 63 skips autenticados esperados em cada runtime, e cutover 60/60 sem skip em PT/EN/ES, desktop/mobile e claro/escuro. O CI autenticado `34699425213` passou com todos os cenários reais habilitados; o PR foi mesclado na `main` em 12/09/2026.

**Alinhamento:** 100%. Todos os cenários de robustez aprovados foram implementados e fisicamente verificados sem introduzir qualquer função fotográfica excluída. Os mecanismos adicionais de segunda limpeza tardia e retry único de `stop()` materializaram riscos identificados durante a auditoria, permaneceram dentro do escopo de robustez e tiveram impacto positivo ao reduzir a possibilidade de sessão nativa órfã.

**PRs/commits relacionados:**

- [PR #192 — Android: robustecer ciclo de vida da câmera embutida (C4a)](https://github.com/magnoClovis/nutrition-tracker/pull/192), mesclado na `main`.
- [Commit `ad84f4f` — robustez nativa, ciclo de vida, testes e registro documental](https://github.com/magnoClovis/nutrition-tracker/commit/ad84f4f50ee80230822a93d41a8a0076f773a26e).
- [Merge `e6f8bef` — incorporação do PR #192 na `main`](https://github.com/magnoClovis/nutrition-tracker/commit/e6f8bef74c89d6beb30670e0303bfc8ef6a49013).

## Câmera embutida — acessibilidade e acabamento resiliente C4b

**Data de conclusão:** 12/09/2026.

**Tempo decorrido:** 48 min 33 s, do primeiro commit da fatia (`d6b7066`, 12/09/2026 às 18:01:15 UTC) ao merge (`050182d`, 12/09/2026 às 18:49:48 UTC).

**Minutos de CI:** 30 min 17 s no total — leve: 25 s (`Documentation preflight`, run `34710539830`); pesado: 29 min 52 s (`CI`, run `34710539851`).

**Propósito:** concluir a câmera embutida sem ampliar suas funções fotográficas, cobrindo as garantias que uma superfície nativa costuma oferecer e que precisam ser reconstruídas na composição híbrida WebView/Android. A subfatia deve permitir uso previsível com TalkBack, teclado e fonte ampliada; anunciar mudanças de fase sem duplicidade; manter foco e ações em ordem lógica; oferecer recuperação real após negação de permissão; conservar contraste e alvos de toque nos dois temas; localizar toda a recuperação em PT/EN/ES; e garantir que fotos temporárias não sobrevivam ao descarte, teardown ou resolução assíncrona tardia.

**Recursos:**

- React e máquina de estados controlada do reconhecimento por foto C24.
- Capacitor Android, Camera Preview e a API `openSettings()` já fornecida por `@capacitor-mlkit/barcode-scanning`, reutilizada apenas para abrir os detalhes do aplicativo no sistema.
- Semântica web nativa (`button`, foco programático, `role=status`, `aria-live=polite`, `aria-atomic=true` e `role=alert`) exposta pelo WebView ao serviço de acessibilidade Android.
- CSS One UI 8/Glass UI com tokens de tema, foco persistente, contraste reforçado, layout flexível e alvos mínimos de 48 px.
- Node.js Test Runner, Vite, Playwright, Capacitor CLI, Gradle, Android SDK, JDK 21, Chrome DevTools Protocol e inspeção ADB de acessibilidade/câmera.
- Galaxy S25 Ultra SM-S938B físico com Samsung TalkBack e escala de fonte Android em 200% para comprovação em aparelho real.

**Arquivos:**

- `src/composite/android-app-runtime.js`
- `src/App.jsx`
- `nutrition-tracker-controller.js`
- `image-meal-screen.js`
- `one-ui.css`
- `tests/unit/android-app-runtime.test.js`
- `tests/unit/embedded-camera-integration.test.js`
- `tests/unit/image-meal-flow.test.js`
- `tests/unit/image-meal-screen.test.js`
- `tests/unit/nutrition-tracker-controller.test.js`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`
- `documentation/estado-atual/RESUMO-STATUS.md`

**O que se planeja fazer:** preservar o desenho C3 aprovado e implementar exclusivamente robustez acessível: foco claramente visível e restaurado em cada transição; anúncios localizados de abertura, câmera pronta e foto capturada; ordem Cancelar/Capturar coerente; recuperação de permissão por Configurações ou galeria; resistência a fonte 200%; contraste e alvos de toque suficientes; e descarte comprovado de blobs/Base64 temporários. Zoom, flash, troca de câmera, gestos e edição fotográfica permanecem fora do escopo.

**O que foi feito:**

- O runtime Android ganhou `canOpenSettings()` e `openSettings()` com comportamento inerte fora do Capacitor Android. A composição reutiliza a implementação nativa já instalada do ML Kit somente para abrir a página real de detalhes/permissões do Trofia, sem introduzir plugin ou permissão novos.
- O controlador registra a fase anterior e move o foco, sem alterar o scroll, para o próximo alvo lógico: Cancelar durante a abertura, Abrir configurações/galeria após negação, Analisar foto após captura e o gatilho da câmera depois de cancelar. A regra de foco usa seletores estáveis e não depende do texto traduzido.
- O contorno de foco da câmera passou a ser explícito e persistente enquanto o elemento está focado: anel interno de 3 px baseado na superfície e anel externo de 6 px azul, perceptíveis por teclado, foco programático e navegação assistiva, sem timer.
- Um único live region oculto anuncia, em PT/EN/ES, abertura, câmera pronta e captura concluída. O indicador visual “Câmera ativa” permanece na tela, mas é ocultado da árvore acessível para impedir fala duplicada; erros de permissão continuam como alerta imediato.
- O estado de permissão negada ganhou título e instrução localizados, botão primário para abrir as configurações reais e recuperação secundária por galeria. A ordem física e semântica mantém Cancelar antes de Capturar durante o preview e Configurações antes das alternativas no erro.
- Os controles da câmera podem quebrar linha e crescer, têm altura mínima de 48 px e mantêm espaçamento mesmo com fonte ampliada. A ação de captura recebeu preenchimento verde mais escuro para preservar contraste de texto branco nos temas claro e escuro; o botão de configurações no modo escuro apresentou contraste calculado de aproximadamente 7,92:1.
- A máquina de fluxo ganhou testes para descartar uma captura pré-processada que resolve depois do teardown e para liberar uma foto retida quando a tela é destruída durante sessão nativa, sem persistir a imagem reconhecida.
- A validação física foi feita com APK debug isolado `com.hermegas.trofia.c4bproof`, composto pelos mesmos screen, CSS e runtimes de produção; nenhum AAB/APK foi publicado e o pacote/harness foram removidos ao fim.
- No Galaxy, TalkBack foi habilitado temporariamente e a árvore Android registrou foco real na ação localizada “Abrir ajustes”. A câmera traseira abriu, capturou JPEG Base64 não vazio, anunciou “Câmera ativa. Pronta para capturar.” e “Foto capturada. Confira a imagem antes de analisar.”, transferiu foco para “Analisar foto” com os dois anéis visíveis e liberou o cliente nativo após capturar.
- Com fonte do sistema em 200%, Cancelar e Capturar empilharam sem corte ou sobreposição e mediram aproximadamente 58,9 px de altura cada; o preview permaneceu confinado ao card. A recuperação PT/EN/ES foi conferida no aparelho, e “Abrir configurações” levou efetivamente a `com.android.settings/.applications.InstalledAppDetails`.
- As preferências temporárias do dispositivo foram restauradas ao final: TalkBack desligado, fonte em 100%, APK paralelo desinstalado, forward ADB removido e nenhuma sessão ativa da câmera mantida.
- O gate focado final passou com 114/114 casos sem skip. O primeiro `npm test` revelou somente dependências locais ausentes do Worker e contagens estruturais desatualizadas após a adição intencional de um efeito/ref; as dependências foram instaladas pelo lockfile e a expectativa foi alinhada de 41/26 para 42/27, sem mudança funcional fora da C4b. A repetição integral terminou com preflight limpo, 1.360/1.360 unitários sem skip, 40 aprovações e apenas os 63 skips autenticados esperados em cada smoke local legado/Vite, e cutover 60/60 sem skip em PT/EN/ES, desktop/mobile e claro/escuro. O CI autenticado pesado `34710539851` e o preflight documental `34710539830` passaram integralmente, sem skip adicional; o PR foi retirado do draft e mesclado na `main`.

**Alinhamento:** 100%: todos os cenários aprovados foram implementados e comprovados por testes locais, CI autenticado e validação física, sem adicionar zoom, flash, troca de câmera, gestos ou edição fotográfica. O impacto final foi positivo: a câmera embutida preserva o desenho C3 e agora oferece recuperação de permissão, foco, anúncios, contraste, alvos e descarte temporário compatíveis com o escopo resiliente aprovado.

**PRs/commits relacionados:**

- [PR #194 — Android: concluir acessibilidade da câmera embutida (C4b)](https://github.com/magnoClovis/nutrition-tracker/pull/194), mesclado na `main`.
- [Commit `d6b7066` — acessibilidade, recuperação, testes e documentação da C4b](https://github.com/magnoClovis/nutrition-tracker/commit/d6b70665b72aee330704c85ff07e515ea91efda4).
- [Merge `050182d` — incorporação do PR #194 na `main`](https://github.com/magnoClovis/nutrition-tracker/commit/050182d8094b22c72f1e79fcc893fd37bd6069c5).
- [CI autenticado `34710539851`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34710539851) e [preflight documental `34710539830`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34710539830), ambos concluídos com sucesso.

## Incidente crítico da câmera embutida na build publicada — CAM-INC-1

**Data de conclusão:** 13/09/2026.

**Tempo decorrido:** 3 h 18 min 59 s, do primeiro commit `d10305f` em 13/09/2026 09:44:32 UTC ao merge `13bd540` em 13/09/2026 13:03:31 UTC.

**Minutos de CI:** 121 min 02 s no total — 4 min 54 s de CI leve (`Documentation preflight`) e 116 min 08 s de CI pesado (`CI`). O total inclui todos os seis pares de runs disparados pelo PR: execuções substituídas/canceladas, o diagnóstico vermelho `34753921127` e o gate final verde, sem descartar consumo real intermediário.

**Propósito:** restaurar com urgência a câmera embutida que ficou inutilizável na build distribuída pela Play. No aparelho do usuário, ao selecionar “Foto”, a tela chegava ao estado “Câmera ativa”, mas o preview permanecia preto e as ações Cancelar/Capturar ficavam fora da área alcançável; o modal aparentava estar preso porque a mesma regra que estabilizava a geometria nativa bloqueava a rolagem antes de posicionar o card. Esta primeira fatia preserva deliberadamente o desenho C1–C4 e corrige somente a cadeia de transparência e a ordem entre reposicionamento, medição e bloqueio. O incidente continuará aberto até a CAM-INC-2 comprovar a correção instalada a partir do artefato real da Play Store.

**Recursos:**

- CSS One UI 8/Glass UI, cascade/especificidade de `:has()` e inspeção real com `getComputedStyle` em Chromium.
- React e a máquina de estados da câmera (`camera-opening`, `camera-active`, `camera-capturing`).
- `@capacitor-community/camera-preview` com `toBack:true`, medição DOM em CSS pixels e sincronização por `requestAnimationFrame` antes do início nativo.
- Node.js Test Runner, Playwright, Vite, Capacitor CLI, Gradle/Android SDK e Galaxy físico para a prova do release candidato.

**Arquivos:**

- `one-ui.css`
- `image-meal-screen.js`
- `src/composite/embedded-camera-preview.js`
- `tests/unit/embedded-camera-preview.test.js`
- `tests/unit/embedded-camera-integration.test.js`
- `tests/unit/image-meal-screen.test.js`
- `tests/smoke/embedded-camera-hotfix.visual.spec.js`
- `documentation/historico/2026-08-31-ui-campos-customizados.md`
- `documentation/estado-atual/RESUMO-STATUS.md`

**O que se planeja fazer:** tornar toda a cadeia WebView transparente em claro e escuro enquanto o preview nativo estiver ativo; permitir que o modal role automaticamente até o card completo durante a abertura; medir a superfície somente depois de dois frames de estabilização; travar o scroll apenas após o preview atingir a fase ativa; comprovar a cascade por `getComputedStyle` e a presença das ações no viewport em desktop/mobile, legado/Vite; executar o gate completo, gerar um release candidato e validar preview, captura e saída no Galaxy sem adicionar flash, X dedicado ou qualquer elemento do redesenho futuro.

**O que foi feito:** a investigação confirmou que o plugin estava incluído no Android e que o estado “Câmera ativa” provava a resolução do runtime nativo; a ausência de imagem no tema escuro vinha da regra `body:has([data-one-ui-root][data-theme="dark"])`, mais específica que a transparência da câmera, enquanto as ações inacessíveis vinham do bloqueio de `overflow` aplicado ainda em `camera-opening`. O hotfix elevou explicitamente a especificidade da transparência escura, separou “câmera visível” de “geometria travada” e passou a rolar o card completo para dentro do viewport antes de medir a superfície nativa. O serviço aguarda dois frames após o scroll, marca a geometria como pronta, espera a aplicação do lock e só então envia `x`, `y`, `width` e `height` ao plugin, eliminando a janela em que usuário e preview poderiam divergir. Testes unitários cobrem o delta de scroll, a ordem de medição e os novos estados; um teste Playwright usa `getComputedStyle` real para comprovar fundo transparente e controles no viewport em claro/escuro, desktop/mobile, legado/Vite. O gate local passou com preflight limpo, 1.362/1.362 unitários sem skip, smokes legado/Vite sem falhas e somente os skips autenticados esperados pela ausência de credenciais locais, e cutover 60/60 sem skip. O CI autenticado final `34757379713` passou com 1.362 unitários e 107/107 Playwright, zero skip; o preflight documental final `34757379696` também ficou verde.

A prova física foi executada no Galaxy SM-S938B com um pacote `release` isolado `com.hermegas.trofia.hotfixproof`, construído com o mesmo bundle web corrigido, a mesma configuração Capacitor e o mesmo plugin nativo do candidato CAM-INC-1. O AAB upload-signed real também foi gerado (`SHA-256 AD7D9FA1F7B4C7B3983C5ED2EA87C0E2FDD368C6CBC80143A8296114325F28DB`), mas seu APK local não podia substituir de modo não destrutivo o app oficial versionCode 13: a assinatura local é a chave de upload, enquanto o APK instalado pela Play usa a chave de app-signing da Play. Para não desinstalar o app oficial nem apagar seus dados, a prova pré-Play recebeu apenas um `applicationIdSuffix` temporário e um harness estático; ambos ficaram fora do Git e foram removidos depois do teste. No aparelho, o preview traseiro real apareceu localizado dentro do card arredondado, sem vazamento sobre o restante da WebView, com “Câmera ativa”, “Cancelar” e “Capturar foto” visíveis e alcançáveis nos temas escuro e claro. A captura retornou `CAPTURA OK` com 1.157.148 caracteres Base64, e o caminho Cancelar retornou “Câmera encerrada”, comprovando abertura, captura e liberação funcional. O primeiro harness de prova continha por engano um fundo adicional em `[data-image-meal-screen]`, ausente no app real, e produziu uma falsa oclusão; essa diferença foi removida somente do harness, sem alterar o hotfix, antes de repetir a prova válida. O pacote temporário foi desinstalado, o app oficial permaneceu intacto em `0.11.0-beta`/versionCode 13 e todas as configurações modificadas no Galaxy foram restauradas. A limitação entre chave de upload e chave de distribuição reforça por que esta evidência fecha apenas CAM-INC-1: o incidente continuará aberto até CAM-INC-2 publicar o AAB no canal interno e repetir a validação a partir do APK assinado e instalado pela própria Play Store.

O primeiro CI disparado depois do registro físico (`34753921127`) executou 106 testes Playwright Vite com zero skips e falhou exclusivamente na asserção histórica de altura do `ChoiceField`: o alvo CSS continuava sendo 48 px, mas `getBoundingClientRect()` devolveu `47.99998474121094` px por arredondamento subpixel do Chromium. A mesma asserção havia passado no SHA anterior e não havia alteração do componente. Com aprovação explícita, o teste passou a declarar separadamente o alvo de 48 px e uma tolerância máxima de 0,5 px somente na comparação geométrica; nenhum CSS ou código do app foi alterado. O gate local completo posterior passou com 1.362 unitários, 44 smokes públicos e 63 skips autenticados esperados em cada runtime, além de cutover 60/60. O CI autenticado final exerceu a asserção corrigida e passou com todos os 107 Playwright, confirmando que a tolerância cobre somente a representação subpixel observada.

**Alinhamento:** 100%. O hotfix entregue permaneceu estritamente dentro do escopo aprovado: transparência, ordenação de scroll/medição/lock, cobertura computada e prova física em release candidato, sem introduzir flash, X dedicado ou redesenho. A adaptação não destrutiva do identificador do pacote foi restrita ao harness de prova por causa da separação obrigatória entre chave de upload e chave de app-signing da Play; o impacto foi positivo, pois preservou o app oficial e os dados do aparelho sem reduzir a exigência posterior de validação do artefato distribuído em CAM-INC-2.

**PRs/commits relacionados:**

- [PR #196 — Hotfix: restaurar câmera embutida na build publicada (CAM-INC-1)](https://github.com/magnoClovis/nutrition-tracker/pull/196), mesclado na `main`.
- [Commit `d10305f` — correção da transparência e geometria](https://github.com/magnoClovis/nutrition-tracker/commit/d10305f53fbe4c5cefca022ab008f59705667301).
- [Commit `879d183` — tolerância de 0,5 px para arredondamento subpixel do teste](https://github.com/magnoClovis/nutrition-tracker/commit/879d18306e53e2a04ace13be80caba1bb725c9f9).
- [Merge `13bd540` — incorporação do PR #196 na `main`](https://github.com/magnoClovis/nutrition-tracker/commit/13bd540f1e52f5af86cf0af7bb71795e9f2a6ff5).
- [CI autenticado final `34757379713`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34757379713) e [preflight documental final `34757379696`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34757379696), ambos concluídos com sucesso e sem skip no SHA mesclado.

## CAM-INC-2 — validação final do hotfix pelo artefato real da Play Store

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** 14/09/2026.

**Data de conclusão:** 21/09/2026.

**Tempo decorrido:** 7d00h14m28s, do primeiro commit da fatia (`d8a508a`, 14/09/2026 18:26:43 UTC) ao merge que concluiu a prova Play (`95a08bd`, 21/09/2026 18:41:11 UTC).

**Minutos de CI:** 4h48m27s no total — 5m06s leves e 4h43m21s pesados. O valor soma os 31m22s efetivamente consumidos pelo PR preparatório #200 (1m12s leve; 30m10s pesado) aos 4h17m05s do PR conclusivo #227 (3m54s leves; 4h13m11s pesados), incluindo execuções intermediárias e o run pesado supersedido `35639282410`, cancelado após consumir 8m50s; o run `35639629635` foi cancelado sem criar job e, portanto, não adicionou minutos fictícios.

**Propósito:** fechar a lacuna que permitiu que a primeira implementação da câmera funcionasse em release candidato local, mas falhasse no pacote efetivamente distribuído. A comprovação precisa usar o APK gerado e assinado pela Play, com App Check/Play Integrity e o mesmo caminho de instalação recebido pelos usuários.

**Recursos/arquivos principais envolvidos:** Vite, Capacitor, Gradle/Android SDK, chave local de upload, `google-services.json` ignorado pelo Git e verificado de modo fail-closed, `jarsigner`, SHA-256, Play Console/faixa interna, Play App Signing, App Check/Play Integrity, Galaxy físico e os registros `documentation/estado-atual/RESUMO-STATUS.md` e `documentation/historico/2026-08-31-ui-campos-customizados.md`.

**O que se planeja fazer:** gerar um AAB assinado a partir da main atual, publicá-lo na faixa interna, confirmar instalação por `com.android.vending` e validar no Galaxy preview visível, controles alcançáveis e encerramento correto em claro/escuro. A prova atual também deve respeitar o gate transversal de bootstrap autenticado e, no mesmo artefato, validar a CAM-RED-4 sem transformar uma falha anterior em sucesso por inferência.

**O que foi feito:** o PR draft #200 preparou, em 14/09/2026, o AAB `versionCode 14`, `versionName 0.11.0-beta`, pacote `com.hermegas.trofia`, com plugins de App Check e Camera Preview, assinatura de upload verificada e SHA-256 `022C8FEEEFCB8DA10151ED4FD774F85C54E82AB56115C40F80EA4834768E8F38`. O build comprovou o fail-closed sem `google-services.json` e o gate autenticado ficou verde, mas o artefato não recebeu a prova física final da câmera pela Play; portanto a fatia nunca foi concluída. Como a base evoluiu e o AAB versionCode 14 deixou de ser publicável/representativo, o PR #200 foi fechado sem merge como obsoleto depois que seus fatos úteis foram reconciliados neste histórico.

Em 20/09/2026, a prova substituta avançou no PR #227. A branch incorporou explicitamente a `origin/main` `2cd5338`, que contém D1/D2, e o HEAD `a7d2920a46af70d8eefe1d4ad5b327018ac344e0` passou no check leve `35532248281` (24 s) e no CI autenticado pesado `35532248273` (34m46s), incluindo toda a matriz Playwright autenticada com `SMOKE_OUTCOME: success`, sem recorrência de `profile-incomplete-existing-account` ou `firestore-profile-auth-unavailable`. Foi então produzido um único AAB com pacote `com.hermegas.trofia`, `versionName 0.11.0-beta`, `versionCode 23`, plugins Camera Preview 8.0.1 e App Check 8.4.0, `google-services.json` real validado de forma fail-closed e assinatura de upload confirmada pelo Gradle e por `jarsigner`. O verificador release confirmou novamente a segurança do bundle e calculou SHA-256 `A1DBD0A362AEB75FD3994A5208793F3AF0FDE71B81B261EDD098204834AAC835`; a cópia estável foi preservada fora do Git em `.artifacts/releases/trofia-0.11.0-beta-v23-cam-red-4.aab`, e o `versionCode` rastreado voltou a `2` após o build. Essa primeira prova Play revelou o D19 no fechamento global, que foi corrigido no mesmo PR sem reduzir o critério de aceitação.

O AAB substituto `versionCode 24`, commit funcional `19b8c16`, manteve `versionName 0.11.0-beta`, Firebase/App Check verificados de modo fail-closed, assinatura release válida e SHA-256 `1006C3A0EA158505AE1C9A8A05884F4E2EDB0A0371BEA7D920FD7020B348292F`. Instalado pela faixa interna e confirmado com `installerPackageName=com.android.vending`, ele concluiu bootstrap, preview, flash, captura, fotografia congelada, reset, fechamento específico e fechamento global D19 nos temas claro e escuro, sem torch, sessão ou palco órfão. Essa é a evidência real da Play Store exigida para encerrar o incidente; nenhuma validação por APK local foi usada como substituta.

**Alinhamento:** 100%. O plano exigia validar o mesmo caminho de distribuição recebido pelo usuário, e isso foi cumprido com o v24 instalado pela faixa interna. A necessidade de substituir os candidatos v14/v23 e corrigir o D19 ampliou a duração, mas não mudou nem reduziu o escopo; o impacto final foi positivo porque transformou uma prova inicialmente incompleta em evidência física do artefato real.

**PRs/commits relacionados:** [PR #200, fechado como obsoleto](https://github.com/magnoClovis/nutrition-tracker/pull/200), commits `d8a508a`, `173d5ee`, `f4f8f0a` e `2bee843`, gate autenticado `34757379713`, hotfix base PR #196/merge `13bd540`; [PR #227](https://github.com/magnoClovis/nutrition-tracker/pull/227), commit funcional `19b8c16`, merge `95a08bd`, AAB Play v24 e CI funcional final `35543490132`. — **Chat-Origin:** Trofia-UIUX.

## Encerramento determinístico do servidor de smoke legado no Windows

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** 15/09/2026.

**Data de conclusão:** 15/09/2026.

**Tempo decorrido:** 6h06m33s, do primeiro commit (`3165e91`, 15/09/2026 00:36:29 UTC) ao merge (`a16ba79`, 15/09/2026 06:43:02 UTC).

**Minutos de CI:** 65m59s no total (leve: 0m28s; pesado: 65m31s), somando as duas tentativas do run autenticado `34913949788`.

**Propósito:** remover um bloqueio de infraestrutura descoberto durante o gate exclusivamente documental do CAM-RED-1. Todos os casos do smoke legado terminavam, mas o comando não devolvia controle ao `npm test`, impedindo o Vite e o cutover de começar e tornando impossível declarar o gate completo. A correção deve permanecer separada do runtime da câmera e não pode reduzir cobertura, tolerâncias ou tempos funcionais da matriz.

**Recursos:** Node.js HTTP server, Playwright `webServer`, cmd.exe/PowerShell no Windows, inspeção de portas TCP e árvore de processos.

**Arquivos:** `tests/smoke/serve-static.js`, `tests/smoke/server-global-teardown.js`, `tests/unit/smoke-server-shutdown.test.js`, `playwright.config.js`, `documentation/estado-atual/RESUMO-STATUS.md` e `documentation/historico/2026-08-31-ui-campos-customizados.md`.

**O que se planeja fazer:** reproduzir primeiro na `origin/main` limpa; registrar a quantidade e o resultado dos testes, a porta e os processos remanescentes; isolar a relação com o watchdog sem editar requisitos; aplicar somente uma correção determinística de shutdown; repetir a execução integral; abrir PR técnico draft próprio com `Chat-Origin: Trofia-UIUX`; e somente depois retomar CAM-RED-2.

**O que foi feito:** a baseline `31bc44d` executou os 107 casos do smoke legado até o último teste, liberou a porta 8765 e fechou os navegadores, mas manteve vivos `npm`, Playwright, o wrapper `cmd.exe` e o processo Node iniciado por `serve-static.js`. A execução isolada do servidor repetiu o sintoma: `Ctrl+C` fechou imediatamente a porta 8767 sem encerrar o Node. Ao reduzir apenas por variável de ambiente o watchdog ocioso de 30 minutos para 10 segundos, um roteiro focado concluiu exatamente após esse intervalo, provando que o processo só estava saindo pelo watchdog. O aumento do watchdog para 30 minutos no PR #171 tornou visível uma limitação anterior: no Windows, o Playwright encerra o wrapper `cmd.exe`, mas o descendente Node pode sobreviver e manter aberto o pipe do reporter. A correção adicionou ao servidor estático um endpoint estritamente local `POST /__smoke_shutdown__`, acionado por um `globalTeardown` comum ao legado e ao Vite; o teardown tolera servidor já encerrado e não mascara o resultado funcional do teste. Um teste unitário inicia o servidor real em porta dinâmica, solicita o shutdown, exige HTTP 204 e comprova saída limpa com código zero. O gate local passou em 1.363/1.363 unitários, smoke legado com 44 casos executados e 63 skips autenticados esperados, smoke Vite com a mesma cobertura e matriz cutover 60/60; os três comandos devolveram controle normalmente, sem aguardar o watchdog e sem alteração de requisitos ou código do app. No CI autenticado `34913949788`, a primeira tentativa comprovou que o shutdown já funcionava, mas terminou em 106/107 porque o caso Vite mobile `profile-incomplete-existing-account` recebeu inesperadamente a tela de perfil obrigatório. O caso não se repetiu na segunda tentativa: o job pesado passou em 29m33s com 1.363/1.363 unitários, 36/36 testes do Worker, 74/74 de Functions, legado com 99 casos e os oito skips estruturais esperados e Vite com 107/107 sem skip. Nenhum código de autenticação ou perfil foi alterado. A ocorrência permanece classificada como intermitente e passa a ser monitorada explicitamente em todos os gates CAM-RED; se reaparecer localmente ou no CI, a sequência deve parar para apresentação do padrão antes de prosseguir.

**Alinhamento:** 100%. A entrega correspondeu ao diagnóstico e à correção técnica isolada aprovados, sem alterar requisitos, tolerâncias ou runtime do app. A ocorrência única de `profile-incomplete-existing-account` foi externa ao escopo, não foi mascarada e não motivou mudança indevida; seu impacto foi neutro para esta correção, mas criou um critério de parada explícito para os gates CAM-RED seguintes.

**PRs/commits relacionados:** [PR #201](https://github.com/magnoClovis/nutrition-tracker/pull/201), commit [`3165e91`](https://github.com/magnoClovis/nutrition-tracker/commit/3165e91e53b643634d7fe928a6b52b3b3943f3f4), merge [`a16ba79`](https://github.com/magnoClovis/nutrition-tracker/commit/a16ba7970baf6cd151ddbe6797cc9e99644cd53d) e [CI autenticado `34913949788`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34913949788), cuja segunda tentativa concluiu totalmente verde.

## CAM-RED-1 — protótipo externo do redesenho centralizado da câmera

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** não determinado.

**Data de conclusão:** 15/09/2026.

**Tempo decorrido:** não aplicável ao protótipo externo; seu registro documental no PR #202 levou 23m27s, do primeiro commit (`7a3addd`, 15/09/2026 06:49:54 UTC) ao merge (`daa2140`, 15/09/2026 07:13:21 UTC).

**Minutos de CI:** 0m26s no total para o registro documental do PR #202 (leve: 0m26s; pesado: 0m00s); a aprovação visual não modificou o runtime, não gerou artefato Android e não exigiu CI pesado.

**Propósito:** escolher, antes de alterar novamente a integração híbrida WebView/Android, uma direção visual completa para o reconhecimento de refeição por câmera. O protótipo precisava separar o acionamento da câmera do card de registro atual, preservar a linguagem One UI 8/Glass UI, mostrar uma progressão contínua entre enquadramento, captura, análise e resultado e permitir comparar a mesma composição nos temas claro e escuro. A validação antecipada também evita que decisões de aparência sejam tomadas durante as fatias técnicas que precisam preservar as garantias de ciclo de vida, permissão e acessibilidade já entregues em CAM-C3, CAM-C4a e CAM-C4b.

**Recursos:**

- Protótipo externo criado no Claude Design, composto por HTML, CSS e JavaScript estáticos e por exports visuais dos estados aprovados.
- Referências de linguagem One UI 8/Glass UI, temas claro e escuro e textos demonstrativos em português e inglês.
- Estado real do Trofia usado como referência conceitual: fluxo C24 de reconhecimento por foto, editor de estimativa nutricional, busca de alimentos salvos, ChoiceField e NumericField.
- Nenhuma API nativa, chamada ao Worker/Gemini, captura real, permissão Android, persistência ou código de produção foi executado pelo protótipo.

**Arquivos:** nenhum arquivo de runtime ou teste do repositório foi criado ou alterado por CAM-RED-1. Os materiais externos revisados foram `CameraScreen.dc.html`, `FlowScreen.dc.html`, `ResultCard.dc.html`, `SearchScreen.dc.html`, `Trofia - Flow demo.dc.html` e os exports `00-current-state.png`, `01-camera-idle.png`, `02-camera-flash.png`, `03-camera-capturing.png`, `04-A-analyzing.png`, `05-A-result.png`, `10-search-list.png`, `11-search-portion.png` e `12-search-keypad.png`, todos fornecidos como referência visual e não incorporados ao repositório.

**O que se planeja fazer:** validar visualmente uma câmera em retângulo centralizado, sobre backdrop escurecido/borrado, com flash, X dedicado à câmera, X separado para todo o reconhecimento e expansão/contração sem cortes abruptos; transformar a foto capturada em fundo da análise de tela cheia, com overlay escuro translúcido, progresso e cancelamento; apresentar o resultado em sheet cobrindo aproximadamente 68% da tela, mantendo a foto visível, com porção, macros, nutrientes secundários, ingredientes editáveis, refeição-alvo e ação final; e explorar o mesmo componente de resultado na busca manual sem implementar silenciosamente essa ampliação de escopo.

**O que foi feito:**

- A Proposta A, denominada “Continuidade total”, foi escolhida e aprovada visualmente antes da fatia técnica seguinte. A distinção aprovada em relação à Proposta C é a ausência de um corte de tela perceptível entre captura e análise.
- Nos estados de câmera parada e flash ativo, o preview ocupa um retângulo centralizado; o restante do app permanece reconhecível sob escurecimento/desfoque; há controles separados para fechar apenas a câmera e para encerrar todo o reconhecimento; o estado do flash muda de forma legível nos dois temas.
- Na captura, o retângulo contrai levemente e o texto muda para “Segure firme”/“Hold still”, mantendo continuidade espacial em vez de inserir uma tela intermediária abrupta.
- Na análise, a fotografia capturada passa a ocupar toda a área disponível e recebe um overlay escuro translúcido — sem aplicar blur à própria foto —, textos de etapa, indicador de três pontos e Cancelar fixo na região inferior.
- No resultado, um bottom sheet abre encaixado em aproximadamente 68% da altura útil e conserva a foto visível acima. Uma clarificação posterior aprovada tornou obrigatórios dois pontos de encaixe: o inicial de aproximadamente 68% e o expandido até a altura total útil, respeitando safe areas. O usuário poderá expandir e recolher por arraste, com alternativa acessível por controle explícito/teclado/leitor de tela; o gesto será coordenado com a rolagem interna para não deslocar o sheet acidentalmente durante a leitura de listas extensas. O desenho reúne miniatura, nome com quebra de linha, origem/confiança, ajuste de porção, quatro macros, nutrientes secundários expansíveis, ingredientes adicionáveis/removíveis, escolha da refeição e CTA de registro. A edição de quantidade deverá reutilizar o cálculo proporcional já existente, atualizando imediatamente kcal, macros e demais nutrientes sem perder a distinção entre valor zero e dado ausente.
- A busca manual demonstra resultados com nome, porção de referência e calorias antes da abertura e reaplica a mesma estrutura visual do sheet ao alimento escolhido, inclusive o NumericField aprovado para digitação de quantidade. A unificação foi reconhecida como ampliação de escopo e deverá ser implementada em fatia própria, não escondida na câmera.
- O protótipo cobriu apenas o caminho feliz. Ficou registrado que permissão negada, recuperação por Configurações/galeria, TalkBack, foco, fonte 200%, contraste, alvos de 48 px, PT/EN/ES, movimento reduzido, baixa confiança, nutrientes incompletos, listas longas, nomes extensos e ausência de ingredientes continuam requisitos obrigatórios das fatias de runtime.
- A aprovação visual não comprova a continuidade do preview nativo com `toBack:true`, o momento seguro de encerrar a sessão Android, o suporte real do flash ou a classificação de falhas de rede/Worker. Esses pontos permanecem deliberadamente para a prova técnica e para fatias funcionais subsequentes.

**Alinhamento:** 100%. O objetivo desta fatia era decidir a direção visual antes de código real, e a Proposta A foi revisada e aprovada com os estados necessários para orientar a implementação. O ganho adicional do card compartilhado não foi absorvido silenciosamente pelo escopo existente: foi explicitamente separado para novo fatiamento. O impacto final foi positivo, pois amplia a referência de UX sem enfraquecer as validações técnicas ainda obrigatórias.

**PRs/commits relacionados:** não há PR ou commit de runtime do protótipo externo. A aprovação e o roadmap foram versionados no [PR #202](https://github.com/magnoClovis/nutrition-tracker/pull/202), commit [`7a3addd`](https://github.com/magnoClovis/nutrition-tracker/commit/7a3adddc050b21f6451c91c72bc0ee1033dbd957), merge [`daa2140`](https://github.com/magnoClovis/nutrition-tracker/commit/daa2140a81ad55bf55c1c630f02815bde203c8a9) e [preflight documental `34938793687`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34938793687). As implementações futuras deverão apontar seus próprios PRs, commits, gates e provas físicas.

## CAM-RED-2 — prova técnica da continuidade entre câmera nativa e fotografia congelada

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** 15/09/2026.

**Data de conclusão:** 15/09/2026.

**Tempo decorrido:** 8h57m18s, do primeiro commit da fatia (`50f9d8d`, 15/09/2026 08:29:53 UTC) ao merge (`caeb515`, 15/09/2026 17:27:11 UTC).

**Minutos de CI:** 67m01s no total (leve: 0m54s — runs `34985381035` em 0m29s e `34996010051` em 0m25s; pesado: 66m07s — runs autenticados `34985380991` em 36m22s e `34996010049` em 29m45s). Os gates remotos passaram integralmente; no gate funcional, o Playwright legado fechou com 103 casos aprovados e 8 skips já esperados/documentados, o Vite com 111 casos aprovados e nenhum skip, e `profile-incomplete-existing-account` não reapareceu.

**Propósito:** eliminar o principal risco técnico da Proposta A antes de construir o novo palco visual: comprovar no Android real que a captura pode substituir o preview nativo por uma fotografia congelada já efetivamente pintada pela WebView e somente então encerrar a sessão da câmera, sem quadro preto, relâmpago visual ou câmera ligada durante a chamada de IA. A mesma prova precisa preservar as garantias de permissão, timeout, cancelamento tardio, background, botão Voltar, orientação bloqueada e descarte de dados temporários já validadas em CAM-C4a/C4b.

**Recursos:** React/WebView, Capacitor Android, `@capacitor-community/camera-preview` 8.0.1 com `toBack:true`, `requestAnimationFrame`, ciclo de vida do app, build Android `release`, ADB/logcat e Galaxy físico.

**Arquivos:** `image-meal-flow.js`, `image-meal-screen.js`, `src/composite/embedded-camera-preview.js`, `nutrition-tracker-controller.js`, `scripts/patch-camera-preview-android.js`, `package.json`, `tests/unit/camera-preview-native-patch.test.js`, testes unitários de fluxo/preview/tela, `documentation/estado-atual/RESUMO-STATUS.md` e este histórico. Nenhum arquivo de `worker/`, `functions/`, Firestore ou autenticação integra o escopo.

**O que se planeja fazer:** acrescentar um estado técnico intermediário de fotografia congelada; pré-processar a captura mantendo a sessão nativa ativa; renderizar a fotografia opaca sobre a área do preview; confirmar a primeira pintura por evento de carga seguido de frames reais da WebView; chamar `stop()` somente após essa confirmação; manter cancelamento, interrupção e descarte seguros durante toda a janela; consultar sem ativar o flash os modos declarados pelo plugin para a câmera traseira; cobrir ordem de eventos, respostas tardias, falhas e limpeza por testes; e repetir fisicamente no Galaxy em build `release`, sem harness ou emulador. A fatia não implementará o palco centralizado, backdrop, controles visuais ou botão funcional de flash de CAM-RED-3/4.

**O que foi feito:** em andamento; branch isolada `codex/cam-red-2-android-proof` criada diretamente do merge `daa2140` da `origin/main`. O fluxo ganhou a fase intermediária `camera-frozen`: `capture()` retorna a imagem sem chamar `stop()`, o pré-processamento cria a URL local, a tela cobre a superfície nativa com a fotografia opaca e o `onLoad` aguarda dois `requestAnimationFrame` antes de confirmar a primeira pintura e encerrar o plugin. Um timeout de 2,5 segundos fecha a câmera e falha de modo recuperável se a imagem nunca pintar; cancelamento, ida ao background, descarte e respostas tardias invalidam a operação, fecham a sessão e liberam somente os blobs correspondentes. A prova também consulta `getSupportedFlashModes()` apenas depois do preview ativo, normaliza os valores conhecidos sem ligar o flash e registra o resultado para coleta física.

Os testes focados passaram em 76/76 casos unitários e em 8/8 células visuais por runtime (claro/escuro, desktop/mobile). O gate local completo passou com preflight limpo, 1372/1372 testes unitários, 48/48 smokes públicos no legado, 48/48 no Vite e matriz cutover 60/60; os 63 skips em cada smoke foram exclusivamente os autenticados esperados sem credenciais locais. O caso monitorado `profile-incomplete-existing-account` não executa localmente e permanece obrigatório no CI autenticado.

Um APK `release` assinado foi compilado somente para preparar a prova e confirmou pacote `com.hermegas.trofia`, versionName `0.11.0-beta`, inclusão dos sete plugins e presença dos marcadores da nova fase no bundle. Antes de instalar, a assinatura desse candidato foi comparada com a do app versionCode 14 instalado pela Play no Galaxy SM-S938B e não coincidiu: o release local usa a chave de upload, enquanto a instalação pública usa a chave de app-signing da Play. Nenhum pacote foi instalado, rebaixado ou removido e nenhum dado do aparelho foi tocado. Como a fatia proíbe harness/debug e a desinstalação do app oficial seria destrutiva, a prova visual e a leitura dos modos retornados pelo plugin foram corretamente adiadas para um AAB rastreável distribuído pela faixa interna. A inspeção somente leitura das características Camera2 confirmou flash físico disponível na câmera traseira, mas não foi tratada como substituta da consulta real do plugin.

O AAB seguinte foi distribuído pela faixa interna e instalado pela própria Play como versionCode 15. A prova física confirmou que o preview traseiro real permaneceu limitado ao card, a fotografia congelada foi efetivamente pintada sobre a superfície nativa sem quadro preto antes de `stop()`, e o serviço da câmera deixou de listar o app depois da transição. A consulta do plugin devolveu exatamente `off`, `auto`, `on` e `torch`. Permissão negada apresentou a recuperação PT com Configurações/galeria sem manter cliente ativo; Voltar em estado ativo liberou a câmera; a orientação ficou bloqueada somente durante a sessão e retornou a `SCREEN_ORIENTATION_UNSPECIFIED` depois dela.

A mesma validação revelou dois defeitos nativos reproduzíveis que impedem o fechamento da fatia. Ao enviar o app ao background, o listener JavaScript solicitava `stop()` depois de `Activity.onSaveInstanceState`; o plugin removia o fragmento com `FragmentTransaction.commit()` e encerrava o processo com `IllegalStateException: Can not perform this action after onSaveInstanceState` em `CameraPreview.java:135`. Ao tocar em Capturar e enviar Voltar 50 ms depois, `CameraActivity` liberava a câmera enquanto a thread de captura ainda alcançava `Camera.takePicture()`, produzindo `RuntimeException: takePicture failed` em `CameraActivity.java:843`. Os logs, screenshots e vídeo ficaram preservados como evidência local fora do Git; nenhum teste foi forçado e CAM-RED-3 permaneceu bloqueada.

Após aprovação explícita, foi preparada uma correção corretiva dentro da própria CAM-RED-2. Um patch versionado e fail-closed para `@capacitor-community/camera-preview` 8.0.1 troca apenas o commit de teardown por `commitAllowingStateLoss()`, adequado ao fragmento transitório sem estado restaurável, e serializa acesso/liberação da câmera com tratamento explícito de captura interrompida. O adaptador aguarda a promessa de captura já iniciada antes de chamar o `stop()` nativo no caminho normal. `npm ci` aplica automaticamente o patch por `postinstall`, recusa versões ou trechos upstream não revisados e foi validado por instalação limpa. Antes da repetição física, 55/55 testes focados passaram, o plugin e o APK debug recompilaram com JDK 21/SDK Android e o gate local passou em 1.375/1.375 unitários, smoke legado e Vite com 48 casos públicos e 63 skips autenticados esperados por runtime, além de cutover 60/60.

O candidato corrigido foi recompilado como AAB assinado, distribuído pela faixa interna e atualizado no Galaxy pela própria Play como versionCode 16; a instalação foi confirmada por `installerPackageName=com.android.vending`, portanto a prova não usou APK local, harness nem emulador. O cenário de corrida entre captura e Voltar foi repetido diretamente três vezes, com atrasos de 0 ms, 50 ms e 100 ms depois do comando de captura. Em todas as repetições o mesmo PID do app permaneceu vivo, a captura foi encerrada de forma controlada e não houve `FATAL EXCEPTION`, `takePicture failed` ou encerramento do processo. O cenário de teardown depois de `onSaveInstanceState` também foi repetido três vezes, enviando o app para o background enquanto a câmera estava ativa ou em encerramento; o PID permaneceu vivo e não reapareceu `Can not perform this action after onSaveInstanceState`.

A regressão funcional foi verificada no mesmo artefato: uma captura normal pintou a fotografia congelada antes de desconectar o cliente de câmera, sem quadro preto; Cancelar liberou a câmera; revogar temporariamente a permissão exibiu o estado localizado com “Abrir configurações” e a permissão foi restaurada; o bloqueio de orientação foi mantido durante a sessão e restaurado ao final. Os modos `off`, `auto`, `on` e `torch` já haviam sido retornados pelo próprio plugin na prova física da versão 15 e permaneceram protegidos pela cobertura automatizada; a correção nativa da versão 16 não alterou a API nem o caminho de flash. O log contínuo final registrou zero ocorrências de `FATAL EXCEPTION`, encerramento do processo do Trofia, `takePicture failed` e erro de transação após `onSaveInstanceState`.

O gate remoto do PR #203 passou integralmente, inclusive a repetição disparada pelo fechamento documental. O Playwright legado aprovou 103 casos com apenas 8 skips já esperados/documentados; o Vite aprovou 111 casos sem skip; o caso monitorado `profile-incomplete-existing-account` não reapareceu. Ao terminar a prova, os arquivos temporários do aparelho foram removidos, a permissão ficou restaurada, rotação e permanência de tela voltaram ao estado inicial, Não Perturbar foi desativado, a sincronização permaneceu ativa, o timeout foi restabelecido para 30 segundos por último e todos os processos/encaminhamentos ADB foram encerrados. O PR foi aprovado e mesclado; CAM-RED-3 não foi iniciada antes desse fechamento.

**Alinhamento:** 100%. A entrega correspondeu à prova aprovada: estabeleceu o handoff contínuo do preview para a fotografia congelada antes de `stop()`, mediu os modos reais de flash e preservou o ciclo de vida no Galaxy. Os dois crashes encontrados durante a validação ampliaram o trabalho técnico, mas eram defeitos diretamente pertencentes à robustez exigida pela própria fatia; corrigi-los antes do redesenho teve impacto positivo, porque impediu que CAM-RED-3 fosse construída sobre uma base nativa instável.

**PRs/commits relacionados:** [PR #203](https://github.com/magnoClovis/nutrition-tracker/pull/203), commits [`50f9d8d`](https://github.com/magnoClovis/nutrition-tracker/commit/50f9d8d) (prova de handoff), [`d31132c`](https://github.com/magnoClovis/nutrition-tracker/commit/d31132c) (correção segura de lifecycle/captura), [`b5169fd`](https://github.com/magnoClovis/nutrition-tracker/commit/b5169fd) (evidência física) e merge [`caeb515`](https://github.com/magnoClovis/nutrition-tracker/commit/caeb5150536fa835e6378d93cab6ec1c428f25e2); CI leve [`34985381035`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34985381035) e [`34996010051`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34996010051); CI pesado autenticado [`34985380991`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34985380991) e [`34996010049`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/34996010049).

## CAM-RED-3 — palco centralizado da câmera

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** 15/09/2026.

**Data de conclusão:** 16/09/2026.

**Tempo decorrido:** 22 h 40 min 53 s, do primeiro commit da fatia (`da9922d`, 15/09/2026 às 19:38:26 UTC) ao merge (`449ab9a`, 16/09/2026 às 18:19:19 UTC).

**Minutos de CI:** 176 min 06 s no total — leve: 2 min 49 s em cinco execuções de `Documentation preflight`; pesado: 173 min 17 s em cinco execuções de `CI`. O total inclui os gates dos commits inicial, corretivo, documental, diagnóstico e final, inclusive o run pesado vermelho `35100318258`, sem descartar consumo intermediário.

**Propósito:** tornar visível no aparelho a primeira parte do redesenho Proposta A, substituindo o preview embutido no card por um palco de captura centralizado e modal, sem alterar a base nativa comprovada pela CAM-RED-2 nem antecipar flash, análise em tela cheia ou resultado compartilhado.

**Recursos:** React, CSS Glass UI/One UI 8, Camera Preview nativo com `toBack:true`, `camera-frozen`, `prefers-reduced-motion`, Playwright legado/Vite e Galaxy físico.

**Arquivos:** `image-meal-screen.js`, `nutrition-tracker-controller.js`, `one-ui.css`, testes unitários e visuais da câmera, `documentation/estado-atual/RESUMO-STATUS.md` e este histórico.

**O que se planeja fazer:** renderizar um retângulo de câmera centralizado; escurecer e desfocar somente o app ao redor sem aplicar blur à superfície nativa; bloquear scroll; manter dois fechamentos semanticamente distintos — câmera e reconhecimento —; animar expansão na abertura e contração no fechamento/captura; preservar redução de movimento, temas claro/escuro e textos/nomes acessíveis em PT/EN/ES; executar gates completos e apresentar prints ou vídeo do comportamento real no Galaxy antes de qualquer CAM-RED-4.

**O que foi feito:** o PR draft #207 introduziu um overlay fixo de captura com quatro painéis periféricos independentes, de modo que o escurecimento e o `backdrop-filter` de 18 px atinjam somente o app ao redor e nunca a superfície nativa `toBack:true`. O palco usa retângulo centralizado e responsivo, X dedicado da câmera à direita, X do reconhecimento à esquerda, indicador localizado, moldura de foco e obturador próprio. A abertura reaproveita a expansão aprovada; captura e fechamento contraem o retângulo; `prefers-reduced-motion` remove essas animações. O controlador mede a nova superfície, mantém o bloqueio de scroll e direciona o foco inicial ao fechamento específico da câmera sem mudar o contrato `camera-frozen` da CAM-RED-2.

O gate anterior à primeira prova física passou integralmente: preflight sem avisos, 1.379/1.379 testes unitários, smoke público legado e Vite com 48 aprovações e 63 skips autenticados esperados por runtime, cutover 60/60 e matriz visual focada com 8/8 células executáveis por runtime (claro/escuro, desktop/mobile; um único skip de setup autenticado esperado). O CI autenticado do commit `da9922d` também ficou verde: run leve `35014899826`; run pesado `35014899866` com 103 casos legado aprovados e 8 skips documentados, 111 casos Vite sem skip e nenhuma recorrência de `profile-incomplete-existing-account`.

A primeira prova no Galaxy SM-S938B usou a versão 17 instalada pela faixa interna da Play, confirmou os dois fechamentos separados, o palco centralizado, backdrop, controles e bloqueio de scroll, mas encontrou uma lacuna real: apesar da cadeia de backgrounds estar transparente, os elementos normais do WebView continuavam sendo pintados dentro do recorte destinado ao preview nativo. A câmera não podia ser aprovada porque o centro mostrava a composição antiga do app. A causa não era o plugin nem a geometria, e sim a diferença entre tornar fundos transparentes e impedir a pintura dos descendentes subjacentes.

A correção mínima preserva toda a árvore e suas dimensões para que a medição nativa permaneça estável, aplica `visibility:hidden` somente à árvore inativa enquanto a câmera possui o viewport e torna novamente visíveis o overlay e seus descendentes. A fixture visual passou a reproduzir conteúdo real atrás do palco e comprova por `getComputedStyle` que esse conteúdo fica oculto enquanto overlay, X e obturador permanecem visíveis. Depois da correção, as matrizes focadas legado/Vite passaram em 8/8 células executáveis cada. O gate local completo confirmou 1.379/1.379 unitários, 48 testes públicos aprovados e 63 skips autenticados esperados tanto no legado quanto no Vite, e cutover 60/60. O build Vite precisou ser repetido fora da restrição de leitura do sandbox do Windows/esbuild, sem alterar código, teste ou requisito. `android/keystore.properties` foi afastado temporariamente apenas durante os unitários que auditam a ausência de material local de assinatura e restaurado imediatamente depois.

Foi gerado um APK `release` local versionCode 18 para a repetição iterativa, SHA-256 `6B14F780F1E3301B10CE72BF77E6357CE368D96FFE07F7E341716D9F6E84F939`, assinado pela chave de upload. A assinatura do app distribuído pela Play foi verificada separadamente e é diferente, como esperado pelo Play App Signing; por isso a build local não pode atualizar a instalação Play por cima. A hipótese de usar esse APK para a iteração visual foi testada sem expor credenciais: o login leu `tests/test-user.local.json`, ignorado pelo Git, mas o perfil falhou fechado com `app-check-token-unavailable` antes de o fluxo da câmera ficar acessível. A causa é a integração correta entre App Check e Play Integrity: a chave de upload do APK local não corresponde ao certificado final com que a Play assina o app distribuído. Nenhuma configuração de segurança foi enfraquecida, nenhum token debug foi introduzido e a build local foi removida do Galaxy após a coleta da evidência. A repetição física do layout corrigido precisa, portanto, usar o AAB versionCode 18 pela faixa interna da Play.

O gate do commit corretivo `bb35e09` também ficou totalmente verde. Localmente: 1.379/1.379 unitários; smoke legado com 48 casos públicos aprovados e 63 skips autenticados esperados; smoke Vite com os mesmos 48/63; cutover 60/60. No GitHub, o run leve `35094659750` passou em 22 segundos e o pesado autenticado `35094659731` passou em 36 minutos e 5 segundos, com 103 casos legado aprovados e 8 skips documentados e 111 casos Vite aprovados sem skip. O caso monitorado `profile-incomplete-existing-account` não reapareceu.

A repetição física final usou a versão 18 efetivamente instalada pela faixa interna da Play, preservando Play App Signing e App Check reais. No Galaxy SM-S938B, em tema escuro e PT, o preview nativo apareceu corretamente no retângulo centralizado, sem vazamento da composição antiga; backdrop, indicador, obturador e os dois fechamentos tinham alvos distintos e alcançáveis. O X interno encerrou somente a câmera e retornou ao reconhecimento, mantendo o modal principal aberto, o que comprovou essa parte do contrato. Screenshot e vídeo reais, além da árvore de acessibilidade, foram guardados fora do Git em `.artifacts/cam-red-3-galaxy/`.

A captura, porém, revelou um novo bloqueio real. Depois do toque no obturador, a imagem ficou congelada no palco, mas o handoff não avançou para a próxima interface nem liberou a câmera, mesmo após vários minutos. A árvore de acessibilidade continuou expondo os controles da câmera e `dumpsys media.camera` confirmou `com.hermegas.trofia` como cliente ativo da câmera traseira; o histórico do serviço registrou o `CONNECT` da segunda abertura às 15:33:51 sem `DISCONNECT` correspondente até o encerramento forçado do app. Não houve crash Android nem erro JavaScript conclusivo no log coletado. A evidência delimita o defeito ao caminho assíncrono entre captura, fotografia congelada e encerramento da sessão nativa, mas ainda não permite afirmar se a promessa de captura não conclui ou se o `stop()` fica bloqueado; qualquer correção exige instrumentação e autorização próprias. Nenhum requisito foi relaxado, CAM-RED-3 permanece em andamento, o PR #207 continua draft e CAM-RED-4 não foi iniciada.

Com autorização específica, foi acrescentada instrumentação diagnóstica sem alterar temporização, estados ou tratamento de erro. O fluxo agora registra somente identificadores constantes — nunca imagem, credencial ou dado do usuário — nas fronteiras `capture()` iniciada/concluída, pré-processamento concluído, emissão do estado congelado, carregamento e dois frames da fotografia, confirmação de pintura, início/conclusão/falha de `stop()` e emissão do estado de foto. Testes unitários verificam a ordem exata desses marcos e protegem a instrumentação contra interferência na máquina de estados. O gate local da alteração passou com 1.379/1.379 unitários, 48 casos públicos legado e 48 Vite com 63 skips autenticados esperados em cada ambiente, além do cutover visual completo 60/60. A próxima reprodução deve usar build interna assinada pela Play para localizar precisamente a fronteira que não conclui.

O commit diagnóstico `9ed3d95` foi validado pelo CI autenticado `35110531673`, concluído em 34m18s: 1.379 unitários sem skip, Worker 5/5, Functions sem skip, legado 103 aprovados com os 8 skips documentados e Vite 111/111 sem skip; `profile-incomplete-existing-account` não reapareceu. Um AAB assinado `versionCode 19`, `versionName 0.11.0-beta`, foi gerado com `google-services.json`, recursos Firebase, App Check e variáveis equivalentes às do CI, verificado com SHA-256 `80AAB96C864A5446F8FAD56A89912BC20E6F628509E08BE844931B8E0D18DA3F` e instalado pela faixa interna da Play.

Na repetição física da versão 19 no mesmo Galaxy SM-S938B, a falha não foi reproduzida. Foram concluídas seis capturas: quatro ciclos consecutivos, o ciclo específico abrir → fechar pelo X dedicado → reabrir → capturar e uma captura no tema claro. Em todos, a fotografia congelada avançou para a revisão com “Analisar foto”, os controles da câmera desapareceram e o serviço nativo registrou `DISCONNECT`; não houve crash, exceção ou erro de câmera. A validação também reconfirmou palco, recorte, backdrop, scroll bloqueado e fechamentos distintos em tema escuro e claro. Os identificadores `console.info` não apareceram no `logcat` da WebView de release e não havia endpoint DevTools exposto, portanto a instrumentação não conseguiu apontar uma fronteira quando o defeito não ocorreu. O bloqueio da versão 18 deve permanecer registrado como intermitente, sem causa confirmada e não “resolvido”; não há evidência para uma correção comportamental adicional ou para relaxar o timeout.

Ao final, o tema escuro original foi restaurado, o app foi encerrado e o cliente da câmera desconectado. Não Perturbar voltou a desligado, sincronização ficou ativa, rotação, economia de energia e permanência acordada via USB retornaram aos valores iniciais, o timeout foi restabelecido para 30 segundos por último e todos os processos ADB/logcat foram encerrados antes de liberar a desconexão.

Ao encerrar a prova, o app foi forçado a parar e a câmera deixou de ter cliente ativo. O Galaxy voltou ao estado anterior: Não Perturbar desligado, sincronização ativa, permanência acordada via USB desativada, rotação e economia de energia restauradas e timeout de tela em 30 segundos; os arquivos temporários remotos e todos os processos ADB foram encerrados antes de liberar a desconexão. Durante futuras provas que não dependam de notificações do aplicativo, o modo correto é Não Perturbar em `alarms`/somente alarmes, não o modo de prioridade, para impedir interferência visual de outros apps.

O gate final do estado documentado passou no CI pesado `35129175422` em 36 minutos, com 1.379 unitários sem skip, Worker 5/5, Functions sem skip, legado 103 aprovados com os oito skips documentados e Vite 111/111 sem skip; o preflight leve `35129175428` também passou. `profile-incomplete-existing-account` não reapareceu. A evidência visual mais recente consiste nos screenshots, árvores de UI e logs da versão 19, somados ao acompanhamento ao vivo pelo responsável; nenhum vídeo novo foi gravado nessa rodada, e os vídeos preservados pertencem a execuções anteriores.

**Alinhamento:** ~95%. O escopo visual aprovado foi entregue integralmente: palco centralizado, backdrop restrito ao app, scroll bloqueado, fechamentos separados, transições, redução de movimento, temas e localização. O desvio em relação ao plano foi a investigação adicional provocada por um bloqueio pós-captura observado uma vez na versão 18. A versão diagnóstica 19 não reproduziu o problema em 6/6 ciclos e não forneceu evidência suficiente para uma alteração comportamental segura; por isso o incidente foi mantido explicitamente como intermitente, sem causa confirmada e sujeito a monitoramento. O impacto final foi **neutro** para o produto: não houve redução funcional nem visual, mas permanece um risco residual documentado em vez de uma alegação indevida de correção.

**PRs/commits relacionados:** [PR #207](https://github.com/magnoClovis/nutrition-tracker/pull/207), merge [`449ab9a`](https://github.com/magnoClovis/nutrition-tracker/commit/449ab9ae65a256e8423531f8124c935b34f468bd), commit inicial [`da9922d`](https://github.com/magnoClovis/nutrition-tracker/commit/da9922d), correção do recorte [`bb35e09`](https://github.com/magnoClovis/nutrition-tracker/commit/bb35e09), registro do bloqueio local [`9fcacd3`](https://github.com/magnoClovis/nutrition-tracker/commit/9fcacd3), instrumentação diagnóstica [`9ed3d95`](https://github.com/magnoClovis/nutrition-tracker/commit/9ed3d95), documentação física final [`eff716e`](https://github.com/magnoClovis/nutrition-tracker/commit/eff716e), CI inicial leve [`35014899826`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35014899826) e pesado [`35014899866`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35014899866), CI corretivo leve [`35094659750`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35094659750) e pesado autenticado [`35094659731`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35094659731), CI diagnóstico leve [`35110531531`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35110531531) e pesado autenticado [`35110531673`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35110531673), CI final leve [`35129175428`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35129175428) e pesado autenticado [`35129175422`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35129175422).

## Correção técnica do App Check e da paridade visual do cutover

- **Status:** concluído.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 17/09/2026.
- **Tempo decorrido:** 2h15m42s, do primeiro commit `ff8c587` em 17/09/2026 às 13:54:37 UTC ao merge `9f252d6` em 17/09/2026 às 16:10:19 UTC.
- **Minutos de CI:** 70m29s no total — leve: 0m49s (`35230168154`, 0m25s; `35235634192`, 0m24s); pesado: 69m40s (`35230168161`, 32m18s; `35235634115`, 37m22s).
- **Propósito:** corrigir duas limitações do próprio gate visual que impediam a CAM-RED-4 de receber uma avaliação confiável. Os contextos de navegador criados diretamente pela matriz de cutover não herdavam a injeção do token de App Check aplicada pela fixture somente à `page` predefinida, e a paridade entre legado e Vite dependia de igualdade binária de PNG, classificando pequenas diferenças de rasterização como divergência funcional mesmo quando DOM e estilos computados eram idênticos.
- **O que se planeja fazer:** extrair uma instalação reutilizável de App Check por `BrowserContext`, aplicá-la imediatamente após cada `browser.newContext()` e manter o global setup fail-closed; substituir a comparação baseada apenas no hash por decodificação RGBA; aceitar exclusivamente a margem de antialiasing subpixel aprovada; e adicionar testes negativos que façam o gate falhar quando a quantidade de pixels ou o delta cromático excederem essa margem. A correção deve permanecer isolada dos arquivos de runtime da CAM-RED-4 e não pode relaxar requisitos visuais do produto.
- **Recursos/arquivos principais envolvidos:** Playwright; `playwright.cutover.config.js`; `tests/smoke/app-check-fixture.js`; `tests/smoke/cutover-visual-matrix.spec.js`; novo `tests/smoke/png-pixel-comparison.js`; `tests/unit/app-check-ci.test.js`; novo `tests/unit/cutover-pixel-comparison.test.js`; `package.json`; `package-lock.json`; biblioteca `pngjs`; CI autenticado do GitHub Actions.
- **O que foi feito:** a instalação do token foi transformada em `installCiAppCheckForContext(context)` e chamada para cada contexto manual da matriz, preservando a configuração global e deixando de gerar traces quando há token real. O comparador agora decodifica os dois PNGs e mede dimensões, quantidade de pixels diferentes e maior delta por canal. A primeira margem de 1 pixel/delta 1 revelou uma diferença determinística no caso Diário ES/mobile/claro: 18 pixels, delta máximo 5/255, confinados às coordenadas x=19–23 e y=790–833 no antialiasing do canto arredondado da navegação inferior. O DOM, os estilos computados e a aparência eram idênticos, e o padrão se repetiu 3/3. Com aprovação explícita, a tolerância foi fixada em no máximo 20 pixels e delta por canal até 5; testes unitários comprovam que 20/5 passa, enquanto 21 pixels ou delta 6 falham.

  A branch foi atualizada para `f494895`, que contém a correção externa dos falsos incidentes de persistência pelo Chat Principal; nenhum runtime, Firestore, rules, App Check do produto ou dado foi alterado nesta frente. O gate local final passou com preflight limpo, 1.402/1.402 unitários, 103 casos legado aprovados com somente os 8 skips autenticados documentados, 111/111 no Vite e cutover 60/60. `profile-incomplete-existing-account` não reapareceu. Duas expectativas de idioma falharam transitoriamente antes da repetição final — uma tela de Métricas permaneceu em inglês quando o roteiro esperava português e um keypad abriu com rótulo inglês —, mas cada caso passou 3/3 isoladamente e ambos passaram na repetição integral sem alteração de app ou teste; permanecem como ocorrências intermitentes a monitorar, não como problemas corrigidos.

  O primeiro CI do PR #224 confirmou preflight, 1.402 unitários, Worker, Functions e smoke legado com 103 aprovações e somente os 8 skips documentados. O Vite chegou a 110/111: no último caso desktop de `SearchableChoiceField`, depois de `setAppLanguage()` recarregar a página, o app autenticado e os dados do Diário já estavam renderizados, mas `#loading` continuou presente com “Entrando...” durante os 15 segundos da asserção. A captura também mostrava o aviso de versão aguardando “Continuar”. Essa ocorrência corresponde à investigação já existente `INV-RELOAD-SESSAO`, não aos arquivos modificados pelo PR. O mesmo caso Vite desktop foi repetido isoladamente três vezes, usando o mesmo App Check autenticado, e passou 3/3 em 7,4 s por execução; o auth setup também passou em 9,9 s. Nenhuma mudança de app, teste, timeout ou retry foi feita. A ocorrência permanece intermitente, sem causa confirmada, e exige atenção na única repetição do gate canônico.

  A repetição canônica passou sem nova mudança funcional: preflight, 1.402 unitários, Worker e Functions ficaram verdes; o legado concluiu 103 casos com somente os 8 skips exclusivos/documentados; o Vite concluiu 111/111; e a matriz de cutover concluiu 60/60. O caso `SearchableChoiceField` que havia falhado no primeiro CI também passou. O PR foi retirado do draft e mesclado na `main` em `9f252d6`; a worktree técnica foi desregistrada e a pasta remanescente por limite de caminho do Windows foi removida após confirmação de que não havia alteração ou processo ativo.

- **Alinhamento:** 100%. O escopo aprovado foi entregue integralmente: App Check passou a alcançar todos os contextos manuais do cutover, a comparação PNG ganhou tolerância estrita e testada para antialiasing subpixel e diferenças acima do limite continuam falhando. A ocorrência intermitente externa de reload foi preservada e monitorada sem ser mascarada; ela não alterou a solução nem o resultado final.
- **PRs/commits relacionados:** [PR #224](https://github.com/magnoClovis/nutrition-tracker/pull/224), commits [`ff8c587`](https://github.com/magnoClovis/nutrition-tracker/commit/ff8c587) e [`7c4b736`](https://github.com/magnoClovis/nutrition-tracker/commit/7c4b736), merge [`9f252d6`](https://github.com/magnoClovis/nutrition-tracker/commit/9f252d64247553812c6b9e8bc08ed16ca90c5675), primeiro CI leve verde [`35230168154`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35230168154), primeiro CI pesado vermelho pela ocorrência intermitente [`35230168161`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35230168161), rerun leve verde [`35235634192`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35235634192) e rerun pesado autenticado verde [`35235634115`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35235634115).
## CAM-RED-4 — flash visual e funcional

**Status:** concluído — **Chat:** Trofia-UIUX.

**Data de início:** 16/09/2026.

**Data de conclusão:** 21/09/2026.

**Tempo decorrido:** 4d22h07m00s, do primeiro commit da fatia (`0c00746`, 16/09/2026 20:34:11 UTC) ao merge (`95a08bd`, 21/09/2026 18:41:11 UTC).

**Minutos de CI:** 4h17m05s no total — leve: 3m54s em nove jobs de `Documentation preflight`; pesado: 4h13m11s em oito jobs de `CI`. O total inclui todos os jobs efetivamente iniciados no PR #227, inclusive os gates intermediários `35534745097` e `35545599514` e os 8m50s consumidos pelo run supersedido `35639282410` antes do cancelamento; `35639629635` foi cancelado após o merge sem criar job e soma 0s. O PR técnico separado #224 mantém métricas próprias e não é contabilizado nesta fatia.

**Propósito:** transformar o controle de flash já aprovado no protótipo em uma função nativa real, evitando um botão meramente decorativo e preservando a segurança de ciclo de vida comprovada nas CAM-RED-2 e CAM-RED-3.

**O que se planeja fazer:** reutilizar a consulta dos modos reais da câmera traseira; expor `setFlashMode()` no adaptador; apresentar o pill de flash OFF/ON aprovado apenas quando houver suporte; localizar estado, nome e anúncios em PT/EN/ES; serializar mudança de modo com captura e encerramento; e restaurar `off` em captura, cancelamento, Voltar, background, timeout ou desmontagem. A validação deverá provar no Galaxy o efeito luminoso real e a ausência de sessão/torch órfão, sem introduzir zoom, troca de câmera, código de barras ou mudanças na análise/resultado.

**Recursos/arquivos principais envolvidos:** `src/composite/embedded-camera-preview.js`, `src/composite/embedded-camera-preview-runtime.js`, `image-meal-flow.js`, `image-meal-screen.js`, `nutrition-tracker-controller.js`, `one-ui.css`, `i18n.js`, APIs `getSupportedFlashModes()`/`setFlashMode()` do Camera Preview, testes unitários e visuais legado/Vite, CI autenticado e Galaxy físico.

**O que foi feito:** branch isolada `codex/cam-red-4-flash` criada a partir do merge `d99f465` da `origin/main`. A auditoria inicial confirmou que o fluxo já consulta e normaliza modos suportados e que a prova física da CAM-RED-2 obteve `off`, `auto`, `on` e `torch` no Galaxy. A implementação acrescentou `setFlashMode()` ao adaptador nativo, serializou alterações de iluminação com captura e encerramento, priorizou `torch` com fallback para `on`, restaurou `off` antes do teardown e manteve o último estado realmente confirmado quando uma troca falha. O fluxo expõe estado transitório/erro não fatal; o palco apresenta o pill aprovado somente com suporte real, com SVG fino próprio, `aria-pressed`, `aria-busy`, alvo mínimo de 48 px, foco, claro/escuro e rótulos/anúncios PT/EN/ES. O controlador liga esse controle ao mesmo estado da câmera sem tocar em análise, resultado, Worker, Firestore ou autenticação.

Os testes focados do adaptador, integração, fluxo e tela passaram em 91/91 casos. O preflight passou sem avisos e a suíte unitária completa da branch passou em 1.410/1.410, sem skip. Antes de executar o gate integral, a correção técnica separada do cutover foi isolada no PR draft #224: ela injeta App Check nos `BrowserContext` criados manualmente e limita a tolerância de PNG à margem aprovada de 20 pixels com delta máximo 5; o check leve está verde e o pesado ainda estava em andamento no momento deste registro.

Na tentativa seguinte de executar a matriz visual focada autenticada do legado (`embedded-camera-hotfix.visual.spec.js`), o próprio projeto de setup falhou antes de qualquer uma das oito células da câmera. Depois do preenchimento e envio do login, a página permaneceu na tela pública com o botão “Processando...” desabilitado; durante mais de 20 segundos não apareceu navegação principal, modal de perfil obrigatório nem o texto `profile-incomplete-existing-account`. O Playwright encerrou o setup em 21,7 s com uma falha e marcou os oito testes visuais como não executados. A captura e o snapshot semântico foram preservados localmente em `test-results/auth.setup.js-authenticate-disposable-test-account-auth-setup/`, sem serem adicionados ao Git por conterem dados da conta de teste.

Essa ocorrência acionou a regra transversal de parada criada após o run `34913949788`. Ela não comprova que a causa seja a mesma intermitência anterior: desta vez o fluxo não chegou a nenhum estado pós-login conhecido. A branch da CAM-RED-4 e a `origin/main` não apresentam diferença em `tests/smoke/auth.setup.js`, `tests/smoke/app-check-fixture.js`, `tests/smoke/app-check-global-setup.js` ou `tests/smoke/test-helpers.js`, e nenhum código de autenticação foi alterado ou contornado. Não houve segunda tentativa, aumento de timeout, clique forçado ou relaxamento de requisito. A investigação/correção da causa raiz foi encaminhada ao Chat Principal; esta frente permanece responsável por preservar a evidência e repetir o gate após o desbloqueio.

O Chat Principal investigou a ocorrência na `origin/main` `f494895` sob o identificador `INC-AUTH-BOOTSTRAP-20260917` e no PR documental draft #225. Foram executados seis logins autenticados, todos aprovados; três receberam instrumentação sanitizada e concluíram a navegação em aproximadamente 1,49 s, com sign-in, verificação de e-mail e Firestore respondendo HTTP 200, nenhuma requisição pendente e nenhum erro de página. A evidência original continua válida, mas não preservou rede suficiente para distinguir se a espera ocorreu no sign-in ou na verificação de e-mail, ambos anteriores a `afterAuthenticated()`. Não surgiu relação com câmera, flash, CAM-RED-4 ou App Check e, corretamente, nenhuma mudança especulativa de autenticação, timeout ou retry foi feita.

A retomada foi liberada com critério explícito: se o login voltar a permanecer em “Processando...” sem chegar à navegação, perfil obrigatório ou erro recuperável, o gate deve parar novamente, sem repetição automática, timeout ampliado, clique forçado ou aceitação de outra tela. A nova coleta deverá preservar somente marcadores sanitizados de início/fim de sign-in e verificação de e-mail, requests pendentes, console/page/request failures e duração, nunca credenciais, UID, tokens, headers ou corpos sensíveis.

Na retomada local, o recorte autenticado do legado concluiu o login em 2,1 s e aprovou as nove execuções previstas (setup mais oito combinações visuais de desktop/mobile e claro/escuro). A primeira invocação equivalente do Vite não reproduziu a espera em “Processando...”: alcançou a mensagem recuperável `app-check-initialization-failed`. A inspeção confirmou uma preparação local incompleta — o build recebeu o App ID e o token debug, mas não a variável pública do reCAPTCHA Enterprise usada pelo CI. Portanto, essa tentativa não foi classificada como nova ocorrência de `INC-AUTH-BOOTSTRAP-20260917` e não motivou alteração de runtime/teste. Após autorização explícita, o mesmo recorte foi reconstruído com o conjunto completo de variáveis: o login terminou em 14,1 s e as nove execuções Vite passaram em 21,2 s, sem nova espera indefinida.

O primeiro gate local integral confirmou o preflight e 1.412/1.412 unitários, mas o legado terminou com 100 aprovações, os 8 skips estruturais esperados e três divergências de idioma: o `ChoiceField` de objetivo em Métricas exibia `Manutenção` quando o roteiro já esperava `Mantenimiento`; o `NumericField` de quantidade exibia `Indicar cantidad` quando a etapa esperava `Informar quantidade`; e o `TemporalField` de horário exibia `Choose time` quando a etapa esperava `Escolher horário`. Os três snapshots mostraram os componentes corretos já abertos, porém ainda no idioma da etapa anterior. A execução foi interrompida antes do Vite e do cutover pelo próprio contrato do `npm test`; nenhum arquivo do app ou do teste foi alterado em resposta.

Para distinguir regressão de ocorrência transitória, os três casos exatos foram executados no legado desktop com `--repeat-each=3`: as nove repetições funcionais, além do setup autenticado, passaram em 1,8 min. Uma única repetição canônica integral então passou sem modificação adicional: preflight verde, 1.412/1.412 unitários, legado com 103 aprovações e somente os 8 skips documentados, Vite 111/111 sem skip e cutover 60/60. O login não voltou a permanecer em “Processando...”, `profile-incomplete-existing-account` não reapareceu e as três divergências de idioma também não se repetiram. Os artefatos da primeira execução foram preservados fora do Git em `C:\Users\clovi\AppData\Local\Temp\trofia-cam-red-4-full-gate-legacy-20260917`; a ocorrência permanece classificada como intermitente e monitorável, não como defeito corrigido pela CAM-RED-4.

O commit funcional `5bc3313` foi publicado no PR draft #227. O CI autenticado próprio ficou verde nos runs leve `35252508909` (45 s) e pesado `35252508927` (37m27s): 1.412/1.412 unitários sem skip, Worker com 36 testes Node e 5 de runtime, Functions sem skip, legado com 103 aprovações e somente os 8 skips estruturais documentados e Vite 111/111. O `SMOKE_OUTCOME` foi `success`; nem o login preso em “Processando...” nem `profile-incomplete-existing-account` reapareceram no CI.

Para a prova física, foi gerado um AAB assinado e verificado de forma fail-closed com pacote `com.hermegas.trofia`, `versionName 0.11.0-beta`, `versionCode 20`, configuração Firebase completa e SHA-256 `9B4988983718DF1EA132C978F9F51565F7C121F7EBA07D96F43DC87146DCB59D`. O artefato foi distribuído pela faixa interna e o Galaxy confirmou `installerPackageName=com.android.vending`, portanto a execução não usou APK local, harness nem emulador.

Essa prova física foi interrompida antes de abrir a câmera pelo critério transversal já aprovado. O login com a conta descartável concluiu, mas o bootstrap exibiu a tela recuperável espanhola “No se pudo cargar tu perfil”, com detalhe técnico exato `profile-incomplete-existing-account`, em vez da navegação principal. Não houve toque em “Intentar de nuevo”, segunda tentativa, aumento de timeout, clique forçado ou aceitação de outra tela como sucesso. Screenshot, árvore acessível e logcat filtrado/sanitizado foram preservados fora do Git em `C:\Users\clovi\AppData\Local\Temp\trofia-cam-red-4-galaxy`; o log filtrado confirmou a inicialização do Firebase, mas não trouxe informação suficiente para atribuir a falha a App Check, Firestore ou rede. A validação de efeito luminoso, restauração para `off` e ausência de torch/sessão órfã permanece **não executada** e a CAM-RED-4 continua em andamento.

Ao encerrar a tentativa, o app foi finalizado e os arquivos temporários no aparelho foram removidos. Não Perturbe voltou a `0`, sincronização ficou ativa, `stay_on_while_plugged_in` voltou a `0`, economia de energia e rotação permaneceram nos valores originais e o timeout da tela foi restaurado para 30 segundos por último. O servidor e todos os processos ADB foram encerrados antes de liberar a desconexão.

O Chat Principal concluiu a investigação física no PR #229 e confirmou que o documento remoto da conta descartável já estava completo. A causa era a leitura protegida `fbGetProfileFromServer3()` devolver silenciosamente `{}` quando o UID autenticado ficava momentaneamente indisponível; o bootstrap interpretava esse objeto vazio como um perfil existente sem campos obrigatórios. O hotfix mesclado na `main` em `1e9ef55` passa a lançar `firestore-profile-auth-unavailable`, captura o UID uma única vez e impede qualquer consulta a Firestore ou cache sem contexto autenticado. Não foram adicionados retry, timeout artificial ou fallback, e a correção possui teste determinístico que comprova o erro explícito e zero leituras sem UID.

A branch `codex/cam-red-4-flash` preservou o commit funcional `5bc3313` e incorporou explicitamente a `origin/main` `1e9ef55` pelo merge `a33734f`; o único conflito ocorreu em `documentation/estado-atual/BUG-INVENTORY.md` e foi resolvido mantendo integralmente o diagnóstico confirmado mais completo vindo da `main`. Nenhum arquivo funcional de Auth, Firestore, App Check, rules ou persistência foi editado pela frente UIUX durante a incorporação. A validação física permanece pendente: após um novo gate integral verde, será produzido um único AAB assinado com versionCode maior que 20; a mesma instalação da faixa interna deverá ser validada primeiro pelo Chat Principal no login/bootstrap/leitura de perfil e somente depois, mediante liberação explícita, pela UIUX na câmera e no flash.

O recorte focado após o merge passou em 153/153, incluindo a regressão `firestore-profile-auth-unavailable` nos adaptadores UMD/ESM e todos os contratos de preview, lifecycle, fluxo, tela e flash. O gate local confirmou novamente 1.414/1.414 unitários sem skip; a primeira tentativa válida do smoke legado autenticado completou o login e os oito casos visuais da câmera, e `profile-incomplete-existing-account` não reapareceu. O gate, contudo, terminou em 97 aprovações, os 8 skips estruturais já documentados e 6 falhas externas ao flash. O primeiro caso relevante, “accepts and reopens the contextual meal assessment in PT, EN, and ES”, excedeu 120 s em desktop e mobile enquanto o bloco `finally` aguardava `replaceDailyAggregate()` para restaurar o log diário. As quatro falhas visuais posteriores exibiram o idioma da etapa anterior e são compatíveis com contaminação de estado depois do cleanup interrompido; uma execução de sugestão GA também excedeu o timeout no mesmo caminho de restauração.

Os artefatos integrais foram preservados fora do Git em `C:\Users\clovi\AppData\Local\Temp\trofia-cam-red-4-post-hotfix-gate-20260918`. O caso primário passou numa primeira execução isolada em 21 s; na confirmação `--repeat-each=3`, desktop passou 3/3, enquanto mobile passou 1/3 e falhou 2/3 por dois modos distintos: uma execução abriu o modal ainda em português quando o roteiro já esperava inglês, e outra voltou a exceder 120 s no cleanup `replaceDailyAggregate()`. Os artefatos dessa repetição ficaram em `C:\Users\clovi\AppData\Local\Temp\trofia-cam-red-4-assessment-repeat-20260918`. Isso confirma intermitência real e reproduzível no gate compartilhado, mas não estabelece causa em runtime, Firestore, autenticação ou harness; nenhum timeout, retry, requisito, código do app ou teste foi alterado. Pela regra de parada, o AAB com versionCode maior que 20 não foi gerado e a prova física de câmera não começou.

Em 19/09/2026, após o Chat Principal concluir a correção da data civil dos smokes, o hotfix de perfil e o lease distribuído entre suítes locais e GitHub Actions, a branch preservou integralmente o commit funcional `5bc3313` e incorporou a `origin/main` em duas etapas seguras: `725672e` trouxe a base mínima `3ab47a2`, incluindo o merge funcional `d56480e`, e `3eed516` trouxe a `main` posterior `53e8fd9`. Nenhum arquivo funcional de Auth, Firestore, App Check, rules ou persistência foi alterado pela frente UIUX. O primeiro disparo local após a atualização recusou corretamente iniciar o smoke enquanto o CI `35458919766` possuía o grupo compartilhado. Depois que esse run terminou, uma tentativa seguinte criou o lease `35460810792`, mas o merge simultâneo do PR #235 iniciou o CI de `main` `35460807918` três segundos antes; o lease permaneceu enfileirado e foi cancelado pelo coordenador ao atingir o prazo de aquisição, antes de qualquer login ou teste funcional. A ocorrência foi diagnosticada como contenção legítima do grupo, sem repetir às cegas e sem alterar timeout, retry ou requisito.

Com o CI de `main` concluído e a `origin/main` novamente incorporada, o gate local canônico passou integralmente: preflight sem avisos, 1.428/1.428 unitários sem skips, legado com 103 aprovações e apenas os 8 skips estruturais documentados, Vite com 111/111 e cutover com 60/60. Os três blocos autenticados foram protegidos pelos leases remotos `35462461612`, `35463114620` e `35463856714`, adquiridos e liberados pelo coordenador oficial. Não reapareceram `profile-incomplete-existing-account`, divergência PT→EN, timeout em `replaceDailyAggregate()` nem qualquer falha de câmera/flash. O resultado remove o bloqueio local sem reclassificar as ocorrências antigas: elas permanecem documentadas como incidentes reais já diagnosticados pelas respectivas frentes. A fatia continua em andamento até CI autenticado do PR, geração do único AAB assinado e prova física sequencial na mesma instalação Play — primeiro login/bootstrap/perfil pelo Chat Principal e, após liberação explícita, câmera/flash pela UIUX.

O HEAD `ddebe4722ee23437bba253c4930d5ade7a8e713c` passou no check leve `35464423717` em 25 s e no CI autenticado pesado `35464423719` em 30m14s. O job pesado concluiu preflight, 1.428 unitários, Worker, Functions e toda a matriz Playwright; o passo de upload de diagnósticos foi corretamente omitido porque não houve falha, e nenhum skip adicional apareceu além dos oito estruturais do legado. Um único AAB release foi então gerado com a configuração Firebase real ignorada pelo Git, verificação fail-closed do `google-services.json`, pacote `com.hermegas.trofia`, plugin `@capacitor-firebase/app-check` 8.4.0, `versionName 0.11.0-beta`, `versionCode 21` e assinatura de upload válida. O verificador release confirmou a configuração e a assinatura, e calculou SHA-256 `6FEB0F26BD604F05D339C4784F56B505675C2630679742BFB77153E5BFBCEF85`. O `versionCode` rastreado foi restaurado após o build, os arquivos locais permaneceram ignorados e o worktree voltou a não ter alteração funcional. O artefato ainda precisa ser publicado na faixa interna e instalado pela Play; por isso CAM-RED-4 permanece em andamento e nenhuma validação física foi antecipada.

Em 20/09/2026, a retomada monitorada incorporou por merge explícito a `origin/main` `2cd5338`, incluindo a observabilidade D1 e a prova Play D2 do perfil, sem rebase, reset ou edição de Auth/Firestore/App Check. O recorte focado passou em 91/91 unitários de preview/fluxo/tela e em 16/16 células visuais efetivas nos runtimes legado e Vite, cobrindo desktop/mobile e claro/escuro. O `npm test` local passou com preflight limpo, 1.431/1.431 unitários, 48 casos públicos aprovados e 63 skips autenticados esperados em cada runtime, além de cutover 60/60. As credenciais descartáveis e `android/keystore.properties` foram apenas afastados localmente durante os recortes que exigem sua ausência e restaurados no `finally`; nenhum segredo foi exposto ou versionado. O CI autenticado real, o AAB versionCode 23 ou superior e a prova física pela Play continuam obrigatórios antes da conclusão.

O HEAD `a7d2920a46af70d8eefe1d4ad5b327018ac344e0` passou no check leve `35532248281` em 24 s e no CI autenticado pesado `35532248273` em 34m46s. O pesado concluiu a suíte completa, Worker, Functions e Playwright autenticado com `SMOKE_OUTCOME: success`; nenhum incidente de perfil/autenticação reapareceu. O AAB release versionCode 23 foi gerado somente após confirmar pacote `com.hermegas.trofia`, App Check 8.4.0, Camera Preview 8.0.1, `google-services.json` real e chave de upload. As tarefas `verifyReleaseSecurityConfig` e `verifyReleaseBundleSecurity` passaram, a assinatura foi confirmada independentemente por `jarsigner` e o SHA-256 da origem e da cópia estável coincidiu em `A1DBD0A362AEB75FD3994A5208793F3AF0FDE71B81B261EDD098204834AAC835`. O artefato foi disponibilizado para upload manual na faixa interna em `C:\Users\clovi\OneDrive\GitHub\nutrition-tracker-new\.artifacts\releases\trofia-0.11.0-beta-v23-cam-red-4.aab`.

O mesmo AAB versionCode 23 foi instalado pela faixa interna da Play no Galaxy SM-S938B, com `installerPackageName=com.android.vending`, e iniciou uma prova física monitorada no tema escuro. O primeiro login da conta descartável concluiu o bootstrap, leu o perfil e abriu a navegação principal sem `profile-incomplete-existing-account`, `firestore-profile-auth-unavailable` ou espera indefinida em “Processando...”. O preview traseiro apareceu no palco centralizado sem quadro preto; o pill foi exibido somente após a consulta de suporte; alternar para “Flash ligado” iluminou fisicamente a cena; a captura com iluminação ativa produziu fotografia congelada visível e avançou para a revisão. “Tirar outra” reabriu a câmera com flash desligado, confirmando o reset. Em reproduções limpas, o X dedicado da câmera retornou ao estado inicial do reconhecimento, Voltar com flash ativo não encerrou o processo e enviar o app ao background liberou a sessão sem crash ou torch órfão.

A matriz foi interrompida por um novo defeito funcional real. Com câmera ativa e flash ligado, tocar no X superior esquerdo — “Fechar reconhecimento”, semanticamente distinto do X da câmera — congelou e escureceu a imagem, mas manteve sozinho o palco fixo sem flash, obturador, fechamento ou conteúdo do modal. O estado permaneceu preso por mais de dez segundos; o processo continuou vivo e o `logcat` filtrado não registrou `FATAL EXCEPTION`, `AndroidRuntime`, `IllegalStateException` nem `RuntimeException`. Portanto, trata-se de um deadlock visual/de ciclo de vida, não de crash nativo. O cenário impediu validar o tema claro e o restante da matriz; CAM-RED-4 e CAM-INC-2 permanecem em andamento e o PR #227 continua draft.

A inspeção posterior encontrou uma hipótese técnica forte, ainda não confirmada por correção: `closeCameraWithMotion(event, onClose)` aguarda somente a animação de 220 ms e então `closeImageMealMode()` desmonta o fluxo imediatamente; `flow.destroy()` chama `discard()`, que dispara `embeddedCameraPreview.stop()` sem aguardar sua promessa e já limpa estado, foto e assinatura. Isso permite uma corrida entre fotografia congelada/handoff, teardown nativo e remoção da interface quando o fechamento global ocorre com a câmera ativa. O X específico da câmera usa `cancelEmbeddedCamera()`, que aguarda o `stop()`, coerente com ele ter passado na prova limpa. Nenhuma mudança funcional foi aplicada sem aprovação; a correção mínima deverá serializar o fechamento global com o teardown da câmera, invalidar callbacks tardios e acrescentar regressão específica para fechar o reconhecimento com flash ativo.

Após aprovação explícita, a correção mínima do D19 foi implementada sem alterar Auth, Firestore, App Check, rules, Worker ou Functions. `imageMealFlow.destroy()` agora invalida a operação e aborta a análise imediatamente, cancela o timeout de pintura congelada, aguarda `embeddedCameraPreview.stop()` e somente então descarta fotografias temporárias e publica o estado inicial. `closeImageMealMode()` passou a deduplicar fechamentos concorrentes com uma promessa única, desconectar o listener antes do teardown e manter a interface montada até o encerramento nativo terminar; um `finally` garante que a tela feche mesmo se o plugin rejeitar. Essa ordem elimina a janela em que o X global removia o fluxo enquanto o preview/flash ainda encerrava, sem introduzir espera artificial, retry ou `force:true`.

Os quatro ajustes visuais aprovados foram incorporados no mesmo palco da CAM-RED-4: o rótulo visual “Câmera ativa” foi removido para deixar de disputar espaço com o pill, mas o anúncio localizado continua no `aria-live`; o raio do flash usa preenchimento sólido em `currentColor`; pill e X específico compartilham altura de 52 px; e quatro máscaras radiais acompanham o raio responsivo do palco — 38 px em telas amplas e 32 px no mobile — para cobrir os pixels quadrados da superfície nativa `toBack:true`, sem depender de `border-radius` do HTML para recortar uma camada Android inferior.

A regressão automatizada comprova que o estado permanece `camera-active` enquanto a promessa nativa de `stop()` está pendente e só é limpo depois da resolução; também cobre deduplicação do fechamento, preservação do anúncio acessível, remoção do indicador visível, SVG preenchido, proporção 52 px/52 px e máscaras dos quatro cantos. Passaram 136/136 testes focados, preflight sem avisos, 1.435/1.435 unitários sem skip, matriz visual focada 8/8 no legado e 8/8 no Vite, legado completo com 103 aprovações e somente os 8 skips estruturais documentados, Vite 111/111 e cutover 60/60. O arquivo local de assinatura foi restaurado no `finally` e nenhum segredo ou artefato temporário foi versionado. A causa técnica está confirmada por código e regressão, mas o D19 permanece aberto até repetir fisicamente no AAB instalado pela Play o fechamento global com câmera e flash ativos, além de concluir claro/escuro e os demais cenários da matriz interrompida.

O commit `19b8c16` passou no check leve `35543490098` em 23 s e no CI autenticado pesado `35543490132` em 34m40s. O pesado concluiu preflight, unitários, Worker, Functions e Playwright autenticado sem skip adicional ou recorrência dos incidentes de login/perfil. Após o verde, foi produzido o AAB release `versionCode 24`, mantendo `versionName 0.11.0-beta`, pacote `com.hermegas.trofia`, Camera Preview 8.0.1, App Check 8.4.0, `google-services.json` real e as duas configurações públicas incorporadas ao bundle. `verifyReleaseSecurityConfig` e `verifyReleaseBundleSecurity` passaram, a assinatura foi confirmada novamente por `jarsigner` e a origem/cópia estável coincidiram no SHA-256 `1006C3A0EA158505AE1C9A8A05884F4E2EDB0A0371BEA7D920FD7020B348292F`. O `versionCode` rastreado foi restaurado após o build; o candidato aguarda upload manual na faixa interna e prova física, portanto CAM-RED-4 permanece em andamento.

O AAB `versionCode 24` foi posteriormente instalado pela faixa interna da Play e confirmado no Galaxy SM-S938B com `installerPackageName=com.android.vending`. O login descartável concluiu o bootstrap sem erro de perfil. Nos temas escuro e claro, o preview apareceu sem quadro preto; o rótulo visual “Câmera ativa” não reapareceu; o raio preenchido e a escala comum de 52 px entre pill e X foram observados; o flash iluminou fisicamente a cena; e a captura com iluminação ativa produziu fotografia congelada visível. O cenário exato D19 também passou: com preview e flash ativos, “Fechar reconhecimento” encerrou a sessão, desconectou o cliente nativo e retornou ao formulário sem palco congelado, torch órfão ou exceção do processo.

A mesma prova encontrou uma divergência visual objetiva: embora as curvas fossem desenhadas, a máscara usa `rgba(6, 16, 13, .94)` e ainda deixa a imagem nativa aparecer nos quatro triângulos externos aos arcos. Assim, o palco permanece perceptivelmente quadrado nos dois temas. Uma correção local não commitada chegou a tornar a porção externa do gradiente totalmente opaca, mas exigiria novo gate, AAB Play e prova física. Em 21/09/2026, o usuário decidiu explicitamente transferir esse acabamento mínimo para o início da CAM-RED-5, que já voltará a alterar e validar o palco; a mudança não validada foi retirada da branch da CAM-RED-4. O impacto é neutro para flash, captura, teardown e D19, e a limitação visual conhecida fica registrada sem ser apresentada como resolvida.

Ao final da prova, os arquivos temporários e capturas foram removidos, o logout ficou visível, o app foi forçado a parar e não restou cliente de câmera. Não Perturbar foi desligado, sincronização ficou ativa, permanência acordada via USB voltou a `0`, rotação e economia de energia foram preservadas e o timeout retornou a 30 segundos por último. Todos os processos ADB foram encerrados antes de liberar a desconexão. Nenhuma credencial, UID, token, foto ou dado pessoal integra este registro.

O PR #227 foi retirado do draft e mesclado na `main` em `95a08bdd468e0976fec0953cdf391f5f911ae36a` após o check documental final verde e a confirmação de que o código funcional continuava coberto pelo gate completo e pela prova Play v24. A auditoria de PRs abertos retornou zero outros PRs pendentes no repositório. A tentativa normal de `git worktree remove` desregistrou a worktree, mas o Windows não apagou a pasta por limite de comprimento de caminho; a pasta órfã foi então removida por caminho absoluto estendido, depois de validar que o alvo estava dentro do repositório e que o worktree estava limpo.

**Alinhamento:** ~95%. O controle nativo de flash, estados acessíveis, restauração para `off`, serialização com captura/teardown, correção do D19 e acabamento do pill foram entregues e validados integralmente. A única diferença para o plano visual foi a transparência residual dos quatro triângulos externos aos arcos do preview; por decisão explícita, esse ajuste mínimo foi movido para a abertura da CAM-RED-5, onde o palco já será novamente alterado e validado. O impacto final é neutro: não há perda funcional nem mascaramento da limitação, e evita-se publicar um AAB adicional apenas para um detalhe que será tocado na fatia imediatamente seguinte.

**PRs/commits relacionados:** [PR #227](https://github.com/magnoClovis/nutrition-tracker/pull/227), merge [`95a08bd`](https://github.com/magnoClovis/nutrition-tracker/commit/95a08bdd468e0976fec0953cdf391f5f911ae36a), commits funcionais `5bc3313` e `19b8c16`, registro do D19 `714e4f3`, HEADs de AAB `ddebe47` (v21), `a7d2920` (v23) e `19b8c16` (v24), merges de atualização da `main` `a33734f`, `725672e`, `3eed516` e `00f111e`, CIs leves [`35252508909`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35252508909)/[`35464423717`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35464423717)/[`35532248281`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35532248281)/[`35534745154`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35534745154)/[`35539767469`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35539767469)/[`35543490098`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35543490098)/[`35545599534`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35545599534)/[`35639282316`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35639282316)/[`35639629569`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35639629569) e pesados [`35252508927`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35252508927)/[`35464423719`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35464423719)/[`35532248273`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35532248273)/[`35534745097`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35534745097)/[`35539767485`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35539767485)/[`35543490132`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35543490132)/[`35545599514`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35545599514)/[`35639282410`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35639282410); leases do gate local retomado [`35462461612`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35462461612), [`35463114620`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35463114620) e [`35463856714`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35463856714); contenção esperada com os CIs [`35458919766`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35458919766) e [`35460807918`](https://github.com/magnoClovis/nutrition-tracker/actions/runs/35460807918); investigação externa no PR documental #225, `INC-AUTH-BOOTSTRAP-20260917`; correção de perfil no [PR #229](https://github.com/magnoClovis/nutrition-tracker/pull/229), mesclado em `1e9ef55`; correção técnica separada no [PR #224](https://github.com/magnoClovis/nutrition-tracker/pull/224), mesclado em `9f252d6`. — **Chat-Origin:** Trofia-UIUX.

### [CAM-RED-5] - Análise honesta em tela cheia

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 21/09/2026.

- **Data de conclusão:** 22/09/2026.

- **Tempo decorrido:** 14 h 25 min 1 s.

- **Minutos de CI:** 84 min 28 s — 1 min 13 s leves; 83 min 15 s pesados, incluindo 18 min 54 s do run obsoleto cancelado.

- **Propósito:** substituir o processamento inline por uma transição contínua e honesta sobre a fotografia capturada, mantendo a imagem como contexto visual enquanto a IA trabalha e eliminando a sensação de salto entre câmera, carregamento e resultado. A fatia também absorve, por decisão explícita, o único acabamento visual adiado da CAM-RED-4: tornar opacas as áreas externas aos quatro arcos do preview nativo.

- **O que se planeja fazer:** primeiro corrigir as quatro máscaras para que nenhum pixel do preview `toBack:true` vaze fora dos cantos arredondados e cobrir isso em estilos computados/testes visuais. Depois, após a fotografia congelada ser pintada e a câmera nativa parar, promover essa mesma foto para uma tela de análise sem blur na imagem; aplicar somente um overlay escuro translúcido; bloquear o scroll; mostrar progresso indeterminado e textos secundários alternados que não inventem fases do Worker; manter Cancelar fixo e alcançável; iniciar a análise automaticamente; e preservar claro/escuro, PT/EN/ES, safe areas, fonte ampliada, foco, leitor de tela e `prefers-reduced-motion`. Timeout, diferenciação de rede versus Worker/Gemini e retry permanecem reservados à CAM-RED-6.

- **Recursos/arquivos principais envolvidos:** `image-meal-flow.js`, `image-meal-screen.js`, `nutrition-tracker-controller.js`, `one-ui.css`, `i18n.js`, `src/composite/embedded-camera-preview.js`, novo componente UMD/ESM de análise se a auditoria confirmar a extração, Camera Preview `toBack:true`, Blob/Object URL da fotografia congelada, safe areas, Node.js Test Runner, Playwright legado/Vite, CI autenticado e Galaxy físico por instalação Play quando a validação nativa/visual for necessária.

- **O que foi feito:** a worktree `.codex-ui-cam-red-5` e a branch `codex/cam-red-5-analysis` foram criadas diretamente da `origin/main` `d20ffbc`, que já contém o fechamento funcional e documental da CAM-RED-4. A auditoria confirmou que a composição podia ser extraída sem tocar em Worker, Auth, Firestore ou no contrato da estimativa. Foi criado `image-meal-analysis-screen.js`, com wrapper ESM em `src/components/`, para renderizar a fotografia capturada em `object-fit: cover`, sem `filter` ou blur, sob um scrim escuro translúcido; o estado apresenta título localizado honesto, três pontos de progresso indeterminado, frases secundárias alternadas que não alegam fases do backend e ação Cancelar fixa. O componente declara diálogo modal, status `aria-live="polite"`/`aria-atomic`, imagem decorativa, foco visível e alvo de ação acima de 48 px; em `prefers-reduced-motion`, entrada, pontos e alternância textual ficam estáticos.

O handoff foi alterado para iniciar `process(language)` somente depois de `confirmEmbeddedPhotoPainted(language)` confirmar a primeira pintura da fotografia e o `stop()` nativo resolver. A ordem é protegida por trace e teste (`native-stop-resolved` antes de `analysis-started`), portanto a câmera não permanece ligada aguardando a IA. Galeria e captura de fallback também entram automaticamente na análise após adquirir uma foto válida. O Cancelar aborta a requisição e retorna ao checkpoint da foto, preservando a possibilidade de nova tentativa sem recaptura. O CSS bloqueia scroll/overscroll durante a análise, respeita safe areas e neutraliza a animação/transform/filter do contêiner `adicionar` apenas enquanto o overlay está aberto; sem isso, o ancestral animado criaria um containing block e limitaria o `position: fixed` à altura rolável do modal em vez do viewport físico.

O acabamento transferido da CAM-RED-4 também foi aplicado: a cor externa do gradiente radial das quatro máscaras passou de `rgba(6, 16, 13, .94)` para `rgb(6, 16, 13)`, eliminando por contrato computado a transparência que deixava pixels do preview nativo escaparem fora dos arcos. Os testes novos cobrem UMD/ESM, PT/EN/ES, ausência de fases inventadas, foto sem blur, scrim sem blur, tela fixa no viewport, scroll bloqueado, safe layout com fonte raiz a 200%, Cancelar no viewport e com pelo menos 48 px, ausência de overflow horizontal, máscara opaca e reduced motion. O gate local concluiu 1.440/1.440 unitários, 52 testes legados aprovados com 63 skips autenticados esperados, 52 Vite aprovados com os mesmos 63 skips autenticados esperados e cutover 60/60; a tentativa local autenticada parou corretamente antes de executar porque o segredo do token de depuração do App Check não existe no computador, sem copiar ou registrar segredo.

O gate autenticado real do PR #244 também ficou verde: o run leve `35664628270` terminou em 24 s e o pesado `35664628284` em 29 min 55 s, totalizando 30 min 19 s, com 115/115 casos Playwright autenticados e sem recorrência de `profile-incomplete-existing-account`. O AAB assinado `versionCode 25`, `versionName 0.11.0-beta`, commit `3b999f2b63466ba755564705e115b741426d06fd`, SHA-256 `A887B9A24EF22FE6B2A53881670E052F4FA6523C37DCDDE69576F92E6FE099D3`, foi instalado pela faixa interna da Play. No Galaxy físico, a captura mostrou a fotografia congelada sem quadro preto, tornou opacos os quatro cantos externos, apresentou a análise em tela cheia nos temas escuro e claro e encerrou o cliente nativo antes de aguardar a IA. O botão Cancelar permaneceu fixo e alcançável; como a resposta de análise terminava rapidamente durante a sessão assistida, o responsável concluiu depois a interação manual e confirmou que o cancelamento e o restante do fluxo funcionaram corretamente. Não houve crash, overlay preso, câmera órfã nem resultado tardio após o cancelamento.

Depois dos registros da prova física, o run leve `35721750835` consumiu 25 s e o run pesado `35721750783` consumiu 18 min 54 s antes de ser cancelado porque um novo commit exclusivamente documental substituiu seu HEAD; o cancelamento não foi usado como evidência de aprovação. O HEAD final `ca05e28` passou no preflight leve `35723302606` em 24 s e no gate pesado `35723302697` em 34 min 26 s. Somados aos runs funcionais iniciais, os consumos reais foram 1 min 13 s leves e 83 min 15 s pesados, total de 84 min 28 s. O PR foi retirado do draft e mesclado em `087647f` somente após o HEAD final ficar integralmente verde.

Durante essa prova foi percebida uma demora entre o toque no obturador e a fotografia efetivamente ser registrada. A captura conclui e a transição preserva as garantias da CAM-RED-2, portanto isso não bloqueia a correção funcional desta fatia. Por decisão posterior, a medição específica dos marcos toque, retorno de `takePicture()`, primeira pintura da foto, `stop()` resolvido e início da análise, junto do feedback visual imediato e da redução apenas de atrasos comprovadamente evitáveis, foi incorporada ao escopo aprovado da CAM-RED-9. Nenhuma redução da serialização nativa foi aplicada sem medir o custo, pois essa ordem é a proteção que eliminou as corridas e crashes de captura/teardown.

- **Alinhamento:** 100%. A CAM-RED-5 entregou integralmente a continuidade aprovada entre fotografia congelada e análise em tela cheia, os textos honestos, o cancelamento recuperável, os requisitos visuais/acessíveis e o acabamento opaco herdado da CAM-RED-4. A demora percebida do obturador não fazia parte do escopo original e foi corretamente atribuída à CAM-RED-9 para medição antes de qualquer otimização; o impacto sobre esta entrega é neutro, pois nenhuma garantia anticrash foi removida nem houve redução funcional.

- **PRs/commits relacionados:** PR #244; commits `7eb804c`, `3b999f2`, `cc7111d` e `ca05e28`; merge `087647f`; runs leves `35664628270`, `35721750835` e `35723302606`; runs pesados `35664628284`, `35721750783` (cancelado após substituição do HEAD) e `35723302697`. — **Chat-Origin:** Trofia-UIUX.

### [CAM-RED-6] - Timeout, classificação de falhas e retry

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 22/09/2026.

- **Data de conclusão:** 25/09/2026.

- **Tempo decorrido:** 3 dias 8 h 39 min 23 s.

- **Minutos de CI:** 74 min 34 s — 48 s leves e 73 min 46 s pesados.

- **Propósito:** impedir que o reconhecimento por foto permaneça em carregamento infinito e transformar falhas tecnicamente diferentes em orientações acionáveis, sem apagar a fotografia já capturada nem induzir o usuário a repetir operações inúteis.

- **O que se planeja fazer:** começar por um protótipo visual dos estados de timeout, ausência de rede, indisponibilidade do Worker/IA, resposta inválida, sessão inválida e quota; após aprovação, introduzir deadline inicialmente configurável em 45 s, abortar a solicitação vencida, classificar falhas sem tocar em `worker/`, preservar a mesma fotografia no retry, ignorar respostas tardias e oferecer ações adequadas a cada classe em PT/EN/ES, claro/escuro, fonte ampliada e movimento reduzido.

- **Recursos/arquivos principais envolvidos:** `image-meal-client.js`, `image-meal-flow.js`, `image-meal-analysis-screen.js` e wrapper ESM, `image-meal-screen.js`, `i18n.js`, `AbortController`, timers, estados acessíveis, Node.js Test Runner, Playwright legado/Vite, CI autenticado e protótipo visual externo ao runtime; `worker/`, Functions, Auth e Firestore permanecem fora do escopo.

- **O que foi feito:** a worktree `.codex-ui-cam-red-6` e a branch `codex/cam-red-6-errors` foram criadas diretamente da `origin/main` `c8c4fac`, já contendo os fechamentos funcional e documental da CAM-RED-5. Foi produzido e aprovado o protótipo interativo externo `cam-red-6-error-states.html`, sem alteração de runtime, com seis classes visuais: timeout, ausência de rede, Worker/IA indisponível, resposta inválida, sessão expirada e quota. A composição mantém a fotografia capturada visível sob scrim, informa que nada foi registrado, oferece retry somente quando acionável e demonstra que a nova tentativa reutiliza a mesma foto sem religar a câmera. Os estados podem ser revisados em PT/EN/ES e claro/escuro; movimento reduzido elimina a animação dos pontos.

  Após a aprovação, a implementação cliente foi iniciada sem tocar em `worker/`, Auth, Firestore, Functions ou rules. `image-meal-client.js` passou a separar rejeição de transporte sem resposta HTTP (`network-unavailable`) de indisponibilidade comprovada do serviço por resposta 5xx (`service-unavailable`). `image-meal-flow.js` recebeu deadline configurável inicialmente em 45 s envolvendo tanto a conversão local da foto quanto a requisição; o vencimento rejeita com `analysis-timeout`, aborta o transporte, preserva o mesmo `Blob` transitório, permite retry sem religar a câmera e mantém a proteção por `operationId` contra resultados tardios. Também foi criado o retorno explícito do erro para o checkpoint da foto, sem persistir a imagem fora do fluxo.

  `image-meal-analysis-screen.js` foi ampliado para os seis estados Glass UI aprovados, com foto sem blur, scrim, card rolável, alvos mínimos de 48 px, foco visível, PT/EN/ES, claro/escuro, fonte ampliada e texto corrigido para esclarecer que a foto só permanece enquanto a tela estiver aberta. O teste focado inicial ficou verde em 99/99 casos unitários; a matriz visual focada passou 16/16 no legado e 16/16 no Vite, em desktop/mobile, claro/escuro e fonte raiz a 200%. A auditoria detectou uma dependência legítima entre frentes: o cliente já classificava `session-expired`, mas a ação aprovada “Entrar novamente” ainda não possuía callback público de recuperação no controlador da câmera.

  O Trofia-Principal entregou esse contrato no PR #247, merge `d613d91`, e seu fechamento documental chegou à `origin/main` `5c34b7b`. A main foi incorporada por merge explícito, com as alterações locais preservadas por stash e reaplicadas sem conflito. A UIUX conectou o botão exclusivamente à prop pública `onRequestReauthentication`, aguarda sua `Promise<void>`, bloqueia fechar/voltar/repetir enquanto a transição está pendente e mostra somente mensagem sanitizada se a promise rejeitar; não chama `closeImageMealMode()`, Firebase Auth nem API protegida, e não duplica o descarte da foto. O contrato do Principal mantém a ordem fail-closed: destruir o fluxo e revogar Blob/URL antes de transicionar ao login real, com cliques concorrentes coalescidos. A integração ampliou o recorte focado para 180/180 testes verdes, incluindo os contratos UMD/ESM do controlador e entrypoints. Os outros cinco estados permanecem integralmente locais ao cliente e não exigem backend novo.

  O primeiro gate autenticado local falhou fechado em `app-check-initialization-failed` porque o processo do build Vite não possuía todas as entradas públicas e secretas exigidas. A investigação `INV-VITE-APPCHECK-CONFIG-20260923`, conduzida pelo Trofia-Principal, comprovou configuração local incompleta, não defeito da câmera: `FIREBASE_APPCHECK_DEBUG_TOKEN`, `VITE_FIREBASE_WEB_APP_ID` e `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` passaram a ser injetados no mesmo processo desde `build:vite` até Playwright, sem imprimir ou versionar segredos. Uma retomada posterior revelou duas falhas independentes da fatia — logout temporizado concorrente a `authStateReady()` no bootstrap modular e liberação não idempotente do lease autenticado — corrigidas pelo Principal no PR #251, merge `d6bc04f`, e documentadas na main `9ca27ffd`. A branch incorporou essa main por merge explícito, preservando integralmente a implementação da CAM-RED-6.

  Na matriz visual final, o único desvio encontrado era do próprio roteiro: o tema era gravado depois do bootstrap e a migração única `appThemeDefaultDarkV1` podia restabelecer o escuro, fazendo o caso claro comparar o estilo errado. A fixture passou a preparar, antes da navegação, tanto o marcador da migração quanto `appDarkMode`, sem alterar o CSS ou o requisito visual. O recorte Vite repetido passou 17/17. Em seguida, o gate local integral ficou verde com 1.457/1.457 unitários, 111 casos legados aprovados mais 8 skips estruturais documentados, 119/119 no Vite e 60/60 no cutover. Não houve aumento de timeout, retry automático de login, `force:true`, aceitação de `#loading` nem relaxamento de expectativa visual.

  O commit funcional `df723d7` foi enviado ao PR draft #246 e repetiu o gate no CI autenticado real sem falhas: o check leve `36177906677` concluiu em 23 s e o gate pesado `36177906630` em 31 min 4 s. O commit documental pré-merge `ef4d7c6` também passou integralmente, com o check leve `36184104553` em 25 s e o pesado `36184104556` em 42 min 42 s. Os dois HEADs somaram 74 min 34 s de CI, divididos em 48 s leves e 73 min 46 s pesados.

  Após aprovação explícita, o PR #246 foi retirado do draft e mesclado na `main` em `3b8bac03750903913b1a3d3c609412f4ac039ac3`. O tempo real entre o primeiro commit da fatia (`8d400d0`, 22/09/2026 12:39:36 UTC) e o merge (25/09/2026 21:18:59 UTC) foi de 3 dias 8 h 39 min 23 s. A worktree funcional `.codex-ui-cam-red-6` estava limpa e sem processos vinculados e foi removida imediatamente após a confirmação do merge.

- **Alinhamento:** 100%. O plano aprovado foi entregue integralmente: as seis classes de falha possuem tratamento e ações coerentes, o timeout impede carregamento infinito, retry preserva somente a foto temporária da sessão, respostas tardias são descartadas e a reautenticação usa exclusivamente o contrato seguro do controlador. Os incidentes de App Check local, bootstrap Auth e lease eram externos à câmera e foram corrigidos pela frente responsável antes da retomada; o ajuste final da fixture apenas estabilizou a seleção do tema já exigido. O impacto desses achados foi positivo para o projeto, pois fortaleceu o gate sem ampliar o escopo funcional nem mascarar falhas.

- **PRs/commits relacionados:** [PR #246](https://github.com/magnoClovis/nutrition-tracker/pull/246), merge `3b8bac0`; commits `8d400d0`, `4f1d030`, `df723d7` e `ef4d7c6`; contrato de autenticação PR #247/merge `d613d91`; correção externa de bootstrap/lease PR #251/merge `d6bc04f`; base documental incorporada `9ca27ffd`; CIs leves `36177906677`/`36184104553` e pesados `36177906630`/`36184104556`. — **Chat-Origin:** Trofia-UIUX.

### [CAM-RED-7] - Resultado compartilhado e integração da foto

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 25/09/2026.

- **Data de conclusão:** 27/09/2026.

- **Tempo decorrido:** 26 h 51 min 26 s (do primeiro commit `66a3737`, em 25/09/2026 às 23:41:33 +02:00, ao merge `fc8d4d0`, em 27/09/2026 às 00:32:59 UTC).

- **Minutos de CI:** 110 min 07 s acumulados: HEAD `057d4e2` com 32 min 11 s (leve: 23 s; pesado: 31 min 48 s), HEAD corretivo `b94af7d` com 38 min 12 s (leve: 25 s; pesado: 37 min 47 s) e HEAD documental `f915bb4` com 39 min 44 s (leve: 28 s; pesado: 39 min 16 s).

- **Propósito:** transformar o resultado nutricional aprovado na Proposta A em um componente reutilizável e progressivo, mantendo a fotografia como contexto, permitindo consulta rápida no encaixe inicial e edição completa sem abandonar a tela nem perder as regras proporcionais já validadas.

- **O que se planeja fazer:** criar um bottom sheet compartilhável que abra em aproximadamente 65–68% da tela, preserve a foto visível acima, possa expandir por arraste até a altura total útil e também ofereça alternativa acessível ao gesto; coordenar arraste com a rolagem interna de listas longas; manter CTA e seletor de refeição alcançáveis; reutilizar a edição de porção e ingredientes com recálculo proporcional imediato de kcal e nutrientes; cobrir confiança baixa/média, nutrientes incompletos, zero ou muitos ingredientes, nomes extensos, claro/escuro, PT/EN/ES, fonte ampliada, teclado/leitor de tela, safe areas e `prefers-reduced-motion`. A busca manual só adotará o mesmo componente na CAM-RED-8.

- **Recursos/arquivos principais envolvidos:** novo `meal-result-sheet.js` em UMD/ESM, controlador de encaixes/gestos, `meal-estimate-editor.js`, `meal-estimate.js`, `image-meal-screen.js`, `image-meal-registration.js`, ChoiceField, NumericField, `one-ui.css`, ARIA, safe areas, Node.js Test Runner, Playwright legado/Vite e validação física no Galaxy para geometria e gestos.

- **O que foi feito:** a worktree `.codex-ui-cam-red-7` e a branch `codex/cam-red-7-result-sheet` foram criadas diretamente da `origin/main` `d7712d9`, que contém os fechamentos funcional e documental da CAM-RED-6. O protótipo externo da Proposta A já havia sido revisado e aprovado na CAM-RED-1; por isso não existe nova decisão visual pendente antes da implementação. Foi criado o componente compartilhável `MealResultSheet` em UMD/ESM, conectado ao estado `result/confirming` do reconhecimento por foto e ao seletor real de refeição. O sheet abre com 68% da altura útil e a foto em tela inteira ao fundo, expande até a safe area superior por gesto ou botão acessível, mantém rodapé/CTA fixos e bloqueia o scroll do app; a lista interna absorve listas longas sem competir com o puxador. A edição da porção total e do peso dos ingredientes reutiliza NumericField e `rescaleMealEstimateItem`, preservando o recálculo proporcional imediato. A implementação cobre confiança, nutrientes ausentes, zero ingredientes, nomes extensos, erro de confirmação, claro/escuro, fonte 200%, foco inicial/restaurado, contenção de Tab, alvos de 48 px e reduced-motion. A matriz visual detectou e corrigiu antes do primeiro gate dois defeitos reais: o painel de altura inteira apenas transladado deixava o rodapé fora da viewport no encaixe compacto, e o atributo de identidade das linhas não correspondia ao marcador booleano esperado pelo CSS. O gate local integral passou com preflight limpo, 1.465/1.465 unitários, legado com 117 aprovados e 8 skips estruturais, Vite 125/125 e cutover 60/60; o HEAD `057d4e2` também passou no CI leve `36261315533` em 23 s e no CI pesado autenticado `36261315540` em 31 min 48 s. Foi então gerado o AAB assinado Play `versionCode 26`, `versionName 0.11.0-beta`, pacote `com.hermegas.trofia`, com `google-services.json` real, sete plugins Capacitor, App Check/Play Integrity e SHA-256 `F0553E2D315B95E58F2C6FAC52841D7100E6A7F51EC2D8665692A70A9DF0694D`. Na prova física desse AAB no Galaxy, a análise real e os dados preenchidos funcionaram, claro/escuro permaneceram legíveis, a porção total e o peso de ingrediente recalcularam nutrientes proporcionalmente, o scroll interno preservou o rodapé e o Voltar descartou sem salvar. A prova também revelou três falhas de geometria: a foto/result overlay ficou restrita à região parcial do modal `Adicionar`, o encaixe inicial mostrou apenas cerca de 13% da tela e a expansão parou perto de 45%, enquanto o NumericField aninhado teve o cabeçalho recortado. A causa foi o `backdrop-filter` do modal `Adicionar`, que continuava estabelecendo um containing block para o overlay fixo, somado ao próprio glass/backdrop do result sheet criando outro containing block para o NumericField. A correção neutraliza `backdrop-filter` somente enquanto o resultado está aberto e libera temporariamente glass/overflow/transform do sheet enquanto o editor numérico está presente; o escurecimento aprovado sobre a fotografia foi mantido e nenhum blur novo foi adicionado. O smoke foi tornado fiel à hierarquia runtime, com modal animado/glass envolvendo o overlay, medições de viewport para os encaixes e cobertura do editor aninhado em 390 px e 1280 px. Depois da correção, passaram 8/8 unitários focados e 11/11 recortes visuais em cada runtime legado e Vite. O novo gate integral também ficou verde após remover da worktree o `android/keystore.properties` local usado exclusivamente para o AAB anterior: preflight limpo, 1.465/1.465 unitários, legado 121/121 mais 8 skips estruturais, Vite 129/129 e cutover 60/60. O HEAD corretivo `b94af7d` passou no CI leve `36269420427` e no pesado autenticado `36269420425`; com os dois ciclos, a fatia acumula 70 min 23 s de CI. A partir desse mesmo commit foi produzido o AAB Play assinado `versionCode 27`, `versionName 0.11.0-beta`, pacote `com.hermegas.trofia`, com `google-services.json` real, sete plugins Capacitor, App Check/Play Integrity, verificações fail-closed verdes e SHA-256 `C4D6C6162166BC58C4B36FEBE04EE74D47889106CF4EDC3AD541FA4664A5C6C5`. A repetição física foi executada em 27/09/2026 no Galaxy SM-S938B, com instalação confirmada por `com.android.vending` e conta descartável: nos temas escuro e claro, a fotografia permaneceu em tela inteira somente escurecida, o encaixe inicial ocupou aproximadamente 65–68% da altura útil, o arraste expandiu o sheet até a safe area superior e o NumericField aninhado exibiu cabeçalho, valor, teclado e confirmação integralmente dentro da viewport. A edição temporária de um ingrediente de 150 g para 200 g atualizou imediatamente o total de 495 para 560 kcal e os demais nutrientes; o Voltar descartou o fluxo e o Diário continuou vazio. Uma seleção inicial do Google Fotos resolveu para uma mídia não aprovada; a análise foi interrompida, a captura local removida e a prova repetida exclusivamente com mídia aprovada isolada no álbum temporário `TrofiaTest`, removido ao final. O aparelho foi liberado às 01:41 +02:00 com logout confirmado, Trofia parado, mídia/capturas temporárias removidas, DND `0`, sincronização `1`, timeout `30000`, `stay_on_while_plugged_in` `0`, rotação automática `0`, orientação `0` e nenhum processo ADB/scrcpy restante. Após o terceiro ciclo de CI verde no HEAD documental `f915bb4`, o PR #256 foi retirado do draft e mesclado na `main` pelo commit `fc8d4d0` em 27/09/2026.

- **Alinhamento:** 100% — o resultado entregue corresponde integralmente ao escopo aprovado: sheet progressivo em aproximadamente 68%/altura útil, fotografia contextual somente escurecida, edição proporcional, estados resilientes e acessibilidade. As falhas de geometria encontradas no primeiro AAB foram corrigidas e revalidadas no artefato Play v27 antes do merge, com impacto final positivo para a robustez visual sem alterar a direção aprovada.

- **PRs/commits relacionados:** [PR #256](https://github.com/magnoClovis/nutrition-tracker/pull/256), merge `fc8d4d0`; commit documental inicial `66a3737`; commit funcional `057d4e2`; primeiro gate local integral e CI leve `36261315533`/pesado `36261315540`; AAB Play v26 e prova física com falhas de geometria preservadas neste registro; correção `b94af7d` com 8/8 unitários focados, 11/11 visuais por runtime e novo gate integral verde: preflight, 1.465/1.465 unitários, legado 121/121 + 8 skips estruturais, Vite 129/129 e cutover 60/60; CI corretivo leve `36269420427` verde em 25 s e pesado `36269420425` verde em 37 min 47 s; AAB Play v27 `trofia-0.11.0-beta-v27-cam-red-7-geometry-fix.aab`, SHA-256 `C4D6C6162166BC58C4B36FEBE04EE74D47889106CF4EDC3AD541FA4664A5C6C5`, prova física completa e verde em 27/09/2026; fechamento documental `f915bb4` com CI leve `36280399785` verde em 28 s e pesado `36280399790` verde em 39 min 16 s. — **Chat-Origin:** Trofia-UIUX.

### [CAM-RED-8] - Busca manual com o mesmo resultado

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 27/09/2026.

- **Data de conclusão:** 27/09/2026.

- **Tempo decorrido:** 2 h 50 min 11 s.

- **Minutos de CI:** 44 min 29 s — 26 s leves e 44 min 03 s pesados.

- **Propósito:** eliminar a diferença visual e comportamental entre a seleção de um alimento salvo e o resultado gerado por fotografia, reutilizando o mesmo editor progressivo sem perder a procedência verificada nem o recálculo proporcional dos nutrientes.

- **O que se planeja fazer:** modernizar a lista de alimentos salvos no fluxo manual para mostrar nome, porção padrão e calorias antes da abertura; adaptar um alimento salvo para o contrato do `MealResultSheet`; abrir o mesmo sheet aprovado com origem verificada, porção editável, nutrientes proporcionais, seletor de refeição e registro; preservar PT/EN/ES, claro/escuro, teclado/leitor de tela, fonte ampliada e estados incompletos. Busca textual em base aberta e código de barras permanecem explicitamente fora desta sequência.

- **Recursos/arquivos principais envolvidos:** `add-screen.js`, novo adaptador de alimento salvo para estimativa editável, `meal-result-sheet.js`, `nutrition-tracker-controller.js`, NumericField, ChoiceField, `one-ui.css`, `i18n.js`, entrypoints UMD/ESM e testes unitários/visuais legado e Vite.

- **O que foi feito:** a fatia foi iniciada em worktree isolada criada diretamente da `origin/main` `c4612ef`. O fluxo anterior foi mapeado: `add-screen.js` renderizava busca, seleção, quantidade e prévia nutricional manualmente, enquanto `MealResultSheet` já concentrava a experiência aprovada de resultado. Foi criado `manual-meal-result.js` em UMD/ESM como adaptador puro entre alimentos salvos e o contrato compartilhado, preservando `sourceFoodId`, unidade, porção padrão e nutrientes proporcionais. A lista manual agora expõe resultados acionáveis com nome, porção padrão e kcal antes da abertura; ao selecionar um item, o controlador mantém a estimativa editável, reutiliza o mesmo `MealResultSheet`, registra pela persistência existente ou encaminha a mesma porção para a avaliação da refeição e descarta o estado temporário ao sair. O sheet foi generalizado sem alterar o fluxo fotográfico: identifica a origem `saved-food`, mostra procedência verificada e unidade real, omite ações exclusivas de fotografia e mantém NumericField, ChoiceField, foco, scroll e encaixes aprovados. A composição UMD/ESM e o fixture legado passaram a carregar explicitamente o novo adaptador. A cobertura inicial ficou verde em 34/34 testes focados do adaptador/AddScreen/sheet e depois em 115/115 testes de composição, controlador e contratos UMD/ESM; após restaurar apenas as dependências locais ausentes na worktree, a suíte unitária integral passou em 1.497/1.497. O build Vite transformou 846 módulos e passou na allowlist de 14 arquivos, e a matriz visual específica da busca manual passou 5/5 no legado e 5/5 no Vite. O primeiro gate integral preservou uma regressão real: ao selecionar um alimento no modo de montagem com vários itens, o novo sheet tentava registrar imediatamente e os antigos testes continuavam procurando o NumericField encoberto atrás do overlay; isso produziu dez timeouts derivados nos fluxos autenticados, sem evidência de falha de backend. A correção mantém uma única interface: o sheet agora usa `stageManualMealResult` no modo em lote, adiciona a porção editada à refeição em preparação e usa o CTA localizado `Adicionar à refeição`; fora do lote, preserva o registro direto. Os testes passaram a operar o NumericField visível do próprio sheet e a verificar o fechamento do overlay, sem reintroduzir o controle antigo nem usar clique forçado. A correção passou em 101/101 unitários focados. Na primeira repetição autenticada, todos os fluxos críticos de `authenticated-flows.spec.js` passaram no legado; `numeric-field.visual.spec.js` abriu corretamente o novo keypad, mas quatro combinações desktop/mobile falharam porque o teste ainda esperava o título genérico antigo `Informar quantidade`, enquanto a árvore acessível comprovou o rótulo contextual correto `Quantidade total`. A expectativa foi atualizada de forma localizada para `Quantidade total`/`Total amount`/`Cantidad total`, sem alterar runtime, requisitos, timeouts ou interações; o recorte numérico legado/Vite precisa ser repetido antes do gate integral.

  A repetição autenticada do recorte numérico passou 5/5 no legado e 5/5 no Vite; o build Vite voltou a transformar 846 módulos e a allowlist de 14 arquivos permaneceu válida. A correção comprovou o título contextual em PT/EN/ES, desktop/mobile e claro/escuro, liberando o gate integral sem qualquer alteração adicional de runtime.

  O gate local integral terminou verde na mesma árvore e sem alterações posteriores: preflight sem avisos, 1.497/1.497 unitários, smoke autenticado legado/Vite com 137/137 casos e cutover 60/60. A primeira tentativa de chegar ao cutover foi interrompida corretamente pelo coordenador ao detectar o CI remoto legítimo `36327219537`; nenhum requisito foi relaxado e os estágios já verdes não foram usados como substituto do cutover. Depois que esse run concluiu com sucesso e o lease ficou livre, somente o cutover pendente foi executado e passou integralmente. O processo próprio liberou o lock e encerrou; as portas 8080/9150 observadas depois pertenciam ao emulador de outra worktree (`.codex-c14-f2-inventory-docs`) e foram preservadas, sem encerrar processos de outra frente.

  Antes do push, a branch incorporou explicitamente a `origin/main` `4537403` pelo merge local `82d6238`, preservando o commit funcional `0bb2b9a` e sem reescrever o histórico. Como a base atualizada adicionou cobertura e alterou a árvore efetivamente validada, o gate integral foi repetido por completo nessa base: preflight sem avisos, 1.505/1.505 unitários, smoke legado com 129 aprovados + 10 skips estruturais, Vite 139/139 e cutover 60/60. O processo terminou com código zero, liberou o lock autenticado e não deixou servidor próprio nas portas de teste; o emulador alheio em 8080/9150 continuou preservado. Este é o resultado local final que fundamenta a abertura do PR draft e substitui, sem apagar, a evidência cronológica do gate anterior.

  O PR draft #277 foi aberto no HEAD `cc7fc86` e os dois checks autenticados reais terminaram verdes: o preflight documental `36336076113` consumiu 26 s e o gate pesado `36336076031` consumiu 44 min 03 s, totalizando 44 min 29 s de CI. O PR permanece em draft e a fatia continua em andamento até aprovação explícita e merge; nenhum resultado verde foi usado para antecipar a conclusão.

  Após aprovação explícita, o PR #277 foi retirado do draft e mesclado na `main` em `89f3c3b`, sem alteração funcional posterior. A duração comprovada entre o primeiro commit funcional `0bb2b9a` (27/09/2026 17:57:56 +02:00) e o merge (27/09/2026 20:48:07 +02:00) foi de 2 h 50 min 11 s. A worktree funcional foi confirmada limpa, sem processo próprio ou lock autenticado, e arquivada imediatamente após o merge.

- **Alinhamento:** 100%. O escopo aprovado foi entregue sem desvio: busca manual e fotografia convergem no mesmo editor progressivo, com procedência correta, recálculo proporcional e fluxos de registro preservados. Busca em base aberta e código de barras permaneceram fora da sequência conforme decidido. O impacto final foi positivo.

- **PRs/commits relacionados:** [PR #277](https://github.com/magnoClovis/nutrition-tracker/pull/277); commit funcional `0bb2b9a`; merge explícito da base `82d6238` sobre `origin/main` `4537403`; documentação pré-merge `cc7fc86`/`b3bc56d`; merge `89f3c3b`; runs `36336076031`, `36336076113` e `36340541098`. — **Chat-Origin:** Trofia-UIUX.

### [TEST-CAM-48PX] - Sincronização da medição dos alvos CAM-RED-6

- **Status:** concluído — **Chat:** Trofia-UIUX.

- **Data de início:** 26/09/2026.

- **Data de conclusão:** 26/09/2026.

- **Tempo decorrido:** 1 h 14 min 53 s.

- **Minutos de CI:** 35 min 42 s — 52 s leves e 34 min 50 s pesados.

- **Propósito:** corrigir um falso negativo do contrato visual mobile da CAM-RED-6 sem reduzir o requisito acessível de 48 px e sem misturar a alteração com o PR #257 da frente Trofia-Principal. O CI `36194586909` mediu 47,57948303222656 px no botão de fechar do estado de erro escuro com fonte a 200%, embora o CSS declare `width`, `height` e `min-height` de 48 px.

- **O que se planeja fazer:** sincronizar o cenário visual com o fim da animação ancestral `imageMealAnalysisIn`, que transforma toda a tela de `scale(.985)` para `scale(1)`, e somente então medir os três alvos. A expectativa final permanece rigidamente `>= 48px`; não será adicionada tolerância, arredondamento, aumento artificial de timeout nem alteração no runtime.

- **Recursos/arquivos principais envolvidos:** `tests/smoke/embedded-camera-hotfix.visual.spec.js`, Playwright mobile Chromium, `one-ui.css` apenas como evidência de leitura, estado de erro CAM-RED-6, temas claro/escuro e fonte raiz a 200%; PR #257 e código do Worker permanecem fora do escopo.

- **O que foi feito:** a auditoria somente leitura confrontou o log do job `108267404246`, o merge ref do PR #257 e o CSS efetivamente testado. Os botões primário e secundário passaram; somente o X foi capturado com 47,579 px. O ancestral ainda executava `scale(.985) → scale(1)`, cujo início reduz visualmente 48 px para 47,28 px, e o cenário de erro — diferentemente do cenário anterior do mesmo arquivo — não aguardava `element.getAnimations()` antes da geometria. Isso caracteriza corrida do roteiro, não dimensão final incorreta. O teste passou a aguardar a promise de todas as animações do container antes de ler a geometria, preservando literalmente as três expectativas `>= 48`. O recorte focado passou em 4/4 casos no legado e 4/4 no Vite, cobrindo desktop/mobile, claro/escuro e fonte a 200%; o preflight ficou verde e, após instalar as dependências ignoradas do Worker pelo lockfile, os unitários passaram em 1.457/1.457. A tentativa inicial dos unitários falhou somente por `worker/node_modules` ausente (`jose` não encontrado) e foi repetida limpa após `npm --prefix worker ci`. O setup autenticado local permaneceu fail-closed por ausência do segredo App Check neste ambiente; o gate integral será exigido no CI autenticado real. O PR #257 não foi modificado.

- **Alinhamento:** 100%. O plano foi entregue exatamente como aprovado: a medição passou a ocorrer após a animação, as três expectativas permaneceram rigidamente em 48 px, nenhuma tolerância ou mudança de runtime foi introduzida e o PR #257 permaneceu intocado. O impacto final foi positivo, pois removeu um falso negativo sem enfraquecer o contrato acessível.

- **PRs/commits relacionados:** [PR #259](https://github.com/magnoClovis/nutrition-tracker/pull/259), commits `1fe23e9` e `5b2d399`, merge `39903c7`; preflights `36220875675`/`36224450972` e gate pesado `36220875714`; CI originador do diagnóstico `36194586909`, job `108267404246`. — **Chat-Origin:** Trofia-UIUX.

## Encerramento administrativo do PR documental obsoleto #170

### [DOC-PR170-CLOSEOUT] - Fechamento sem merge do registro duplicado da S8

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026, data do único commit do PR original.
- **Data de conclusão:** 16/09/2026.
- **Tempo decorrido:** 15 dias 19 h 49 min 52 s, do commit `39abd3d` ao fechamento sem merge do PR.
- **Minutos de CI:** 22 s leves, correspondentes ao `Documentation preflight` `33448649654`; nenhuma suíte pesada foi executada porque o PR alterava somente Markdown.
- **Propósito:** encerrar com evidência um PR documental antigo que continuava aberto apesar de a S8 já estar concluída e documentada na `main`, evitando merge regressivo e removendo resíduos de branch/worktree.
- **O que se planeja fazer:** auditar o conteúdo e a linha do tempo do PR #170, comparar sua branch com a `main`, confirmar ausência de trabalho exclusivo, fechar sem merge se estivesse superado e remover com segurança apenas o worktree e as branches correspondentes.
- **Recursos/arquivos principais envolvidos:** GitHub PR #170 e sua timeline, `git merge-tree`, `git blame`, `documentation/estado-atual/RESUMO-STATUS.md`, este histórico, branch `codex/docs-s8-completion` e worktree `.codex-ui-s8-status`.
- **O que foi feito:** a auditoria comprovou que o PR #170 continha somente o commit documental `39abd3d`, criado após o merge da S8 no PR #166 para mover a fatia a “concluída”, registrar o gate 93/93 e ainda manter S9 como planejada. Não havia comentário, revisão, check pendente ou alteração local no worktree; o PR apenas fora retirado do draft em 09/09 sem receber ação posterior. A `main` já possuía o registro equivalente ou mais completo por meio dos PRs #169, #172 e #196, inclusive S9 concluída, merge `e68bc20` e run `33446146673`. A simulação mostrava conflitos nos dois documentos e o texto antigo sobre S9 seria regressivo. O PR foi fechado sem merge com justificativa pública; o worktree limpo foi removido pelo Git e a branch local/remota apagada. Nenhum código ou estado funcional do produto mudou.
- **Alinhamento:** 100%; a limpeza seguiu integralmente o plano auditado, preservou a documentação vigente e teve impacto positivo de higiene e rastreabilidade, sem perda de trabalho exclusivo.
- **PRs/commits relacionados:** [PR #170 — fechado sem merge](https://github.com/magnoClovis/nutrition-tracker/pull/170), commit obsoleto `39abd3d`, preflight `33448649654`; conteúdo vigente rastreado nos PRs #169, #172 e #196. — **Chat:** Trofia-Principal.

### [I3] - Política e migração de tema

- **Status:** concluído.

- **Data de início:** 22/09/2026.

- **Data de conclusão:** 10/10/2026.

- **Tempo decorrido:** 3 h 28 min 52 s, do primeiro commit funcional `6a12c51` ao merge `76b71eb`.

- **Minutos de CI:** 48 min 34 s — 27 s leves e 48 min 07 s pesados.

- **Propósito:** estabelecer o tema claro como padrão coerente em todo o app e na web, inclusive no bootstrap público, e executar a transição dos usuários existentes sem manter indefinidamente lógica ou dados criados apenas para explicar uma mudança única.

- **O que se planeja fazer:** aplicar claro por padrão em login, registro e demais telas públicas; manter alternância manual claro/escuro antes da autenticação; migrar silenciosamente e exatamente uma vez as contas existentes para claro, inclusive substituindo uma preferência escura anterior; e, depois dessa migração, respeitar normalmente as escolhas claro, escuro ou sistema. A implementação deverá ser idempotente, evitar flash indevido de tema e cobrir app/web sem criar marcador de aviso visto.

- **Recursos/arquivos principais envolvidos:** `documentation/estado-atual/I3-POLITICA-MIGRACAO-TEMA.md`, protótipo externo `i3-politica-migracao-tema.html`, `app.js`, `nutrition-tracker.jsx`, `src/App.jsx`, `login-screen.js`, bootstrap público e autenticado, Configurações, `localStorage`, `prefers-color-scheme`, tokens claro/escuro, testes unitários e Playwright. Firebase, Firestore, Auth, App Check e rules permanecem fora do escopo aprovado.

- **O que foi feito:** foi produzido um protótipo exploratório com uma proposta inicial de aviso único de migração, mas ele não chegou a ser aprovado. Na revisão textual, o responsável substituiu esse comportamento por uma política mais simples: tema claro como padrão global; novos usuários começam diretamente em claro; telas públicas mantêm controle manual claro/escuro; e usuários existentes têm a preferência anterior sobrescrita silenciosamente uma única vez para claro. Não haverá modal, banner, toast nem campo de “aviso visto”. Depois dessa migração, escolhas novas de claro, escuro ou sistema devem persistir e prevalecer normalmente na mesma instalação, inclusive após nova autenticação; a migração não pode voltar a sobrescrevê-las.

  A auditoria do runtime confirmou que o estado atual é exclusivamente local: `appDarkMode` guarda um booleano no `localStorage`, `login-screen.js` lê e escreve essa mesma chave, e não existe preferência de tema vinculada à conta no Firestore. Também confirmou que `app.js`, `nutrition-tracker.jsx` e `src/App.jsx` contêm `appThemeDefaultDarkV1`, uma migração anterior que força escuro uma única vez. Por isso, “todos os usuários atuais” significa tecnicamente cada navegador/instalação na primeira abertura da versão I3; não existe dado remoto a atualizar em massa e a escolha não é sincronizada entre dispositivos.

  A estratégia registrada substitui a migração escura por uma política local versionada. Antes da primeira pintura, uma instalação sem a versão I3 grava `light`, aplica `data-theme="light"` e só então grava a versão concluída. A ordem é fail-safe: se o storage falhar ou a execução for interrompida, a migração não é falsamente considerada concluída e pode tentar novamente. Em aberturas posteriores, a versão impede nova sobrescrita e o app respeita `light`, `dark` ou `system`; este último resolve por `prefers-color-scheme`. O marcador representa versão técnica, não visualização de aviso. `appThemeDefaultDarkV1` deixa de ter autoridade, evitando que o padrão antigo recoloque o produto em escuro. Uma instalação nova, reinstalada ou sem storage começa em claro pelo mesmo caminho.

  A implementação adotou `appThemePolicyVersion = 2` e `appThemePreference = light | dark | system`. `theme-policy.js` concentra normalização, resolução, migração ordenada, persistência e espelho temporário de `appDarkMode`; `src/leaf/theme-policy.js` leva o mesmo contrato ao Vite. O bootstrap de produção aplica a mesma ordem antes dos estilos e possui hash CSP próprio; o legado carrega a política antes do controlador. `app.js`, seu espelho `nutrition-tracker.jsx` e `src/App.jsx` passaram a manter preferência enumerada, resolver o valor visual e observar `prefers-color-scheme` somente em `system`. `login-screen.js` continua oferecendo a alternância pública claro/escuro e agora sincroniza a escolha com o host; `settings-panel.js` expõe Claro, Escuro e Sistema em PT/EN/ES. A limpeza de conta preserva as novas chaves visuais neutras. Firebase, Firestore, Auth, App Check, rules e dados remotos não foram alterados.

  A compatibilidade de testes visuais foi atualizada para preparar explicitamente a política `2` e a preferência enumerada, sem reativar a migração escura antiga. A validação comprovada inclui 68/68 testes unitários focados, 1.529/1.529 unitários completos depois de preparar o Worker pelo lockfile, build Vite verde e allowlist de 14 arquivos, além de 2/2 recortes públicos no legado e 2/2 no Vite — desktop e mobile — cobrindo migração única para claro, persistência posterior do escuro e atualização reativa do modo sistema. A primeira tentativa unitária não foi contada como gate porque revelou preparação incompleta das dependências isoladas do Worker e restrição de socket do sandbox; ambas eram condições ambientais e a repetição válida ficou verde.

  Durante o gate autenticado, dois cenários de avaliação de refeição expuseram uma ordem frágil apenas no teste: a asserção de fechamento era feita antes da confirmação de persistência remota que o próprio cenário já aguardava por até 30 segundos. Reproduções autenticadas mostraram persistência e fechamento funcionais; os dois testes passaram a aguardar primeiro essa confirmação existente e depois exigir a tela fechada, sem aumentar timeout, inserir retry, usar `force:true` ou alterar runtime. Os recortes resultantes passaram 5/5 no legado e 5/5 no Vite. Uma falha isolada posterior no avanço do perfil obrigatório não se repetiu no recorte exato em nenhum dos runtimes e o mesmo cenário passou no gate final, portanto nenhum código foi alterado por hipótese.

  A primeira repetição integral após esses ajustes concluiu toda a matriz Vite, mas o verificador pós-build ainda exigia literalmente o antigo padrão `dark`. `scripts/verify-csp-browser.mjs` foi alinhado para exigir `light`; seu recorte isolado comprovou simultaneamente bootstrap claro, carregamento da aplicação e bloqueio de script inline pela CSP. O gate local integral final então ficou verde: preflight com 0 avisos, 1.529/1.529 unitários, smoke legado com 177 aprovados e 10 skips estruturais, smoke Vite 187/187, verificação CSP verde, build allowlist de 14 arquivos e cutover 60/60. No PR #321, o run pesado `38025532624` passou em 48 min 07 s e o preflight documental `38025532606` passou em 27 s, totalizando 48 min 34 s. Após aprovação explícita, o PR foi mesclado na `main` em `76b71eb`, 3 h 28 min 52 s depois do primeiro commit funcional.

  O AAB release assinado `trofia-0.11.0-beta-v28-i3-theme-policy.aab`, `versionCode 28` e `versionName 0.11.0-beta`, foi validado com SHA-256 `0E8FCE7D142D4D16B6C471A1E1B4CD9BDA544735B43CC792B13DA715F05B0C1A` e publicado na faixa de teste interno da Play. A Play Console confirmou a versão `28 (0.11.0-beta)` como disponível para testadores internos em 10/10/2026, com notas en-US/pt-BR/es-ES. Permaneceram apenas avisos não bloqueantes sobre ausência de arquivo de desofuscação e símbolos nativos de depuração.

- **Alinhamento:** 100%. A entrega corresponde integralmente à política aprovada, preserva escolhas posteriores, não cria estado remoto ou aviso de migração e conclui validação, merge e distribuição interna; impacto final positivo.

- **PRs/commits relacionados:** [PR #321](https://github.com/magnoClovis/nutrition-tracker/pull/321), commit funcional `6a12c51`, commit documental `9ba6f77`, merge `76b71eb`; runs `38025532624` (pesado) e `38025532606` (leve); AAB interno `versionCode 28`. — **Chat-Origin:** Trofia-UIUX.

### [CAM-RED-9] - Robustez, acessibilidade e estados extremos

- **Status:** concluído.
- **Data de início:** 10/10/2026.
- **Data de conclusão:** 11/10/2026.
- **Tempo decorrido:** 19 h 58 min 21 s, do primeiro commit funcional `ea69fd5` ao merge `9537a9d`.
- **Minutos de CI:** 2 h 33 min 53 s — 1 min 33 s leves e 2 h 32 min 20 s pesados.
- **Propósito:** preservar os contratos de câmera e nutrição já entregues enquanto se mede e reduz a latência perceptível da captura e se revalidam acessibilidade, localização, lifecycle e estados extremos.
- **O que se planeja fazer:** instrumentar de forma sanitizada a cadeia toque → captura nativa → pré-processamento → primeira pintura → `stop()` → análise; provar os tempos no Galaxy pela Play; corrigir somente atrasos comprovadamente evitáveis sem enfraquecer a serialização anticrash; e executar a matriz de permissão, galeria, TalkBack, foco, 200%, contraste, alvos, PT/EN/ES, movimento reduzido, lifecycle, descarte e resultados extremos.
- **Recursos/arquivos principais envolvidos:** `image-meal-flow.js`, `image-meal-screen.js`, `meal-image-capture.js`, `src/composite/embedded-camera-preview.js`, Camera Preview/Capacitor, trace temporizado, CSS, Playwright legado/Vite, ADB e Galaxy físico.
- **O que foi feito:** foi criada a branch isolada `codex/cam-red-9-audit` na base `4da8452`. A leitura estática confirmou feedback síncrono por `camera-capturing`, texto “Segure firme” e escala do palco, mas mostrou que a fotografia só ficava disponível depois da captura nativa em qualidade 100 e de outro ciclo de decodificação, canvas e JPEG no WebView. Depois da pintura, dois frames ainda protegem a troca antes de `stop()` e da análise. Como os marcadores existentes preservavam somente a ordem, o trace recebeu relógio monotônico injetável, duração total e delta por fronteira, lista defensiva limitada a 32 itens e logger com números sanitizados; ele não guarda foto, base64, UID, token ou conteúdo alimentar e não altera a máquina de estados.

  No Galaxy físico `SM-S938B`, Android 17, com a versão Play `0.11.0-beta`/`versionCode 28`, três capturas confirmaram o sintoma perceptível: o feedback de disparo aparece, mas a foto só fixa depois do trabalho de preparação. A foto permaneceu preservada quando a análise não identificou o prato e quando a cota de análise foi atingida. Nenhuma refeição foi registrada. A coleta por gravação de tela não produziu uma medição quadro a quadro confiável no ferramental disponível, portanto não foi inventado um número em milissegundos.

  A correção local separa agora a prévia do artefato normalizado: o `Blob`/object URL da captura nativa é criado uma única vez e entregue imediatamente ao fluxo; a foto congela na tela e a câmera pode encerrar após a pintura, enquanto a normalização existente continua em paralelo. O upload aguarda explicitamente o resultado normalizado antes de montar a requisição. Qualidade, resolução, serialização anticrash, timeouts e contratos de análise não foram relaxados. O descarte revoga a URL provisória e também libera o resultado processado, inclusive se ele terminar depois de a operação ter sido cancelada.

  A validação local passou com 125/125 unitários focados e build Vite/allowlist de 14 arquivos. Os recortes visuais mobile passaram 8/8 no legado e 8/8 no Vite. O primeiro build depois da separação revelou que o runtime ESM não reexportava `MealImageCaptureError`; a exportação foi corrigida e o build e os unitários foram repetidos verdes. A primeira preparação do gate integral também encontrou somente o `worker/node_modules` ausente; `npm ci` instalou exatamente o lockfile, confirmou `jose` e não alterou manifestos. Em uma execução posterior, o NumericField Vite caiu uma única vez para a tela pública; autenticação e caso exato passaram numa reprodução limpa, sem mudança de código, timeout, retry ou expectativa. O gate integral válido seguinte confirmou preflight com 0 avisos, 1.533/1.533 unitários, smoke legado com 177 aprovados + 10 skips estruturais, smoke Vite 187/187, CSP browser verde e cutover 60/60. Permanecem somente avisos preexistentes de comentário `PURE` e tamanho de chunk.

  O CI autenticado real do commit funcional `ea69fd5` repetiu o contrato integralmente verde. O run pesado `38065949566` durou 54 min 34 s; o preflight documental `38065949581`, 24 s; total de 54 min 58 s. O Playwright remoto confirmou 177 aprovados + 10 skips estruturais esperados no legado e 187/187 no Vite.

  Os HEADs documentais também executaram validações reais e entram no total exigido pelo padrão. Em `e0f4bbd`, o run pesado `38070844011` consumiu 53 min 45 s e o leve `38070844067`, 24 s. Em `8b4a677`, o leve `38132535391` consumiu 23 s; o pesado `38132535355` foi substituído antes de criar job e soma 0 s, sem fabricar minutos. No HEAD final `5f501ba`, o pesado `38132701835` consumiu 44 min 01 s e o leve `38132701832`, 22 s. Assim, todos os jobs efetivamente iniciados somam 2 h 33 min 53 s: 1 min 33 s leves e 2 h 32 min 20 s pesados.

  O AAB release `trofia-0.11.0-beta-v29-cam-red-9.aab`, `versionCode 29` e `versionName 0.11.0-beta`, foi gerado no HEAD documental `e0f4bbd`, validado com assinatura release, `google-services.json` real e verificações fail-closed, e publicou SHA-256 `3E036BBF2713B9C9F039160902A7324549FBD9242D21E8883E808DB2FFF5475A`. A Play confirmou a versão 29 na faixa interna e a atualização foi instalada no Galaxy `SM-S938B`, Android 17, pelo instalador oficial.

  A sessão física preservou primeiro o estado do aparelho e usou conta descartável. Foram feitas três capturas no tema claro e três no escuro, sempre sem registrar refeição. A foto congelada permaneceu contínua na análise, a câmera nativa foi liberada depois da pintura e o resultado sobreviveu ao envio do app para background e ao retorno. Cancelamento e indisponibilidade do serviço mantiveram a fotografia e ofereceram recuperação; contraste, alvos de toque, tema, localização, estado sem identificação e resultado preenchido foram exercitados em conjunto com a matriz automatizada de PT/EN/ES, TalkBack/semântica, foco, permissão, galeria, fonte a 200% e movimento reduzido. A captura temporizada por quadros delimitou de forma conservadora o comportamento percebido: “Mantenha firme” estava visível em 1,256 s após o toque e a tela de análise com a própria fotografia já estava visível em 2,099 s. A build release não expõe o trace interno no log do aparelho; por isso os tempos por fronteira permanecem comprovados nos testes determinísticos, sem inventar uma decomposição física que a evidência não fornece. Ao alterar fisicamente a fonte Android para 200%, o sistema recriou o app na tela inicial e expôs uma sobreposição preexistente nos rótulos da navegação inferior; o defeito é transversal de layout, não ocorre no componente de câmera validado pelos recortes a 200% e foi preservado para a fatia de layout responsável, sem ser mascarado dentro deste PR.

  Ao encerrar, a conta descartável foi desconectada, o tema voltou ao claro, o registro de água criado acidentalmente durante a navegação foi removido, o app foi encerrado e o launcher restaurado. DND voltou a desligado, sincronização permaneceu habilitada, rotação permaneceu travada em retrato, fonte voltou a 1,0, `stay_on_while_plugged_in` voltou a 0 e o timeout de tela voltou a 30 s. A tela de login foi confirmada antes do encerramento do app; nenhuma foto, credencial, token, UID ou dado nutricional foi registrado na documentação.
- **Alinhamento:** 100%. A fotografia agora aparece no primeiro handoff possível enquanto a normalização segue em paralelo, com qualidade, lifecycle, dois frames e serialização anticrash preservados. A instrumentação cobre os deltas internos e a prova física confirma o ganho percebido de ponta a ponta; impacto final positivo.
- **PRs/commits relacionados:** [PR #323](https://github.com/magnoClovis/nutrition-tracker/pull/323), commit funcional `ea69fd5`, commits documentais `e0f4bbd`, `8b4a677` e `5f501ba`, merge `9537a9d`; runs pesados `38065949566`, `38070844011` e `38132701835`; runs leves `38065949581`, `38070844067`, `38132535391` e `38132701832`; run `38132535355` substituído sem job; AAB interno v29. — **Chat-Origin:** Trofia-UIUX.
### [I4-A] - Ação principal e menu de criação

- **Status:** concluído.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 12/10/2026.
- **Tempo decorrido:** 5 h 53 min 47 s.
- **Minutos de CI:** 55 min 02 s — 22 s leves e 54 min 40 s pesados.
- **Propósito:** tornar a entrada de criação encontrável e alinhar a identidade instalada à marca usada no carregamento.
- **O que se planeja fazer:** implementar a ação central e o menu aprovado com foto, descrição, montagem manual e refeição salva, preservando acessibilidade, Android Back e reduced motion; no mesmo PR/gate, trocar launcher e equivalentes web pela marca “T + folha”, com variantes adaptativa, redonda, legada e monocromática e safe zones verificadas.
- **Recursos/arquivos principais envolvidos:** protótipo `i4-create-menu-prototype`, navegação/Diário, fluxo Adicionar, `app-header-navigation.js`, `one-ui.css`, `mipmap-*`, manifest/adaptive/round/monochrome icon, favicon/PWA/Apple Touch Icon, verificadores e Playwright.
- **O que foi feito:** o protótipo e a direção “T + folha” foram aprovados em 10/10/2026; foto apenas encaminha ao CAM-RED existente. Em decisão posterior, o ícone foi fundido à I4-A como alteração pequena e a I4-D deixou de existir. O Diário mantém estado explícito do menu de criação, apresenta os quatro caminhos aprovados em popover desktop/folha inferior mobile e encaminha cada escolha aos contratos preexistentes de foto, descrição, montagem manual e refeição salva. Botão, backdrop, Escape e Android Back fecham o menu respeitando a hierarquia contextual; Tab/Shift+Tab ficam contidos, o foco retorna à ação de origem e reduced motion neutraliza transições. Os ícones de foto, montagem manual e refeição salva foram reconstruídos como SVGs determinísticos do protótipo, evitando glifos/emoji dependentes da plataforma. A identidade instalada usa uma fonte SVG “T + folha” e um gerador determinístico para os 19 assets Web/Apple Touch/Android legados, redondos e foregrounds, enquanto os adaptive icons usam foreground vetorial e variante monocromática dentro da safe zone. Helpers consumidores e a matriz cutover agora abrem o novo menu e selecionam explicitamente a montagem manual; o coordenador autenticado usa token GitHub quando disponível, preservando o bloqueio fail-closed diante de CI concorrente. Na base final integrada `74a988a4`, passaram 125/125 testes focados, preflight com 0 avisos, 1.556/1.556 unitários, smoke legado com 181 aprovados e 10 skips estruturais, smoke Vite 191/191, CSP do build Vite e cutover 60/60; o build transformou 848 módulos, a allowlist confirmou 14 arquivos e `:app:processDebugResources` compilou os recursos Android. No PR draft #332, o run pesado `38183392385` concluiu em 54 min 40 s e o preflight documental `38183392424` em 22 s; todas as verificações ficaram verdes e o único skip do workflow foi o upload condicional de diagnósticos de falha, além dos 10 skips estruturais esperados da matriz legada. Nenhum timeout, retry, `force:true`, runtime, Auth, Firestore ou estado da Play foi alterado.
- **Alinhamento:** 100% — ação principal, menu aprovado, acessibilidade, integrações existentes e identidade instalada foram entregues sem ampliar o escopo funcional da câmera ou alterar serviços de dados.
- **PRs/commits relacionados:** [PR #332](https://github.com/magnoClovis/nutrition-tracker/pull/332), commit funcional `a07bcf6`, commit documental `d405dd6`, merge `b00f7e5aa5be1b74cfe7d3209a0129a3166e928f`, run pesado `38183392385` e run leve `38183392424`. — **Chat-Origin:** Trofia-UIUX.

### [I4-B] - Orquestração do sheet Adicionar

- **Status:** concluído.
- **Data de início:** 12/10/2026.
- **Data de conclusão:** 01/11/2026.
- **Tempo decorrido:** 18 dias 21 h 4 min 33 s.
- **Minutos de CI:** 51 min 51 s — 30 s leves e 51 min 21 s pesados.
- **Propósito:** organizar destino, horário, repetição e entradas secundárias separadamente da ação principal.
- **O que se planeja fazer:** validar e implementar chips de refeição/horário, repetição recente com Undo, entrada manual e retorno ao contexto de origem.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, `add-screen.js`, ChoiceField/TemporalField, sheets, i18n e Playwright.
- **O que foi feito:** a proposta foi separada formalmente em 10/10/2026. A implementação começou em 12/10/2026 numa worktree própria, por priorização explícita do usuário após o fechamento da I4-A e em paralelo às I8-A/I10-A. Foram implementados cabeçalho com destino/horário, repetição recente com Undo persistido, entrada manual, retorno ao contexto, PT/EN/ES e geometria mobile/desktop; Barcode permanece pendente e não substitui a exclusão já aprovada na I4-A. A primeira prova Vite de repetição chegou ao `finally` e encontrou instabilidade de restauração/auth; uma reprodução posterior autenticou, mas as regras granulares rejeitaram a entrada sintética porque a fixture não continha o campo obrigatório `time`. Foi corrigido somente o fixture com `time: '08:00'`, sem alterar Auth, Firestore, rules, runtime, timeout, retry ou `force:true`; sintaxe, `git diff --check`, 155/155 unitários focados e o recorte Vite mobile 2/2 passaram. O primeiro gate local integral terminou verde com preflight 0, 1.563/1.563 unitários, legado 187 + 10 skips estruturais, Vite 197/197, CSP e cutover 60/60. No PR draft #337, o run pesado `38293741452` manteve preflight, unitários, Worker e Functions verdes, mas falhou em GenericDialog e D2 Diary por indisponibilidade/abortos de rede externos ao diff; os artefatos foram preservados. Após integrar a `main` no merge local `e04d497`, os dois casos exatos passaram 2/2 e o gate integral final repetiu os mesmos números verdes, com build Vite de 848 módulos e allowlist de 14 arquivos. No HEAD `1f39e56`, o run pesado `38315210302` passou integralmente em 53 min 43 s, o preflight documental `38315210317` passou em 31 s e o único skip de workflow foi o upload condicional de diagnósticos de falha, além dos 10 skips estruturais esperados no legado. O run documental seguinte exibiu dados antigos do usuário descartável após a substituição do diário. A correção manteve o escopo no teste: escritor, verificador e UI passaram a usar contextos de navegador isolados para a mesma fixture. Sintaxe, `git diff --check`, 68/68 contratos de Firestore/composição e o recorte Vite mobile 2/2 passaram; o gate integral posterior confirmou novamente preflight 0, 1.563/1.563 unitários, legado 187 + 10 skips, Vite 197/197, CSP, cutover 60/60, build de 848 módulos e allowlist de 14 arquivos. O run da main `38271290975` foi preservado apenas como evidência externa de instabilidade compartilhada de bootstrap/reload e não prova regressão da I4-B nem da C14-H. Após o rebase no HEAD `2385382`, o run autenticado `41301641529` passou preflight, unitários, Worker e Functions, mas falhou somente na restauração do teste I4-B: outro cenário autenticado alterou o mesmo diário de hoje entre o snapshot e a conferência. Sem tocar em runtime, Auth, Firestore, rules, timeout ou retry, a fixture passou a gravar a refeição recente em D−11 e a repeti-la para D−12; as datas permanecem dentro da janela real de leitura e não colidem com D−1, D−14 ou D−15 usados por outros smokes. A navegação agora confirma a atualização da data a cada passo. O run `41307806293` confirmou preflight, unitários, Worker, Functions e os demais 185 smokes verdes, mas mostrou a segunda adaptação necessária nos dois viewports: por fonte e destino estarem agora em dias distintos, o destino recebe exatamente uma cópia após repetir, e não duas. A expectativa foi corrigida para exigir uma cópia no destino, zero após Undo e a fonte D−11 intacta. O preflight local posterior passou com 0 avisos; o recorte local foi corretamente pulado sem credenciais e a prova autenticada do novo SHA permanece pendente. A fatia continua em andamento até merge.
- **Alinhamento:** 100% — a entrega corresponde ao escopo aprovado de destino, horário, repetição/Undo, entrada manual e retorno ao contexto; Barcode permanece fora da fatia.
- **Atualização pós-merge:** o SHA técnico final `833aea416eb588b6b2770016433774d1e4125ee8` passou no preflight `41311971579` em 30 s e no CI autenticado `41311971507` em 51 min 21 s: preflight 0, 1.571/1.571 unitários, Worker, Functions, smoke legado 187 aprovados + 10 skips estruturais, Vite 197/197 e `SMOKE_OUTCOME` success. O PR #337 foi mesclado em `3657dde9243facbbea6982b739d4de631d543275` às 15:55:28 UTC; o CI da main ficou verde no preflight `41323656496` (28 s) e no pesado `41323656471` (52 min 48 s). Não houve deploy, IAM, Firebase, AAB ou Play.
- **PRs/commits relacionados:** [PR #337](https://github.com/magnoClovis/nutrition-tracker/pull/337), commit funcional `9198e24`, SHA técnico final `833aea4`, merge `3657dde`, runs técnicos `41311971579`/`41311971507` e runs da main `41323656496`/`41323656471`. — **Chat-Origin:** Trofia-Principal.

### [I4-C] - Pesquisa e bandeja de refeição

- **Status:** em andamento.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; CI não iniciado.
- **Propósito:** compor vários itens pesquisados com totais legíveis sem duplicar o resultado nutricional.
- **O que se planeja fazer:** implementar busca/filtros, seleção cumulativa e bandeja inferior, levando a revisão ao `MealResultSheet` existente.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, `add-screen.js`, salvos/base, `MealResultSheet`, i18n e testes.
- **O que foi feito:** a proposta foi separada formalmente; nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até aprovação visual, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I5] - Configurações em tela cheia

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** dar às preferências uma hierarquia própria e aproveitar melhor telas móveis e largas.
- **O que se planeja fazer:** aguardar o novo desenho de Configurações e auditá-lo como reabertura `I5-R`, subdividindo a composição mobile/desktop em coordenação com D7 e preservando os controles/contratos atuais.
- **Recursos/arquivos principais envolvidos:** futuro pacote I5-R, `settings-panel.js`, SelectionControls, GenericDialog, shell desktop, `one-ui.css`, i18n e Playwright.
- **O que foi feito:** a conferência de 11/10/2026 encontrou apenas a tela de Configurações preexistente e o planejamento histórico da I5. Na mesma data, o responsável confirmou que o menu será redesenhado futuramente; por isso, Configurações saiu do caminho crítico das quatro abas e só será reaberta quando houver novo pacote. Entregas históricas anteriores não serão apagadas nem reclassificadas pela I5-R.
- **Alinhamento:** pendente até protótipo, aprovação, implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I6-A] - Cabeçalho, resumo e navegação do Diário

- **Status:** em andamento.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; CI não iniciado.
- **Propósito:** estabelecer a hierarquia principal do Diário sem misturar eventos, histórico ou edição.
- **O que se planeja fazer:** implementar cabeçalho/data/Hoje, avatar por iniciais, treino/descanso, resumo e encaixe da navegação/I4-A, com desktop próprio que preserve D2.
- **Recursos/arquivos principais envolvidos:** `app-header-navigation.js`, perfil/Configurações, `diary-screen.js`, `one-ui.css`, i18n e Playwright.
- **O que foi feito:** avatar e direção visual foram aprovados. Em 11/10/2026 foram conferidos os estados claro/escuro do Diário Timeline v2 e da extensão Timeline v3, além dos READMEs e referências interativas; I6-A/I6-B tornaram-se o primeiro bloco funcional depois de I4-A na prioridade das quatro abas. Em 16/12/2026, a I6-A foi retomada usando exclusivamente esses dois pacotes como especificação. A implementação removeu do Diário real a ação lateral flutuante que sobrepunha conteúdo, instalou a ação única de registro no centro da dock inferior, preservou a restauração de foco ao fechar a folha e exibiu o título Diário e avatar por iniciais no cabeçalho. O resumo móvel passou a reunir o contexto do dia e proteína, calorias e água em um cartão contínuo com três tiles tonais, mantendo os cálculos, metas e contratos existentes. Foram adicionados contratos unitários para a ação central e para a ausência da ação duplicada; os contratos proporcionais de cabeçalho, Diário, controller e áreas seguras passaram (137 testes em duas superfícies UMD/ESM). Depois de instalar as dependências já bloqueadas pelo lockfile, `npm.cmd run build:vite` passou com 852 módulos e allowlist de 15 arquivos. A folha de registro foi então reorganizada pelo `LogSheet`: foto em destaque, os quatro fluxos existentes mantidos e os caminhos de descrição, busca e refeições salvas compactados abaixo; o rótulo de busca descreve o fluxo real e nenhum atalho de código de barras foi fabricado. Nesta correção do resumo, os contratos proporcionais de `diary-screen` e desktop passaram (57 testes) e o build Vite permaneceu verde com 852 módulos/allowlist 15. Calendário, eventos da timeline, nutrientes, suplementos/notas e detalhe expansível permanecem nas fatias I6-B–F.
- **Alinhamento:** pendente até aprovação final, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I6-B] - Timeline diária e água

- **Status:** em andamento.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; validação local proporcional concluída; CI não iniciado.
- **Propósito:** representar refeições e hidratação como sequência temporal legível.
- **O que se planeja fazer:** implementar água rápida/favorita/personalizada com Undo, timeline, Agora, estado vazio e slot da próxima refeição.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, controller, água/entradas diárias, médias existentes, i18n, CSS e testes.
- **O que foi feito:** os estados de hoje, dia passado, água, timeline, doses e notas foram conferidos nos PNGs/READMEs em 11/10/2026. Em 16/12/2026, a aplicação visual começou sem alterar modelos, persistência ou rotinas de água: o cartão passou a comunicar a quantidade restante e a expor os chips já existentes para medida favorita, 150/200/250/330/500 ml e personalização; o painel expandido preserva meta, entrada personalizada e remoção. Os cartões de refeição receberam uma coluna/linha de sequência e ícone tonal determinístico para café da manhã, almoço, lanche e jantar, mantendo os itens, menus e avaliações existentes. `node --test tests/unit/diary-screen.test.js tests/unit/desktop-diary-layout.test.js` passou 55/55 e o build Vite confirmou 852 módulos e allowlist de 15 arquivos. Undo, slot planejado, marcador Agora e a composição completa de eventos continuam pendentes.
- **Alinhamento:** pendente até aprovação visual, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I6-C] - Histórico semanal, mensal e salto de período

- **Status:** em andamento.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; validação local proporcional concluída; CI não iniciado.
- **Propósito:** navegar no histórico sem busca linear por datas.
- **O que se planeja fazer:** implementar faixa semanal, calendário mensal e mês/ano com datas civis, limites reais e agregações cacheadas.
- **Recursos/arquivos principais envolvidos:** `history-loaders.js`, `calendar-model.js`, date-utils, sheet, i18n e testes.
- **O que foi feito:** calendário mensal, salto de mês/ano, limites e navegação direta foram conferidos no pacote em 11/10/2026 e mantidos separados do shell/timeline para não misturar layout e agregação histórica. Em 16/12/2026, a faixa semanal do `DiaryTimeline` foi implementada sobre `viewDate`/`changeViewDate`: sete dias civis, seleção acessível, anel do hoje quando não selecionado, futuros desabilitados, seta de semana anterior/próxima e rótulo de intervalo. Os pontos usam apenas o marcador de `calendarData` já carregado e o dia selecionado, sem inventar uma nova classificação persistida. O calendário mensal existente ganhou semântica de diálogo e apresentação de sheet; escolher uma data aciona o callback atual e fecha o sheet. A folha de mês/ano ainda não foi redesenhada.
- **Alinhamento:** pendente até aprovação visual, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I6-D] - Leitura nutricional e atalhos de IA

- **Status:** em andamento.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; CI não iniciado.
- **Propósito:** aprofundar a leitura do dia sem criar novo fluxo de IA nem fingir cobertura nutricional.
- **O que se planeja fazer:** ligar atalhos à IA existente e criar sheet de macro/micronutrientes com dados disponíveis e ressalva de cobertura.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `daily-nutrition-model.js`, IA existente, sheets, i18n e testes.
- **O que foi feito:** a implementação começou pela folha de nutrientes sobre o estado `expandMicros` já controlado, sem criar modelo nutricional paralelo. Os tiles existentes de proteína, calorias e água passaram a expor botão de teclado com rótulo acessível e abrem a folha modal. Ela acrescenta proteína e calorias à lista de macros que já continha carboidratos, açúcares, gordura, saturada, fibra, sal e micros disponíveis; fecha pelo título ou Escape. O contrato UMD/ESM comprova os gatilhos, o diálogo e ambos os fechamentos. A linha de IA e a nota explícita de cobertura de micronutrientes seguem pendentes.
- **Alinhamento:** pendente até aprovação visual, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I6-E] - Doses de suplementos e notas temporizadas

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** registrar eventos complementares sem esconder mudança de dados como ajuste visual.
- **O que se planeja fazer:** após auditoria de persistência, adicionar doses múltiplas e notas temporizadas com ordenação, Undo, offline e restauração; schema/rules/migração são pré-requisito separado se necessários.
- **Recursos/arquivos principais envolvidos:** suplementos, `daily-entry-model.js`, notas, Firestore/rules se aplicável, timeline, i18n e testes.
- **O que foi feito:** proposta separada formalmente. A migração externa para última edição/21:00 não foi aprovada.
- **Alinhamento:** pendente até auditoria de dados, aprovação, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I6-F] - Detalhe expansível de refeição

- **Status:** em andamento.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; CI não iniciado.
- **Propósito:** editar e compreender a refeição na timeline sem duplicar contratos existentes.
- **O que se planeja fazer:** permitir uma expansão por vez com itens, porções, macros, estimativa/avaliação e ações, reutilizando recálculo, sincronização, Undo e `GenericDialog`.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `meal-estimate-editor.js`, `MealResultSheet`, `DIARY-MENU-A`, `PHOTO-03`, sync state, i18n e testes.
- **O que foi feito:** a implementação começou pelo detalhe somente leitura já existente, sem substituir contratos de edição ou persistência. A superfície agora recebe atributos próprios e CSS de folha móvel (alça, cabeçalho, metadados em três colunas e nutrientes em duas), preservando diálogo modal, foco inicial, Escape, clique externo, fechamento e ocultação de nutrientes ausentes. O contrato UMD/ESM foi ampliado para exigir os novos marcos estruturais e passou; ingredientes, expansão por refeição e ações de edição/salvar/excluir seguem pendentes.
- **Alinhamento:** pendente até aprovação visual, implementação e merge.
- **PRs/commits relacionados:** nenhum. — **Chat-Origin:** Trofia-UIUX.

### [I7] - Gamificação de metas e consistência

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** tornar progresso e consistência legíveis sem misturar regras de domínio ao redesenho visual do Diário e sem impor a gamificação ao usuário.
- **O que se planeja fazer:** centralizar classificação diária de meta atingida/parcial/sem registros, indicadores semanais e mensais, totais de consistência, mensagens baseadas em metas e a preferência do contador originalmente planejado; expor o resultado para consumo visual pela I6.
- **Recursos/arquivos principais envolvidos:** `documentation/estado-atual/UI-VISUALS-FATIAMENTO.md`, `daily-nutrition-model.js`, metas e médias históricas, Diário/calendário I6, Configurações, storage/Firestore já autorizado, i18n e testes.
- **O que foi feito:** a revisão de 10/10/2026 atribuiu à I7 os pontos de status, totais mensais e mensagens derivadas presentes nos pacotes externos. O material não define completamente o contador opcional nem sua preferência; portanto não substitui protótipo e aprovação específicos. Nenhuma regra, persistência ou UI foi implementada.
- **Alinhamento:** pendente até protótipo, implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I8-A] - Shell, abas e categorias de Alimentos/Despensa

- **Status:** concluído.
- **Data de início:** 11/10/2026.
- **Data de conclusão:** 03/11/2026.
- **Tempo decorrido:** 21 dias, 10 h, 48 min e 46 s, do primeiro commit funcional `aeea32f` ao merge corretivo `2780b9a`.
- **Minutos de CI:** 5 h 49 min 55 s — 3 min leves e 5 h 46 min 55 s pesados. Inclui os 51 min 37 s já comprovados do PR #340, os quatro runs do PR corretivo #353 (um cancelado no teto anterior, um com contrato unitário desatualizado e dois verdes) e a CI verde da `main` `41637759086`; o run extra cancelado `38339743752` do commit apenas documental não entra na soma, como registrado anteriormente.
- **Propósito:** redesenhar a segunda aba principal como biblioteca navegável e coerente com a nova navegação compartilhada.
- **O que se planeja fazer:** implementar cabeçalho e contagens reais, busca visível, segmentos Alimentos/Refeições/Suplementos/Categorias, filtros locais, grade/lista de categorias, estados vazios e composição responsiva, preservando os fluxos atuais de criação, scanner, edição e persistência.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-foods-tabs-categories`, `pantry-screen.js`, `nutrition-tracker-controller.js`, modelos de alimentos/refeições/suplementos, `one-ui.css`, i18n, Node Test e Playwright legado/Vite.
- **O que foi feito:** em 11/10/2026 foram auditados o FLOW, a referência interativa e os 26 PNGs claro/escuro. O shell foi implementado em worktree e branch próprias com contagens reais, busca, segmentos Alimentos/Refeições/Suplementos/Categorias, filtros locais, categorias derivadas dos registros e estados vazios. Uma primeira tentativa Vite parou no setup comum com `auth-sign-in-stalled`, sem erro HTTP, de console ou de página; a análise read-only não encontrou alteração de Auth, Firebase, bootstrap ou navegação no diff da I8-A. Os consumidores `generic-dialog.visual.spec.js`, `searchable-choice-field.visual.spec.js` e `pantry-choice-field.visual.spec.js` foram então reconciliados semanticamente com as abas e ações aprovadas, sem relaxar expectativas. Em 13/10/2026, os recortes corrigidos passaram 11/11 no legado e 11/11 no Vite. O gate integral autenticado passou com preflight em 0 avisos, 1.566/1.566 unitários, smoke legado em 185 aprovados mais 10 skips estruturais, smoke Vite em 195/195, CSP verde, cutover em 60/60 e build Vite de 848 módulos com allowlist de 14 arquivos. `origin/main` foi incorporada por merge explícito e os gates não autenticados pós-merge repetiram preflight em 0 avisos e 1.566/1.566 unitários. No PR draft #340, o documental 38334194988 ficou verde em 23 s e o funcional 38334194827 ficou verde em 51 min 14 s, repetindo preflight, unitários, Worker, Functions, smoke legado com 185 aprovados e 10 skips estruturais, smoke Vite com 195/195 e CSP. O run extra `38339743752`, disparado pelo commit exclusivamente documental, chegou a 186 casos Vite aprovados e foi cancelado no limite global de uma hora enquanto o caso 187 aguardava o bootstrap após reload; a interrupção, e não uma asserção funcional da I8-A, fechou a página. Ele não foi repetido nem somado aos 51 min 37 s comprovados. Em seguida, a `main` `364eb4d` foi incorporada pelo merge `3dda34e`, trazendo o ajuste C14-H de CSP staging; `git diff --check`, preflight com 0 avisos, 1.571/1.571 unitários e build Vite com 848 módulos/allowlist de 14 arquivos passaram. Na retomada controlada de 30/10/2026, o merge `a9aa0c5` incorporou a `main` `04a77bc`, incluindo o ajuste C14-H de manifesto/validador staging e documentação correlata; não houve conflito e `git diff --check` passou para ambos os pais. No HEAD integrado, preflight passou com 0 avisos, 1.572/1.572 unitários e o build Vite transformou 848 módulos com allowlist de 14 arquivos. Duas tentativas posteriores foram interrompidas por fatores externos ao diff: timeout do cutover e respostas Firestore `429` que provocaram falhas em cascata no bootstrap mobile. Após a liberação da quota, o gate serial autenticado de 31/10/2026 passou integralmente no mesmo HEAD: preflight com 0 avisos, 1.572/1.572 unitários, smoke legado 185 aprovados + 10 skips estruturais, Vite 195/195, CSP verde, cutover 60/60 e build Vite de 848 módulos/allowlist 14. A repetição do CI encontrou uma única falha de console: o próprio interceptador de `world.openfoodfacts.org` devolve 503 para isolar a API opcional, mas o filtro só conhecia erros 403. O helper foi limitado a ignorar exatamente esse status/origem, e o unitário confirma que um 503 de host diferente continua crítico. A prova Vite específica passou 5/5; preflight sem avisos, 1.572/1.572 unitários e build Vite de 848 módulos/allowlist 14 passaram no SHA com o ajuste. Não foram alterados Auth, Firestore, rules, runtime, timeout, retry nem `force:true`. O SHA técnico `83d7b2f` teve CI funcional verde no run `41297398789` e preflight documental verde no `41297398803`; o PR #340 foi mesclado na `main` em 01/11/2026 pelo merge `4e72767`. A CI pós-merge da `main` e o merge deste registro exclusivamente documental são as únicas pendências para encerrar documentalmente a I8-A.
- **Correção pós-merge concluída:** o run `41338160654` evidenciou que a fixture de backup podia ser escrita antes de a fachada Vite e a sessão autenticada estarem prontas. O teste passou a aguardar a sessão exposta, com provas focadas de backup e transporte em 3/3 cada. O PR #353 separou os smokes legado/Vite em jobs sequenciais para manter a conta descartável exclusiva, ampliou a guarda por job para 90 minutos e atualizou o contrato unitário correspondente; não alterou Auth, Firestore, rules, runtime, deadlines, retry ou `force:true`. O run final do PR teve preflight sem avisos, 1.578/1.578 unitários, Worker e Functions verdes, smoke legado 191 aprovados + 10 skips estruturais e Vite/CSP 201/201; a CI pós-merge `41637759086` repetiu esses checks integralmente verde.
- **Alinhamento:** 100%. O shell, os quatro segmentos, as categorias derivadas e a composição responsiva previstos foram entregues; a correção posterior apenas estabilizou a fixture autenticada e a execução serial do CI, com impacto positivo e sem mudança de contrato de dados ou autenticação.
- **PRs/commits relacionados:** commit funcional `aeea32f`; documentação `e0da8b0`; merges da base `3dda34e` e `a9aa0c5`; PR #340 mesclado por `4e72767`; correção #353 mesclada por `2780b9a`; runs verdes 38334194988, 38334194827, 41297398803, 41297398789 e 41637759086; runs do PR #353 41573410711 (cancelado), 41597154251 (verde), 41598096662 (contrato unitário falho) e 41611695746 (verde); run extra cancelado 38339743752, não somado. — **Chat-Origin:** Trofia-UIUX.
- **Fechamento documental:** #349 aprovado no preflight 41667047892 e mesclado em 2155dc2 em 03/11/2026 às 18:00:03 UTC.

### [I8-B] - Cartões, porções e ações da biblioteca

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** permitir compreender e agir sobre cada item sem duplicar editores ou contratos nutricionais.
- **O que se planeja fazer:** implementar expansão única, stepper e recálculo de macros, favorito, editar, excluir/Undo, adicionar alimento/refeição e registrar dose, reutilizando os domínios atuais.
- **Recursos/arquivos principais envolvidos:** `pantry-screen.js`, `saved-meal-card.js`, suplementos, `food-entry.js`, NumericField, GenericDialog, sync state, i18n e testes.
- **O que foi feito:** os estados recolhido/expandido de alimentos, refeições salvas, suplementos e item da base foram conferidos em claro/escuro. O desenho externo não autoriza schema novo nem substituição dos editores existentes. Nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I8-C] - Busca unificada e base aberta

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** encontrar itens locais e externos rapidamente sem confundir busca da biblioteca com montagem de refeição.
- **O que se planeja fazer:** combinar resultados locais imediatos com base aberta assíncrona/debounced, permitir salvar item externo e cobrir ausência/erro; Barcode e o redesenho de `+ Novo` permanecem fora até decisão específica.
- **Recursos/arquivos principais envolvidos:** `pantry-screen.js`, busca/base aberta existente, persistência da biblioteca, `UI_visuals/trofia-foods-tabs-categories`, i18n e testes.
- **O que foi feito:** a busca permanente da aba foi separada da I4-C, que monta uma refeição dentro do sheet Adicionar. Foram conferidos resultados locais/base, expansão de resultado externo e ausência de resultados nos dois temas. Nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I9-A] - Contrato semanal, banco calórico e resumo

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** redesenhar a terceira aba principal com uma leitura semanal objetiva e matematicamente explícita.
- **O que se planeja fazer:** implementar janela móvel dos últimos sete dias, excluir hoje de médias/banco até o encerramento civil, calcular banco calórico, dias registrados e tiles de média/meta com metas históricas treino/descanso.
- **Recursos/arquivos principais envolvidos:** `UI_visuals/trofia-week-overview`, `week-screen.js`, `week-aggregator.js`, `history-loaders.js`, `historical-goals-model.js`, água diária, i18n e testes.
- **O que foi feito:** em 11/10/2026 foram auditados o FLOW, as referências e os 32 PNGs claro/escuro da Semana. O contrato separa deterministamente dias passados de hoje e documenta os estados sem dados; nenhum código foi iniciado.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I9-B] - Gráficos configuráveis e detalhe do dia

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** tornar os dados semanais exploráveis sem criar navegação paralela ao Diário.
- **O que se planeja fazer:** implementar seis gráficos em ordem fixa, seleção persistida, metas por dia, estado sem gráficos, hit areas acessíveis e sheet que abre/loga o dia diretamente no Diário.
- **Recursos/arquivos principais envolvidos:** `week-screen.js`, Recharts, preferências do usuário, `onOpenDay`, sheets, i18n e testes.
- **O que foi feito:** foram conferidos os estados com dois/quatro/zero gráficos e os sheets de seleção, dia registrado, hoje e dia vazio. A referência usa toast como substituto visual, mas produção deve navegar realmente ao Diário. Nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I9-C] - Treino/descanso e médias de refeições

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** comparar tipos de dia e mostrar padrões de refeição sem misturar IA à agregação determinística.
- **O que se planeja fazer:** implementar médias treino/descanso e médias de refeições dos últimos 30 dias, preservando loaders/agregadores e movendo exportação semanal para Configurações.
- **Recursos/arquivos principais envolvidos:** `week-aggregator.js`, `historical-goals-model.js`, `history-loaders.js`, `settings-panel.js`, i18n e testes.
- **O que foi feito:** a composição e as fórmulas foram separadas do shell, dos gráficos e da IA. Nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I9-D] - Análise semanal consolidada

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** reunir feedback semanal e padrões de 30 dias numa leitura única sem criar endpoint novo.
- **O que se planeja fazer:** executar os dois geradores existentes em paralelo, aceitar sucesso parcial, oferecer retry/refresh e salvar o resultado combinado nas notas pelo contrato vigente.
- **Recursos/arquivos principais envolvidos:** `week-screen.js`, handlers existentes de feedback/padrões, `ai-client.js`, notas, i18n e testes de erro/sucesso parcial.
- **O que foi feito:** foram conferidos os estados ocioso, carregando, resultado e salvo nos dois temas. A nota temporizada depende de I6-E; até lá, esta fatia deve usar o salvamento atual. Nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I10-A] - Shell, jornada e estado atual de Métricas

- **Status:** concluído.
- **Data de início:** 11/10/2026.
- **Data de conclusão:** 04/11/2026.
- **Tempo decorrido:** 22 dias 4 h 31 min 26 s, do commit `6c3db1c` ao merge técnico #348.
- **Minutos de CI:** 2 h 10 min 52 s — 30 s leves e 2 h 10 min 22 s pesadas, nos runs finais `41793919985`/`41793919976`; a confirmação da `main` levou 31 s leve + 1 h 59 min 3 s pesada nos runs `41818531209`/`41818531281`.
- **Propósito:** estabelecer o núcleo visual da quarta aba principal preservando os contratos corporais já entregues.
- **O que se planeja fazer:** implementar cabeçalho, segmentos Progresso/Metas, card Jornada, progresso do plano, previsão, CTA de pesagem, tiles Peso/IMC/TMB e estados de carregamento/primeiro uso, preservando hooks tutoriais e D4.
- **Recursos/arquivos principais envolvidos:** `UI_visuals/trofia-metrics-journey`, `metrics-screen.js`, `body-metrics-model.js`, `goal-calculator.js`, `historical-goals-model.js`, `tutorial-overlay.js`, navegação compartilhada, `one-ui.css`, i18n e testes.
- **O que foi feito:** em 11/10/2026 foram auditados o FLOW, a referência interativa e 46 PNGs claro/escuro, e a reserva genérica anterior foi substituída por I10-A–D antes do primeiro código. Na worktree `codex/i10a-metrics-shell` foram implementados frame, cabeçalho, segmentos semânticos, jornada, progresso/previsão, CTA e tiles atuais; como transição até a I10-C, o CTA revela e abre o formulário existente, preservando todas as medidas e o salvamento atual. Na base dos recortes `7f218c7`, passaram preflight com 0 avisos, 16/16 contratos focados, 1.565/1.565 unitários, build Vite de 848 módulos com allowlist de 14 arquivos e recortes autenticados da jornada legado 5/5 e Vite 5/5. O primeiro gate integral revelou somente helpers que ainda procuravam os rótulos/roles anteriores; eles foram atualizados para `Progresso`/`Progress`/`Progreso`, `role=tab` e o contêiner real de medidas, sem relaxar expectativas, e os recortes correspondentes passaram 18/18 em cada runtime. O gate seguinte passou 184 casos e registrou os 10 skips estruturais esperados no legado, mas parou antes do Vite por `auth-refresh-timeout` durante o bootstrap do GenericDialog mobile, fora da superfície I10-A. Screenshot, contexto e resultado JSON foram preservados; lock, lease e portas foram liberados, sem retry automático. A worktree foi então integrada à `main` até `63b7bbd`; a auditoria de consumidores encontrou e corrigiu a terminologia antiga ainda presente no tutorial, com novo contrato UMD/ESM. Na base integrada final passaram sintaxe, `git diff --check`, preflight com 0 avisos, 16/16 focados de Métricas, 11/11 do tutorial, 1.567/1.567 unitários, build Vite de 848 módulos com allowlist de 14 arquivos e o gate integral autenticado: smoke legado com 185 aprovações e 10 skips estruturais, smoke Vite 195/195, CSP verde e cutover 60/60. Em 30/10/2026, a reconciliação `453d9a2` incorporou `origin/main` em `04a77bc` sem conflitos e os dois diffs de merge passaram em `git diff --check`; nessa nova cabeça passaram preflight com 0 avisos, 1.573/1.573 unitários e build Vite com allowlist de 14 arquivos. Em 01/11/2026, a reconciliação `3c1784c` incorporou `origin/main` `f025e47`, trazendo validações C08 e documentação correlata sem conflito; `git diff --check` passou. O gate autenticado nesta nova cabeça permanece pendente. Lock, lease e portas foram liberados após a execução; a conclusão permanece condicionada ao CI real, aprovação e merge.
- **Correção em 01/11/2026:** o gate autenticado passou 193 cenários Vite e falhou somente nos dois viewports do contrato I10-A porque o Chromium expôs `43.999969px` para uma altura CSS de 44px. O teste arredonda agora exclusivamente essa leitura subpixel antes de exigir o mesmo mínimo de 44px; não houve mudança em layout, Auth, Firestore, regras, runtime, timeout ou retry. Recorte autenticado proporcional e novo gate integral permanecem pendentes.
- **Atualização pós-merge (04/11/2026):** a CI do SHA técnico final confirmou preflight sem avisos, 1.592 unitários, Worker 48/48, Functions 77/77, smoke legado 195 aprovados + 10 skips estruturais e Vite 205/205 com CSP verde. O PR técnico #348 foi mesclado em `b23b4c4` em 04/11/2026 após 22 dias 4 h 31 min 26 s desde `6c3db1c`; os runs finais `41793919985`/`41793919976` consumiram 30 s leves e 2 h 10 min 22 s pesadas. A `main` confirmou o merge nos runs `41818531209`/`41818531281` em 31 s leve e 1 h 59 min 3 s pesada. O #356 passou no preflight 41869767451 e foi mesclado em d087019 em 04/11/2026 às 16:42:13 UTC.
- **Alinhamento:** pendente de entrega.
- **PRs/commits relacionados:** commit funcional `6c3db1c`; merge local de reconciliação `453d9a2`; PR técnico #348/merge `b23b4c4`, runs finais `41793919985`/`41793919976`, confirmação da main `41818531209`/`41818531281` e PR documental #356. — **Chat-Origin:** Trofia-UIUX.

### [I10-B] - Gráficos, composição corporal e previsão

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** tornar evolução e composição legíveis sem substituir os modelos já validados.
- **O que se planeja fazer:** implementar seleção/intervalo persistidos de gráficos, estados sem dados, composição corporal, meta de gordura, progresso/previsão e relatórios avançados pelos contratos atuais.
- **Recursos/arquivos principais envolvidos:** `body-metrics-charts.js`, `body-metrics-model.js`, `weeklyProgress`, `weightTrend`, preferências do usuário, Recharts, D4, i18n e testes.
- **O que foi feito:** os estados 02–05 e 13–16 do pacote foram atribuídos a esta fatia; nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I10-C] - Pesagens e histórico determinístico

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** registrar, editar e restaurar medições sem depender do formulário permanente atual.
- **O que se planeja fazer:** implementar sheet de pesagem com Peso/Gordura/Cintura/Músculo, validação, data/substituição, histórico compacto, edição, exclusão, paginação, Undo e confirmação de persistência/restauração.
- **Recursos/arquivos principais envolvidos:** `metrics-screen.js`, `saveWeight`, `saveWeightEdit`, `setWeightHistory`, NumericField, date picker, toasts, i18n e testes.
- **O que foi feito:** os estados 06–12 do pacote foram atribuídos a esta fatia; nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

### [I10-D] - Metas, perfil e objetivos nutricionais

- **Status:** não iniciado.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **Propósito:** transformar os formulários sempre visíveis em edição contextual clara, sem alterar a matemática vigente.
- **O que se planeja fazer:** implementar alvos diários treino/descanso, lista de perfil, ChoiceField/NumericField para atividade/objetivo/altura/composição/plano e objetivos nutricionais Auto/Personalizado com recálculo pelos callbacks existentes.
- **Recursos/arquivos principais envolvidos:** `metrics-screen.js`, `saveNutritionPrefs`, `saveProfileHeight`, `updateBodyFatGoalTarget`, `saveBodyFatGoal`, `saveGoals`, `goal-calculator.js`, i18n e testes.
- **O que foi feito:** os estados 18–24 do pacote foram atribuídos a esta fatia; nenhuma implementação foi iniciada.
- **Alinhamento:** pendente até implementação, validação e merge.
- **PRs/commits relacionados:** nenhum; planejamento documental anterior ao código. — **Chat-Origin:** Trofia-UIUX.

## Roadmap de UI/UX e auditoria de inspiração concorrente

**Data (se determinável):** não determinado.

**Propósito:** organizar o trabalho visual restante depois dos seletores e avaliar ideias de Foodvisor e Calz sem copiar sua identidade visual, reconstruindo apenas conceitos de fluxo, hierarquia e organização na linguagem One UI 8/Glass UI do Trofia.

**Recursos:**

- Documento externo `Investigação e Análise de Apps.docx`, fornecido pelo responsável, com análise e 114 capturas de tela.
- Observação comparativa de Foodvisor e Calz.
- Roadmap consolidado da conversa para S4–S9 e I1–I7.
- Critérios de acessibilidade, `prefers-reduced-motion`, tema e validação visual autenticada.

**Arquivos:** nenhum arquivo do repositório foi criado ou alterado por essa auditoria/planejamento. O `.docx` externo foi somente lido e não é reivindicado como autoria desta frente.

**O que foi feito:**

- Foram avaliadas como frentes próprias: loading com logo pulsando/expandindo, registro progressivo por campo, FAB estendido, menu “o que criar”, configurações em tela cheia, hierarquia da tela inicial e gamificação de metas.
- Foi decidido concluir toda a sequência de seletores antes de iniciar I1–I7; a auditoria não interferiu nos PRs de UI já abertos.
- A política futura de tema foi registrada como migração única de todos os usuários para claro quando essa mudança específica for lançada, permitindo depois escolha manual por escuro ou acompanhamento do sistema. Essa decisão não foi implementada por esta frente.
- A coleta de alergias, intolerâncias e restrições foi explicitamente adiada por envolver dados de saúde sensíveis, política de privacidade e Data Safety; nenhum campo ou dado foi criado.
- A gamificação foi planejada como ativa por padrão, com opção de desativação em Configurações; não houve implementação.
- Foram definidos marcos sugeridos de AAB após S7b, S9, I3, I5, I6 e I7. Nenhum AAB foi gerado ou publicado por este trabalho.
- A reorganização da tela inicial foi identificada como a fatia mais subjetiva e dependente de nova aprovação visual; nenhum layout concorrente foi copiado para o app.

**PRs/commits relacionados:** não há PR ou commit desta auditoria/roadmap. I1–I7 permaneciam não iniciadas ao final do período registrado.

## Fontes consultadas e limitações

- Conversa desta frente, usada como fonte primária para autoria, escopo e decisões aprovadas.
- Git local em `origin/main`, confirmado no commit `3d776dbe8305a4b1d3732dfd6bb206e2e563ee5a` em 31/08/2026 antes da abertura da branch S8.
- GitHub: PRs #126, #130, #133, #136, #138, #141, #144, #146, #148, #150, #166 e #172; commits e runs autenticados citados nos itens.
- `documentation/README.md`, `documentation/estado-atual/ROADMAP.md` e `documentation/estado-atual/BUG-INVENTORY.md`, consultados antes da redação para convenção, estados e códigos formais.
- Datas dos protótipos, da auditoria S1–S9 e da auditoria de concorrentes são **não determinadas**, pois não existe commit/PR próprio que confirme o instante exato.
- O PR #150 registra a implementação, o diagnóstico do stacking context residual, a correção final e o gate autenticado que concluiu S1–S9 na `main`.

## Métricas retroativas

| PR | Tempo decorrido | Minutos de CI | Chat-Origin |
|---:|---:|---:|---|
| [#126](https://github.com/magnoClovis/nutrition-tracker/pull/126) | 58 min | 19 min (0 leve + 19 pesado) | Trofia-UIUX |
| [#130](https://github.com/magnoClovis/nutrition-tracker/pull/130) | 3 h 2 min | 14 min (0 leve + 14 pesado) | Trofia-UIUX |
| [#133](https://github.com/magnoClovis/nutrition-tracker/pull/133) | 1 h 13 min | 25 min (0 leve + 25 pesado) | Trofia-UIUX |
| [#136](https://github.com/magnoClovis/nutrition-tracker/pull/136) | 28 min | 24 min (0 leve + 24 pesado) | Trofia-UIUX |
| [#138](https://github.com/magnoClovis/nutrition-tracker/pull/138) | 1 h 3 min | 19 min (0 leve + 19 pesado) | Trofia-UIUX |
| [#141](https://github.com/magnoClovis/nutrition-tracker/pull/141) | 2 h 16 min | 18 min (0 leve + 18 pesado) | Trofia-UIUX |
| [#144](https://github.com/magnoClovis/nutrition-tracker/pull/144) | 46 min | 36 min (0 leve + 36 pesado) | Trofia-UIUX |
| [#146](https://github.com/magnoClovis/nutrition-tracker/pull/146) | 47 min | 46 min (0 leve + 46 pesado) | Trofia-UIUX |
| [#148](https://github.com/magnoClovis/nutrition-tracker/pull/148) | 1 h 22 min | 27 min (0 leve + 27 pesado) | Trofia-UIUX |
| [#150](https://github.com/magnoClovis/nutrition-tracker/pull/150) | 9 d 23 h 31 min | 27 min (0 leve + 27 pesado) | Trofia-UIUX |
| [#166](https://github.com/magnoClovis/nutrition-tracker/pull/166) | 3 h 40 min | 31 min (1 leve + 30 pesado) | Trofia-UIUX |
| [#172](https://github.com/magnoClovis/nutrition-tracker/pull/172) | 1 d 1 h 36 min | 32 min (1 leve + 31 pesado) | Trofia-UIUX |
| [#185](https://github.com/magnoClovis/nutrition-tracker/pull/185) | 9 h 24 min | 45 min (1 leve + 44 pesado) | Trofia-UIUX |
| [#187](https://github.com/magnoClovis/nutrition-tracker/pull/187) | 2 h 23 min | 44 min (1 leve + 43 pesado) | Trofia-UIUX |
| [#190](https://github.com/magnoClovis/nutrition-tracker/pull/190) | 1 h 32 min | 62 min (1 leve + 61 pesado) | Trofia-UIUX |
| [#192](https://github.com/magnoClovis/nutrition-tracker/pull/192) | 1 h 1 min | 33 min (1 leve + 32 pesado) | Trofia-UIUX |

## Revisão visual Android · RV-00 a RV-35

Chat: Trofia-UIUX. Sequência aprovada em 17/12/2026. A base auditada é 6a3b0f6. Aprovação do plano não autoriza publicação.

### [RV-WEB] - Sincronizar Android, web móvel e desktop

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** 40 h 53 min 42 s.
- **Minutos de CI:** 86 min 25 s (leve 1 min 19 s, pesado 85 min 06 s)
- **Propósito:** impedir que a revisão avance no celular enquanto o desktop mantém controles e estados antigos.
- **O que se planeja fazer:** publicar o acumulado até RV-10, recuperar as pendências desktop desses mesmos blocos antes do RV-11 e depois validar cada bloco nas duas larguras e nos dois temas antes de avançar.
- **Recursos/arquivos principais envolvidos:** UI_visuals, Matriz-blocos.csv, one-ui.css, telas JS, Chromium, Capacitor Android, CI e GitHub Pages.
- **O que foi feito:** incorporada a main 72b3a3f na branch visual, com 1.660/1.660 unitários locais aprovados. Inventariadas referências e separado o acompanhamento desktop abaixo. A publicação do código existente não comprova a adaptação desktop.
- **PRs/commits relacionados:** PR #362 de 3573bc7 ao merge b0eeff8. RV-10 em 0426494 e 416af75. Publicação web confirmada em 18/12/2026.

#### RV-WEB · Validação proporcional do PR #362 em 18/12/2026

- A prova autenticada RV-10 passou em 2/2. Na CI de 435e046 o legado teve 187 aprovados, 11 falhas e 11 pulados. A etapa Vite ficou sem execução.
- Ajustadas quatro especificações de teste para localizar títulos conforme a largura, selecionar o dia dentro do calendário, encontrar Adicionar na navegação do Diário vazio, abrir a refeição sem acionar a nota, localizar Opções pelo nome acessível e verificar as casas decimais no idioma ativo.
- O primeiro recorte legado deixou três casos pendentes. Os três passaram após o segundo ajuste, com 4 aprovações contando a preparação autenticada. Sem repetição da prova RV-10.

#### Publicação web e CI pós-merge do PR #362

O PR #362 passou em 7a62c85 (50192460729 e 50192460757). Após o merge b0eeff8, a main passou no preflight 50201435226 (26 s) e na CI 50201435211 (61 min 48 s). Em cada execução verde, foram aprovados 1.660 unitários, 48 testes do Worker e 77 de Functions. Playwright legado com 198 aprovados e 11 pulados, Vite com 208 aprovados e 1 pulado. CSP verde.

O Pages publicou o acumulado RV-00 a RV-10 em 18/12/2026 pelo run 50209935632 (2 min 05 s). A página https://magnoclovis.github.io/nutrition-tracker/ e os arquivos index-KTDEUEDC.css e index-DK14ffpi.js responderam HTTP 200 com os marcadores da revisão nos arquivos. Os tempos da main e do Pages ficam fora do total do PR. A revisão desktop avançada permanece aberta em branch separada.

#### Sequência e critérios comuns

1. Preservar capturas anteriores e identificar o mesmo estado nos PNGs e HTML de UI_visuals. Usar handoff e os originais específicos de Diário, Alimentos, Semana e Métricas. Conferir os dois temas separadamente. D1–D7 orientam a composição responsiva. Capturas do produto não substituem o desenho aprovado.
2. Executar na ordem da tabela. Para cada estado da matriz, registrar referência, captura antes/depois, tema, largura, medidas esperadas e observadas e causa no código. Se não existir composição larga aprovada, identificar a adaptação proposta e pedir revisão antes de considerá-la fiel. Não esticar a tela móvel.
3. No Chromium comparar 390, 1023 e 1024 px e desktop a 1280, 1440 e 1920 px. Medir tipografia, cores, raios, alinhamento, intervalos e áreas clicáveis. Conferir PT/EN/ES, teclado, foco, mouse, toque, rolagem, vazios e erros aplicáveis. Corrigir e repetir a comparação afetada antes do próximo bloco.
4. Vincular cada entrega ao SHA, CI e URL publicada. Verificar a página pública em sessão nova e após atualização normal. Registrar separadamente a versão Android instalada e o teste físico nos marcos combinados. Não marcar paridade por build ou merge isolado.

#### Evidência local desktop · 18/12/2026

O PR #362 foi mesclado e publicado na web, com o registro documental do #364 na main (b0a6e4e). A revisão desktop foi integrada pelo PR #365. A validação física desta revisão continua pendente. A prova autenticada da base (2/2) não valida as alterações desktop.

- RV-00 a RV-04 · Em Chromium com componentes isolados e dados simulados, conferidos 1024, 1280, 1440 e 1920 px nos dois temas. A regra anterior de 17 px prevalecia sobre o título. Ajustados título para 24 px, data para 16 px e perfil para 48 px. Em 1440 px, D2 e aplicação têm treino de 117 px, navegação de 58 px e cartões de 121 px. Largura do cartão de 336,5 para 337 px sem a moldura do protótipo. Marcador semanal de 42 × 61 px com raio de 16 px e contraste próprio por tema. Verificação de transição também em 390 e 1023 px.
- RV-05 a RV-08.4 · Linhas de refeição de 72 px, expansão e horário, água, notas, calendário, nutrientes e dose. O resumo agrupa as ações de 48 px e o anel de 82 px. A regra de alinhamento comprimia os botões preenchidos a 179 px em vez de 384 px no recorte de 1440 px. Corrigido e medido novamente. O anel usa o percentual energético real e limita apenas o preenchimento visual.
- RV-09 e RV-10 · Compartilhados os controles do LogSheet, com adaptação centralizada. Exercitadas 24 combinações do menu e 6 da busca em PT/EN/ES com fonte de dados simulada. Em 1280 × 850, bandeja de 640 × 760, busca de 48 px, filtros de 34 px, linha de 78 px e confirmação de 50 px. Seleção de dois itens, revisão e retorno com 393 kcal e 40 g de proteína.
- Validação local · 1.662/1.662 unitários, build Vite de 852 módulos e allowlist de 16 arquivos. Evidências locais em RV-desktop-00-10/index.html, agrupadas por largura e tema. A montagem anterior é indicativa, sem garantia de ordem idêntica ao controlador.
- Primeira comparação · Em 1440 px, o seletor e a semana em linhas próprias deslocavam as refeições de y=445 para y=618. Água e histórico prolongavam a coluna lateral.

#### Segunda conferência desktop · 18/12/2026

- RV-00 a RV-04 · O seletor abre o calendário a partir da data no cabeçalho. A ajuda fica ao lado do perfil e a semana ocupa o centro do painel de treino, entre o estado e os dados de peso e IMC. Nos outros três separadores, a navegação avançava 32 px de cada lado a 1024 px. Agora acompanha o cabeçalho. Conferidas as quatro abas isoladas em 1024, 1280, 1440 e 1920 px, claro e escuro (32 combinações).
- RV-05 a RV-08.4 · Refeições e resumo começam em y=445 a 1440 px, como no D2 sem a moldura, 173 px acima da montagem anterior. A coluna de 944 px mantém a água a 18 px das refeições (y=779) e o histórico de suplementos abaixo. Notas, registro de suplemento, sugestão e análise continuam disponíveis na lateral. A divisão evita que a altura das sugestões empurre a água. A referência e as adaptações funcionais podem ser comparadas em RV-desktop-00-10-revisao-2/index.html, com 48 capturas novas de componentes isolados no Chromium, dados simulados e seis estados por largura e tema.
- RV-09 e RV-10 · O acesso à inclusão parte das refeições. Preservar seleção e retorno da busca, gravação e reabertura em nova sessão. A prova integrada inclui o retorno de foco à data e a posição das duas colunas.
- Validação local após integrar a main · 1.662/1.662 unitários, build Vite de 852 módulos e allowlist de 16 arquivos. Após a execução 50241198811, a prova Vite autenticada de fa6f64a passou em 10/10, incluindo o Diário e a navegação nos dois temas, o registro em sessão independente e a busca. Lock e quatro portas livres ao final.
- RV-08.2 · O selo móvel arredondava 2,05 para 2,0 com toFixed, enquanto a formatação localizada esperava 2,1. Reproduzido nos formatos UMD e ESM antes da correção. A nota agora usa a localidade do app com uma casa visível e duas no nome acessível, preservando o valor gravado. Passaram os 84 contratos unitários do Diário, incluindo PT, EN e ES. Prova complementar Vite em série aprovada em 15/15 (11 casos desktop, 3 móveis e preparação). Incluiu os campos nos dois temas, repetição e desfazer, edição e reabertura da avaliação em PT, EN e ES. Lock e portas liberados.
- RV-04 e RV-05 · A execução 50252347990 do #365 em 1df575c registrou 198 aprovações, 10 casos pulados e uma falha no legado. Ao abrir a configuração de água, generic-dialog.visual.spec.js:117 detectou que toda a grade de métricas recebia cliques. Em one-ui.css, a grade volta a ignorá-los e apenas os cartões recebem eventos. Sem alteração no teste. Passaram os 3 contratos de layout desktop e os 32 cliques nos quatro cartões em 1024, 1280, 1440 e 1920 px, nos dois temas do Chromium isolado. Prova autenticada focalizada no legado desktop aprovada em 2/2 (preparação e diálogos nos dois temas). Lock e portas liberados. A execução 50260459703 confirmou a correção.

#### RV-WEB · Desktop RV-00 a RV-10 · PR #365

- **Chat:** Trofia-UIUX. Merge técnico em 18/12/2026 às 09:58:25 UTC, de 24426ea a 594d55e, integrado em 5e4bdf5. O tempo e a CI abaixo pertencem apenas ao #365, separados do #362 e da main.
- **Tempo decorrido:** 10 h 21 min 11 s
- **Minutos de CI:** 1 h 31 min 00 s (59 s leve + 1 h 30 min 01 s pesado)
- **CI do PR:** preflights 50252347975 e 50260459672, execuções 50252347990 e 50260459703. No SHA final, 1.662 unitários aprovados, 199 aprovações e 10 pulados no legado, Vite 209/209 e CSP aprovado.
- **Após o merge:** preflight 50271326409 aprovado. CI da main 50271326569 em 5e4bdf5 falhou na primeira tentativa com 208/209 Vite. No projeto móvel, metrics-numeric-field.visual.spec.js:56 tentou abrir Métricas antes do teclado. O artefato mostra a tela de login em português, sem a aba. A causa da sessão ausente não foi demonstrada. A validação posterior ocorreu na main `ca19c17` com RV-MET integrado, conforme RV-35.11. O resultado de `5e4bdf5` permanece registrado como falha.

#### Acompanhamento desktop por bloco

A tabela distingue integração técnica e validação física. Os blocos RV-00 a RV-10 entraram pelo #362 e a revisão desktop pelo #365. O #368 integrou RV-MET, RV-11 a RV-34 e as correções do RV-35. Os resultados de cada rodada local, inclusive indicações de que ainda não havia PR naquela data, permanecem como histórico. A integração não comprova paridade visual no Galaxy.

Na Semana, os commits `5565f35`, `63b99a2` e `a2d0cc4` registram a implementação, os ajustes e a verificação de persistência. A rodada de 20/12 cobriu 360, 384, 396 e 1280 px em claro e escuro. O período mantém sete dias anteriores e hoje parcial. O dia em curso fica fora do saldo e das médias até a virada.

| Bloco | Escopo compartilhado | Referência e verificação específica no desktop | Estado |
|---|---|---|---|
| RV-00 | Preservar a versão auditada | D1–D7 · guardar capturas por largura | integrado no #365 |
| RV-01 | Navegação inferior e botão + | D1/D2 · navegação horizontal e ação de adicionar sem sobreposição | integrado no #365 |
| RV-02 | Conteúdo próprio de cada aba | D1 · aba ativa, foco e conteúdo isolado | integrado no #365 |
| RV-03 | Diário · Cabeçalho e semana | D2 · DiaryTimeline, título, semana e seleção | integrado no #365 |
| RV-04 | Diário · Resumo e treino | D2 · alinhamento de metas e treino | integrado no #365 |
| RV-05 | Diário · Água e linha do tempo | D2 · água, cartões e linha do tempo | integrado no #365 |
| RV-06 | Calendário e primeira folha inferior | D6 · calendário ancorado e foco de retorno | integrado no #365 |
| RV-07 | Nutrientes do dia | D6 · nutrientes e rolagem interna | integrado no #365 |
| RV-08 | Dose de suplemento | D6 · DiaryTimelineV3, dose e confirmação | integrado no #365 |
| RV-08.1 | Resumo do Diário | D2 · quebra de texto e altura do resumo | integrado no #365 |
| RV-08.2 | Refeição aberta | D2 · itens e ações coletivas da refeição | integrado no #365 |
| RV-08.3 | Água e notas | D2 · edição e salvamento de notas e água | integrado no #365 |
| RV-08.4 | Rolagem dos nutrientes | D6 · rodapé acessível ao rolar nutrientes | integrado no #365 |
| RV-09 | Adicionar · Menu inicial | D6 · LogSheet, hierarquia e fechamento | integrado no #365 |
| RV-10 | Adicionar · Busca e bandeja | D6 · LogSheet e SearchScreen, resultados e bandeja | integrado no #365 |
| RV-11 | Descrição livre | D6 · LogSheet, campo e envio | integrado no #368 |
| RV-12 | Teclado de quantidade | D6 · teclado físico e quantidade | integrado no #368 |
| RV-13 | Resultado e porção | D6 · ResultCard, porção e confirmação | integrado no #368 |
| RV-14 | Câmera · Enquadramento | D6 · CameraScreen, enquadramento e alternativa sem câmera | integrado no #368 |
| RV-15 | Câmera · Disparo e análise | D6 · CameraScreen, foto e análise | integrado no #368 |
| RV-15 Android | Segunda rodada física | AAB 34 e acompanhamento na versão 35 após Alimentos | ver RV-15.34 e RV-21.35 |
| RV-16 | Alimentos · Estrutura | D3 · FoodsScreen, abas e colunas | integrado no #368 |
| RV-17 | Alimentos · Lista e favoritos | D3 · FoodsScreen, densidade e favoritos | integrado no #368 |
| RV-18 | Alimentos · Busca | D3 · FoodsScreen, filtros e resultados | integrado no #368 |
| RV-19 | Alimentos · Refeições salvas | D3 · FoodsScreen, ações por refeição | integrado no #368 |
| RV-20 | Alimentos · Suplementos | D3 · FoodsScreen, dose e lista | integrado no #368 |
| RV-21 | Alimentos · Categorias | D3 · FoodsScreen, seleção e categorias | integrado no #368 |
| RV-21 Android | Teste interno 35 | Persistência, integração, assinatura e entrega interna | versão 35 entregue em 20/12/2026 |
| RV-22 | Semana · Visão geral | D5 · WeekScreen, período e cartões | integrado no #368 |
| RV-23 | Semana · Gráficos | D5 · WeekScreen, eixos e legendas | integrado no #368 |
| RV-24 | Semana · Comparações e refeições | D5 · WeekScreen, comparação e detalhe | integrado no #368 |
| RV-25 | Métricas · Progresso | D4 · MetricsScreen, progresso e cartões | integrado no #368 |
| RV-26 | Métricas · Composição | D4 · MetricsScreen, distribuição e unidades | integrado no #368 |
| RV-27 | Métricas · Previsão | D4 · MetricsScreen, projeção e legenda | integrado no #368 |
| RV-28 | Métricas · Histórico e relatórios | D4 · MetricsScreen, histórico e exportação | integrado no #368 |
| RV-29 | Pesagem · Inclusão e erro | D4/D6 · entrada, erro e foco | integrado no #368 |
| RV-30 | Pesagem · Medidas e edição | D4/D6 · unidades e edição | integrado no #368 |
| RV-31 | Metas · Perfil | D7 · perfil e campos | integrado no #368 |
| RV-32 | Metas · Seletores | D7/D6 · seletores e teclado | integrado no #368 |
| RV-33 | Metas · Nutrientes | D7 · distribuição e totais | integrado no #368 |
| RV-34 | Metas · Entrada numérica | D7/D6 · precisão e confirmação | integrado no #368 |
| RV-35 | Revisão integrada | D1–D7 · regressão cruzada e conferência da publicação | correções integradas no #368, auditoria física da versão 39 suspensa |

### [RV-00] - Preservar a versão auditada

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar perder os sete commits visuais ou medir uma versão diferente.
- **O que se planeja fazer:** Isolar o commit auditado, conferir a árvore e verificar referências e inventário.
- **Recursos/arquivos principais envolvidos:** Inventario.csv, Matriz-blocos.csv, Trofia-auditoria-integral.pdf, Git e Android.
- **O que foi feito:** Árvore isolada em codex/uiux-revisao-00-01 a partir de 6a3b0f6, sete commits após d087019. Conferidos os hashes das 102 entradas e 90 pares únicos. Reprodução isolada em Chromium a 396 px nos dois temas com o botão em x = 336 px em vez de 198 px no Diário, sem ícones e sem botão nas outras três abas. Dispositivo ausente no ADB, versão instalada não reconfirmada. Plano registrado em d79f045.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Validar os hashes de cada par, a cobertura documental e a reprodução da navegação antes da edição.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-01] - Navegação inferior e botão +

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Liberar o conteúdo coberto pelo botão e identificar cada destino por ícone e legenda.
- **O que se planeja fazer:** Recompor a barra com quatro ícones e legendas, seleção, centro e área de gesto. Tirar o + de cima do conteúdo.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html e PNGs dos dois temas.
- **O que foi feito:** A barra de 72 px usa quatro ícones de 20 px, legenda e ação central de 58 px. O botão deixou de herdar a posição fixa global. O menu foi compartilhado entre abas. Duas falhas iniciais de contrato de desktop foram resolvidas incorporando a regra à seção existente. Validação final com 165 testes focados aprovados, 48 combinações móveis em Chromium isolado e checagem de desktop a 1024 px. Centro em 198 px na largura de 396 px. Faltam prova física no Android e validação integrada. Comparativos locais em Auditoria-integral/RV-01. O Capacitor usa dist e o versionCode versionado é 2, inferior ao 31 auditado. Rever a numeração antes de empacotar.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Abrir as quatro abas, tocar no centro e rolar até o fim. Nenhuma seta, ação ou campo coberto. Fechar a folha e voltar à aba de origem.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-02] - Conteúdo próprio de cada aba

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar que um resumo de outra aba desloque o início da tela.
- **O que se planeja fazer:** Isolar o resumo e a saudação do Diário. Definir o início da rolagem em Alimentos, Semana e Métricas sem refazer seus cartões.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, pantry-screen.js, week-screen.js, metrics-screen.js, one-ui.css, referências DiaryTimeline, FoodsScreen, WeekScreen e MetricsScreen em HTML e PNG nos dois temas.
- **O que foi feito:** No layout móvel, Alimentos, Semana e Métricas abrem com título próprio, sem data, saudação, progresso ou resumo do Diário. O limite inicial passou a coincidir com o de redimensionamento abaixo de 1024 px. Ajuda e configurações permanecem ao lado do título como adaptação funcional. Corrigidos o parâmetro ausente em Métricas e a margem anulada pela cascata na Semana (14 px entre topo e conteúdo). Passaram 222/222 testes focados e 64 cenários no Chromium isolado (4 abas × 2 temas × 8 larguras de 320 a 1024 px), com remontagem, troca, retorno e restauração simulada de rolagem. Regressão RV-01 aprovada nas 48 combinações móveis e em desktop. Comparativos locais em Auditoria-integral/RV-02 com dados sintéticos e área superior simulada de 28 px. A posição de + Novo, o período semanal e os cartões seguem em RV-16, RV-22 e RV-25. Validação integrada pendente, prova física após RV-08.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Abrir cada aba a frio, sair e voltar. Distinguir rolagem preservada de conteúdo indevido. Conferir título, barra de sistema e ajuda.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-03] - Diário · Cabeçalho e semana

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Tornar inequívoco o dia escolhido e recuperar os sete dias visíveis.
- **O que se planeja fazer:** Título, data, avatar, Hoje, semana antes do resumo, desenho do marcador, cor da letra, número e ponto. Preparar o encaixe do treino no resumo.
- **Recursos/arquivos principais envolvidos:** vendor/inter-latin-wght-normal.woff2, diary-screen.js, app-header-navigation.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html e PNGs 4a e 4b nos dois temas.
- **O que foi feito:** No Diário móvel, a data abre o calendário, Hoje só aparece em outra data e a faixa única antecede o resumo. Setas e gesto navegam sem trocar o registro até o toque. O treino permanece acessível uma vez e a composição do cartão fica em RV-04. Comparação local em Auditoria-integral/RV-03. Android após RV-08, integração autenticada e CI pendentes.
- **Comparação visual:** 16 apontamentos em 4a e 4b. Fundo plano, título de 30 px, avatar de 50 px, marcador com raio de 16 px e ponto de 5 px. Inter Latin variável local de @fontsource-variable/inter 5.3.2 com licença OFL no CSS. A 396 px com 40 px de área superior simulada, o marcador do dia 10 começa em y=133 px e ocupa 42 × 61 px rasterizados, como no PNG. Há diferenças subpixel nas letras. Texto e ponto usam #fff sobre #639922 no claro e #0c1a12 sobre #78ab3c no escuro.
- **Implementação:** o seletor móvel não duplica o controle de desktop. O carregador existente lê apenas datas passadas da semana visível para calcular pontos sem abrir o mês. Respostas históricas obsoletas não substituem o dia atual. Dois testes sinalizaram a expansão dos hooks. Contrato ajustado para a semana, os marcadores, o gesto e o efeito de leitura. Os dois percursos de smoke passaram a escolher datas civis, sem alterar esperas ou tentativas.
- **Evidência local:** 301/301 testes focados. Chromium isolado com dados sintéticos e CSS e fonte do build, 168 combinações de 7 larguras entre 320 e 1023 px, 3 idiomas, 2 temas e 4 datas. Validados toque, setas, gesto, dias futuros, calendário, Hoje, avatar, treino e ampliação. No ensaio do gesto, o toque imediato após o deslocamento sintético instantâneo nem sempre abriu o calendário. Com o movimento distribuído por quadros a sequência passou em duas execuções. Revalidar o gesto rápido no aparelho. Auxiliar de seleção histórica exercitado em 396 e 1024 px. Regressão dos 48 cenários móveis de RV-01 e 64 de RV-02. Build Vite com 852 módulos e 16 arquivos permitidos. Não equivale à validação do aplicativo autenticado.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Conferir hoje, dia anterior, futuro e dia de dois dígitos. Sete dias e duas setas visíveis. Mudar data por toque e gesto. O treino continua acessível uma vez.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-04] - Diário · Resumo e treino

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Concentrar o balanço numa só leitura com indicadores alinhados.
- **O que se planeja fazer:** Integrar treino, retirar a saudação duplicada, alinhar os três cartões, unidades e barras. Separar estado histórico e sugestão.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, app-header-navigation.js, nutrition-tracker-controller.js, history-loaders.js, one-ui.css, DiaryTimeline.dc.html e PNGs 4a e 4b nos dois temas.
- **O que foi feito:** Revisados oito apontamentos de 4a e 4b nos dois temas. O resumo móvel reúne treino, proteína, calorias e água sem repetir a saudação. O histórico lê a água da data escolhida. A sugestão só aparece hoje, depois das refeições. Chromium isolado com 288 combinações do resumo e 354/354 testes focados verdes. Android após RV-08.
- **Comparação visual:** em 396 px com 40 px reservados no topo e escala 2, o painel começa em y=228 px, mede 368 × 178 px e tem raio de 26 px. Os três cartões começam em y=297 px, altura de 93 px, raio de 18 px, intervalos de 8 px e barras de 5 px. Interruptor de 46 × 28 px com círculo de 22 px.
- **Evidência local:** UI_visuals/auditoria-device/2026-12-16-atual/Auditoria-integral/RV-04 contém antes, depois, pares e medidas.csv. No recorte de 736 × 356 pixels, coincidência RGB de 94,114% e 93,874% para hoje e de 95,157% e 94,993% para o passado, na ordem claro e escuro. Restam diferenças de rasterização em letras e contornos. Nenhum pixel alterado na área comparada do topo RV-03 nas quatro cenas.
- **Implementação:** o seletor de treino usa a ação existente. O peso continua em Métricas. A leitura diária recupera a água da data selecionada e separa carregamento, indisponibilidade e zero. As barras saturam sem limitar os totais. Corrigidos o encaixe da meta calórica e do treino em espanhol em larguras estreitas e a exibição indevida do resumo ao adicionar alimento.
- **Validação:** Chromium com componentes isolados, CSS e fonte do build e dados sintéticos. Seis larguras de 320 a 768 px, dois temas, três idiomas, fonte de 16 e 20 px, valores zerados, parciais, acima da meta e água indisponível. Conferidos toque e espaço no treino, alteração da meta, detalhes, histórico e volta a Hoje. Regressão de 48 cenários de RV-01, 64 de RV-02 e 168 de RV-03. Build Vite com 852 módulos e 16 arquivos permitidos. Contrato do smoke móvel atualizado, sem executar suíte autenticada ou validação física.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Comparar zero, parcial e excesso. Trocar treino e data, validar totais e conferir que o bloco 03 não se moveu.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-05] - Diário · Água e linha do tempo

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Garantir leitura cronológica e acesso às últimas ações sem sobreposição.
- **O que se planeja fazer:** Gota, saldo, volumes, notas, estado vazio, horários, eixo, refeições e ação de análise. Reservar o acesso ao suplemento.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, history-loaders.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html, DiaryTimelineV3.dc.html e PNGs claro e escuro.
- **O que foi feito:** Refeições, água e suplementos em ordem de horário no Diário móvel, com detalhes expansíveis, estado vazio, notas e análise. As ações ficam acessíveis no fim da rolagem. Chromium isolado com 336 cenários e 360/360 testes focados verdes. Android após RV-08.
- **Referências e medidas:** páginas 8, 26, 297 e 306 da auditoria. Comparação direta da região visível de 4a em 396 × 878 px, escala 2. Água em x=14 e y=418 px, 368 × 112 px, raio de 24 px, gota de 16 px e volumes de 40 px de altura com 6 px de intervalo. Eixo centrado em x=66 px. Primeira refeição em x=84 e y=579 px, 298 × 64 px com raio de 20 px. V3 orientou as ações de sugestão, análise, suplemento e notas. A captura 04-log-supplement-dose mostra uma folha sobreposta e não comprova o rodapé. A folha não foi refeita neste bloco.
- **Resultado:** UI_visuals/auditoria-device/2026-12-16-atual/Auditoria-integral/RV-05 contém antes, depois, pares e medidas.csv. Coincidência RGB no claro e no escuro de 95,117% e 94,921% para água, 89,207% e 93,763% na linha do tempo. Diferenças residuais de tons, rasterização, texto e reticências. Nenhum pixel alterado acima de y=406 px nos dois pares. A garrafa padrão de 750 ml respeita a preferência salva. Não se cria o jantar fictício do protótipo. Notas sem hora aparecem junto à ação. Refeições usam o primeiro horário válido da categoria. Horários ausentes ficam no fim. O histórico móvel recebe registros da data selecionada sem permitir excluir suplementos passados. Dois testes identificaram uma alteração indevida no desktop, revertida antes da validação final.
- **Validação:** Chromium com React isolado, CSS e fonte do build e dados sintéticos. Sete larguras de 320 até 1023 px, três idiomas, fonte de 16 e 20 px, dois temas, dia preenchido, vazio, nomes longos com suplemento e histórico. Conferidos fim da rolagem, alvos de toque, 26 px de área inferior, volumes, detalhes da água, nota da refeição, expansão por teclado, notas, suplemento e análise. Regressão dos blocos 01 a 04. Vite com 852 módulos e 16 arquivos permitidos. Smoke ajustado para expandir a refeição e conferir precisão da nota. Suíte autenticada e aparelho não executados.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Verificar dia vazio e preenchido, nomes longos e último comando. Comprovar que o + não cobre suplemento ou análise.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-06] - Calendário e primeira folha inferior

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir seleção, situação diária e retorno ao dia atual.
- **O que se planeja fazer:** Ajustar moldura, alça, mês, setas, células, indicadores, legenda e Hoje. Validar o comportamento da folha localmente antes de reutilizá-lo.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css, tests/unit/diary-screen.test.js, DiaryTimeline.dc.html e PNGs 03-calendar-month e 04-calendar-jump-to-month.
- **O que foi feito:** Calendário móvel 4c e seletor de mês e ano 4d conferidos nos dois temas. Grade, pontos, legenda, totais, retorno a Hoje e foco validados em Chromium isolado. Passaram 252 verificações de layout e 364/364 testes focados. Android após RV-08.
- **Comparação visual:** páginas 73–75 e 83–85 da auditoria. Antes, a folha mensal tinha 654 px. Em 396 × 878 px, escala 2, com áreas simuladas de 40 e 26 px, a nova folha começa em y=366 px e mede 512 px incluindo a área inferior. Raio superior de 28 px, alça de 38 × 4 px, setas de 44 px, células de 46 px de altura com raio de 14 px e pontos de 5 px. A seleção de mês começa em y=380 px e usa três colunas de cartões de 66 px de altura.
- **Evidência local:** UI_visuals/auditoria-device/2026-12-16-atual/Auditoria-integral/RV-06 contém antes, depois, pares e medidas.csv. Nos recortes das folhas sem a área de sistema, coincidência RGB no claro e no escuro de 97,085% e 96,816% em 4c e 95,309% e 95,029% em 4d. Restam diferenças de texto e rasterização. Em 4d, o rodapé identifica dias com registros. O mês inicial do exemplo não é uma data comprovada do usuário. Meses sem dados carregados mostram traço. Nenhuma consulta anual acrescentada.
- **Validação:** Chromium isolado, dados sintéticos e CSS do build. Três vistas (mês de cinco linhas, seletor e mês de seis linhas) em sete larguras de 320 a 1023 px, três idiomas, dois temas e fontes de 16 e 20 px. Corrigidos o excesso de largura da legenda em português a 320 px e os estilos globais que alteravam células e setas. Testados 31 de agosto na sexta linha, Hoje, ano anterior, virada de dezembro para janeiro, bloqueio futuro, fundo inerte, toque externo, Escape, Tab, Shift+Tab e restauração de foco. Regressão dos blocos 01 a 05. Vite com 852 módulos e 16 arquivos permitidos. Sem suíte autenticada nem validação física.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Abrir mês de seis linhas, selecionar dia anterior e voltar a hoje. Fundo sem interação, foco restaurado e nenhuma aba sobreposta.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-07] - Nutrientes do dia

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Expor o progresso por nutriente e evitar confundir ausência com zero.
- **O que se planeja fazer:** Cabeçalho com data, fechamento independente, agrupamento, barras, subtipos, micronutrientes e explicação de dados ausentes.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css, nutrition-tracker-controller.js, android-back-navigation.js, DiaryTimelineV3.dc.html e PNGs 03-all-nutrients.
- **O que foi feito:** Folha de nutrientes no Diário móvel, com data, fechamento independente, barras, subtipos e distinção entre zero e ausência. Chromium isolado com 252 cenários de layout e 366/366 testes focados verdes. Prova física após RV-08.
- **Comparação visual:** páginas 276–278 e 285–287. Chromium em 396 × 878 px, escala 2, áreas de 40 e 26 px. Folha em y=105, cartões em y=183 e 491 com 364 px de largura, recuo de 14 px nos subtipos, barras de 5 px e fechamento de 40 px. Corrigidas alturas herdadas dos botões e das linhas. Em Auditoria-integral/RV-07, coincidência RGB no recorte da folha até y=852 de 92,497% no claro e 94,494% no escuro. Permanecem diferenças subpixel, fonte e nota ampliada.
- **Dados:** amostra com metas do desenho apenas na comparação. Sem meta de açúcar, o app mostra a quantidade sem proporção. Saturadas conservam o limite existente. Referências de rotulagem para adultos do [anexo XIII, Regulamento UE 1169/2011](https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:32011R1169), sem gravar metas pessoais. O realce abaixo de 50% segue o protótipo. Toque no percentual alterna quantidades. Niacina e fósforo aparecem se informados.
- **Validação:** claro e escuro, três idiomas, sete larguras de 320 a 1023 px, fontes 16 e 20 px, dados completos, vazios e parciais. Testados zero, ausência, 112%, data histórica, Escape, Tab, Shift+Tab, toque externo, foco e retorno. Regressão do resumo e calendário. Vite 852 módulos e 16 arquivos permitidos. Sem autenticação nem aparelho físico.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Abrir com dia vazio e com dados. Verificar legibilidade no escuro, recuos e diferença entre zero e desconhecido.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-08] - Dose de suplemento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Separar tomada, cadastro e análise alimentar.
- **O que se planeja fazer:** Separar registro e cadastro, dose, unidade, hora e última tomada. Reusar só o comportamento já validado da folha.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, nutrition-tracker-controller.js, pantry-screen.js, one-ui.css, android-back-navigation.js, DiaryTimelineV3.dc.html e PNGs 04-log-supplement-dose.
- **O que foi feito:** Folha de doses separada do cadastro, com hora, última tomada, edição da dose, busca em listas longas e unidade UI. Chromium isolado com 336 cenários da folha e 36 do cadastro. Passaram 370 testes focados e 1.636/1.636 unitários em instalação isolada. Próxima revisão no Android antes de RV-09.
- **Prova Android RV-00 a RV-08:** AAB de teste assinada em 17/12/2026 a partir de `89d339c`, versão `0.11.0-beta`, código 32. Teste interno instalado pela Play Store. Prova física em 17/12/2026 com 18 estados em claro e escuro, 36 PNGs distintos e 148 comparações de regiões. Relatório local em UI_visuals/auditoria-device/2026-12-17-v32-RV00-08/Trofia-v32-auditoria-Android.pdf (76 páginas). Configurações restauradas e conferidas. Pendências de revisão incluem avisos na troca de dia, áreas do sistema durante a rolagem, ajuda isolada, detalhes da refeição, água, notas e horário da dose. Comparações parciais identificadas no relatório. Sem alteração do aplicativo. Na data dessa captura, RV-09 ainda não havia começado.
- **Pacote:** `trofia-0.11.0-beta-v32-RV00-08.aab`, SHA-256 `e308f4964f503bacfd1c49c8a4fbbb0a9e44b78df4fa01b30e4ad05e6ae9b520`. Código 32 aplicado somente na cópia isolada. Vite com 852 módulos e 16 arquivos, sincronização Capacitor, Gradle release, verificação de segurança, certificado igual ao da v31 e 16 arquivos web conferidos byte a byte.
- **Comparação visual:** páginas 295–296 e 304–305. Chromium em 396 × 878 px, escala 2, áreas de 40 e 26 px. Folha em y=338, hora com 38 px, linhas de 72 px separadas por 6 px, ícone de 34 px e ação de 44 px. Auditoria-integral/RV-08 contém antes, depois, pares e medidas. Coincidência RGB no recorte y=339–852 de 97,108% no claro e 96,797% no escuro. Restam pequenas diferenças de rasterização e da borda superior. O fundo preserva a rolagem da pessoa.
- **Comportamento:** tocar no nome permite alterar a dose sem mudar o padrão. O botão de dose registra uma vez. Último horário por nome e unidade nos registros diários sem identificador do cadastro. Suplementos homônimos com a mesma unidade são indistinguíveis nesses registros. Cadastro separado abre Alimentos mesmo com busca anterior e permite preencher a dose antes oculta. Adicionada UI, exibida como IU em inglês. Busca a partir de sete itens. A gravação gera apenas os cinco campos aceitos para a entrada diária, sem alterar regras ou persistência.
- **Validação:** claro e escuro, três idiomas, sete larguras de 320 a 1023 px, fontes 16 e 20 px, lista curta, vazia, extensa e nomes longos. Conferidos horário, g, mg, UI, dose decimal, zero bloqueado, toque duplo, cancelamento, notas, histórico e busca. Teste do cadastro em três larguras com salvamento simulado. Corrigidas a referência redundante no controlador e a prioridade de voltar com notas abertas. Regressão dos blocos 04–07. Vite 852 módulos e 16 arquivos permitidos. A instalação compartilhada não tinha jose do Worker nem o patch da câmera. Cópia isolada com as dependências dos arquivos de lock passou a suíte unitária integral. Sem smoke autenticado, gravação remota ou aparelho físico.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Prova de saída:** Cancelar sem alteração e registrar uma vez em dados de teste. Conferir g, mg e UI, retorno e notas.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.

### [RV-00–08 Android] - Revisão após a AAB 32

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Propósito:** corrigir divergências da prova física sem antecipar RV-09.
- **O que se planeja fazer:** validar cada passo em Chromium claro e escuro, antes do próximo. 1. Isolar avisos por data. 2. Resguardar as áreas do sistema. 3. Reposicionar ajuda e ajustar semana e resumo. 4. Rever refeição, água e notas. 5. Refinar calendário, nutrientes e dose. 6. Conferir regressões e separar os blocos futuros. 7. Ajustar tipografia, depois espaçamentos e em seguida horário, movimentação, salvamento e exclusão da refeição inteira com prova por tema.
- **Recursos/arquivos principais envolvidos:** auditoria Android v32 p. 76, DiaryTimeline e DiaryTimelineV3, capturas originais, nutrition-tracker-controller.js, app-header-navigation.js, diary-screen.js, one-ui.css, Playwright e testes unitários.
- **O que foi feito:** avisos restritos a hoje, descarte da fila na troca e marcação somente ao exibir. Proteção fixa dos recuos superior e inferior em rolagem. Tutorial do Diário no menu do perfil, marcador ajustado e atalhos de suplemento e nota entre água e linha do tempo na variante V3 de hoje.
- **Detalhes:** refeição aberta com contagem, macros, avaliação salva por componente e ajuste em gramas sobre rascunho. Edição, mudança de categoria, detalhes, duplicação e remoção usam os fluxos existentes. Água personalizada em folha com passos de 50 ml e opção de atualizar favorito. Notas em folha com confirmação e descarte, sem inventar horário. Calendário marca o mês consultado, preservando a data. Ajuste do corpo rolável de nutrientes e do rótulo Agora na dose.
- **Validação:** Chromium isolado com dados sintéticos, claro e escuro, 168 cenários do cabeçalho, 336 da linha do tempo, 252 do calendário, 252 de nutrientes, 336 de dose e 36 de cadastro. Provas adicionais de fila, rolagem com recuos simulados, edição, nota e água. A prova de fila inicial detectou duplicação, corrigida. Corrigidos também o texto azul na confirmação de água e o campo de nota menor que 130 px. Adaptada a prova local de notas à folha modal. Preflight sem avisos. Depois de instalar a dependência do Worker e aplicar o postinstall de câmera em cópia isolada, 1.642/1.642 unitários e build Vite com 852 módulos e 16 arquivos permitidos. Aviso de tamanho de chunk. Sem suíte autenticada ou CI.
- **Comparação:** evidências locais em UI_visuals/auditoria-device/2026-12-17-v32-RV00-08/Revisao-Chromium. Na largura 396, seleção 42 × 61 e água em y=418. Pixels RGB iguais nos recortes claro/escuro do topo 95,94%/95,81%, água 95,46%/95,28%, calendário 97,07%/96,80%, nutrientes 92,50%/94,49% e dose 96,80%/96,49%. São recortes, sem equivalência geral. V3 fornece o modelo das folhas de água e notas. A captura-base de hoje não contém a faixa V3 de atalhos.
- **Segunda revisão local após 0e03711.** Conferidos o HTML DiaryTimelineV3 e as imagens originais claras e escuras. Ajustadas as iniciais da semana, entrelinhas dos nutrientes, contagem da refeição (12,5 px, peso 400), quantidade, calorias e avaliação. A regra geral de 44 px criava espaços indevidos. O cartão agora usa 4 px entre alimentos, 10 px entre seções, 12 px de recuo e 14 px no rodapé. As ações têm 38 px de altura mínima e intervalo de 6 px.
- **Ações da refeição.** O grupo corresponde a todos os itens da categoria na data mostrada. Alterar horário unifica os horários e invalida a avaliação antiga. Mover preserva identidades e itens do destino. Salvar cria um modelo sem interferir na seleção em edição. Excluir requer confirmação. Uma troca de dia ou de lista descarta a ação anterior. Mantidos o menu individual, a confirmação da quantidade, a avaliação real e a explicação adicional sobre nutrientes. Sem atribuir origem fotográfica a registros sem evidência.
- **Prova da segunda revisão.** Chromium com dados simulados em 168 cenários do cabeçalho, 336 da linha do tempo, 252 do calendário, 252 de nutrientes e 336 de dose. As quatro ações, cancelamento e troca de data passaram em 24 combinações de tema, idioma e largura. A prova de cabeçalho foi corrigida para iniciar com notas fechadas como no app. O primeiro ajuste de nutrientes causou quebra e deslocamento nas linhas inferiores. Comparadas oito entrelinhas e repetida a prova com 0,9875 rem. Unitários 1.644/1.644 e Vite 852 módulos, 16 arquivos permitidos em cópia isolada, com aviso de tamanho de pacote.
- **Evidência local.** UI_visuals/auditoria-device/2026-12-17-v32-RV00-08/Revisao-Chromium-02. Na largura 396, pixels RGB iguais no topo passaram de 95,94% para 96,02% no claro e de 95,81% para 95,87% no escuro. Em nutrientes passaram de 92,50% para 92,80% e de 94,49% para 94,87%. Calendário e dose mantiveram as medidas. Não há percentual global da refeição porque os dados, a avaliação e o estado de edição diferem.
- **Persistência autenticada em 17/12/2026.** Prova local focada em Chromium móvel e Vite de `6b952ad`, serializada após a CI de outra frente. A primeira sessão autenticou, mas não chegou ao Diário. A segunda confirmou o perfil incompleto da conta descartável e aplicou a preparação padrão de tests/smoke/auth.setup.js. Em data histórica vazia, dois itens no almoço e um no jantar. Em contextos novos, sem reutilizar o cache do Diário, confirmados o novo horário dos dois itens, o modelo com dois itens, a transferência dos dois para o jantar preservando o terceiro e a exclusão do grupo. Conferida a limpeza dos registros e do modelo temporário em outro contexto. Lock e portas 8765, 8766, 8775 e 8776 livres. Prova focada, sem suíte integral autenticada nem CI própria.
- **AAB para prova física.** Em 17/12/2026 foi gerada `trofia-0.11.0-beta-v33-RV00-08.aab` a partir do commit `6b952ad` em cópia isolada, com versionCode 33 aplicado apenas nessa cópia. Pacote com.hermegas.trofia, versão 0.11.0-beta, 22.825.230 bytes, SHA-256 `de83d27088ccc2f3a7e3da387b92b7d2ca57ea61ed6e645ca90b6ace05af0af1`. Build Vite com 852 módulos, sync Capacitor, Gradle release e verificações de segurança aprovados. Certificado igual ao da v32 e 16 arquivos web idênticos aos validados.
- **Distribuição interna.** O Play Console confirmou a versão 33 (0.11.0-beta) disponível para testadores internos em 17/12/2026 às 14h20. Notas enviadas em en-US, pt-BR e es-ES. Dois avisos sem bloqueio pela ausência do arquivo de desofuscação e dos símbolos de depuração nativa. Produção inalterada.
- **Prova física da versão 33 em 17/12/2026.** Confirmados no Android o código 33, a versão 0.11.0-beta e o instalador da Play Store. Capturados 18 estados em cada tema, 36 PNGs distintos de 1.440 × 3.120. Relatório local em UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Trofia-v33-auditoria-Android.pdf, com 112 páginas, 200 comparações de regiões e índices Pares.csv, Medidas.csv e Achados.csv. Fontes e capturas verificadas por SHA-256. Pares parciais identificados. Tema claro, Não Perturbe desligado e tela em 30 segundos restaurados e conferidos. Nenhuma escrita em registros de alimentação.
- **Pendências da revisão.** Seleção semanal próxima do modelo nos dois temas. Rever quebra do resumo, visibilidade dos atalhos ao expandir água, borda de Notas e recorte do título ao fim de Nutrientes. Notas permanecem por dia. A prova visual não valida teclado aberto, gestos do sistema ou todas as transições de avisos. Desvios do menu de foto e das demais abas documentados para blocos posteriores. Na data dessa captura, RV-09 ainda não havia começado.
- **PRs/commits relacionados:** #362, merge b0eeff8, e #365 para o desktop.

### [RV-08.1] - Resumo do Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Reduzir o deslocamento das metas na tradução.
- **O que se planeja fazer:** Comparar mensagens curtas e longas e preservar o controle de treino. Comparar claro e escuro no Chromium antes de avançar. Aceitar variações subpixel sem impacto visual.
- **Recursos/arquivos principais envolvidos:** DiaryTimeline 4a e 4b, diary-screen.js, one-ui.css, Playwright e prova física da versão 33.
- **O que foi feito:** Resumo com mensagens em português mais curtas. Em 396 × 878, o cartão passou de 199 para 178 px, como na referência. Texto de 42 para 21 px, sem reduzir a fonte. Chromium em 16 cenários com duas datas e quatro larguras.
- **Evidência local:** `UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Revisao-Chromium-RV08-09/RV-08.1` nos dois temas. Validação física pendente.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **PRs/commits relacionados:** f383b35, b54a2f5. Sem PR desta revisão.

### [RV-08.2] - Refeição aberta

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Aproximar a composição da nota do desenho.
- **O que se planeja fazer:** Compactar a avaliação sem remover componentes, ações ou confirmações. Comparar claro e escuro no Chromium antes de avançar. Aceitar variações subpixel sem impacto visual.
- **Recursos/arquivos principais envolvidos:** DiaryTimelineV3 e 02-meal-detail-expanded, diary-screen.js, one-ui.css, Playwright e prova física da versão 33.
- **O que foi feito:** Nota compacta com decimal localizado. A avaliação aberta passou de 202,22 para 160,11 px. O modelo de 132 px mostra quatro barras. A implementação preserva as seis disponíveis na amostra. Conferidos abertura da nota e ajuste de quantidade no Chromium.
- **Evidência local:** `UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Revisao-Chromium-RV08-09/RV-08.2` nos dois temas. Validação física pendente.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **PRs/commits relacionados:** f383b35, b54a2f5. Sem PR desta revisão.

### [RV-08.3] - Água e notas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar a sobreposição e recuperar o contorno do editor.
- **O que se planeja fazer:** Revelar os atalhos ao expandir e conferir campo e foco. Comparar claro e escuro no Chromium antes de avançar. Aceitar variações subpixel sem impacto visual.
- **Recursos/arquivos principais envolvidos:** DiaryTimelineV3 e estados 07 e 08 da auditoria, diary-screen.js, one-ui.css, Playwright e prova física da versão 33.
- **O que foi feito:** Ao expandir Água, rolar apenas o necessário para exibir as ações acima da navegação. Folga de 11,7 a 12,1 px em seis cenários. Campo de Notas com 130 px, raio de 18 px e borda verde de 1,5 px no CSS, conforme DiaryTimelineV3. Chromium computou 1 px de borda. A referência de Notas é o código, sem PNG idêntico.
- **Evidência local:** `UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Revisao-Chromium-RV08-09/RV-08.3` nos dois temas. Validação física pendente.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **PRs/commits relacionados:** f383b35, b54a2f5. Sem PR desta revisão.

### [RV-08.4] - Rolagem dos nutrientes

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Manter os títulos legíveis.
- **O que se planeja fazer:** Verificar o fim da rolagem sem perder conteúdo nem reduzir a legibilidade. Comparar claro e escuro no Chromium antes de avançar. Aceitar variações subpixel sem impacto visual.
- **Recursos/arquivos principais envolvidos:** 03-all-nutrients, diary-screen.js, one-ui.css, Playwright e prova física da versão 33.
- **O que foi feito:** Fixar o título de cada grupo enquanto o conteúdo rola. Em oito cenários, o texto permanece visível inclusive com 22 px de deslocamento. Regressão no Chromium com 252 combinações de Nutrientes e 336 de suplementos, incluindo interações de retorno.
- **Evidência local:** `UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Revisao-Chromium-RV08-09/RV-08.4` nos dois temas. Validação física pendente.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **PRs/commits relacionados:** f383b35, b54a2f5. Sem PR desta revisão.

### [RV-09] - Adicionar · Menu inicial

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Definir o contexto antes de escolher o método de entrada.
- **O que se planeja fazer:** Destino, horário, foto, ordem dos atalhos, recentes e entrada manual.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, add-screen.js, one-ui.css, LogSheet.dc.html e PNGs dos dois temas.
- **Prova de saída:** Voltar de cada rota com o destino preservado. Conferir com e sem recentes e sem permissão de câmera.
- **O que foi feito:** Menu móvel reorganizado conforme LogSheet.dc.html e 05-add-sheet.png. Contexto de refeição e hora, foto, busca, código de barras, descrição, recentes e entrada manual. Salvas via busca. O editor existente da Despensa permite cadastrar antes de ajustar a porção. Corrigida a interferência de bordas globais. Em 396 × 878, início em 303,44 contra 304 px, foto 364 × 76 e atalhos 116 × 84 px. Testados 72 cenários em PT, EN e ES com e sem recentes. Retorno de cinco rotas, mudança de dia e salvamento com dependências simuladas no Chromium. Permissão negada coberta em unitários.
- **Integração:** nutrition-tracker-controller.js, pantry-screen.js e testes do Diário, controlador, Despensa e menu I4. Validação local de b54a2f5 em claro e escuro, com dados de demonstração. Preflight sem avisos, 1.648/1.648 unitários após aplicar o postinstall da câmera, Vite 852 módulos e 16 arquivos permitidos. Avisos de anotação e tamanho de pacote no build. Pendentes prova autenticada, câmera, teclado e Android físico. Sem nova AAB, push ou CI.
- **Evidência local:** `UI_visuals/auditoria-device/2026-12-17-v33-RV00-08/Revisao-Chromium-RV08-09/RV-09` nos dois temas. Validação física pendente.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **PRs/commits relacionados:** f383b35, b54a2f5. Sem PR desta revisão.
- **Persistência autenticada RV-09 em 17/12/2026.** Após liberação da CI, 2/2 no Vite móvel (autenticação e prova). Repetição pelo menu com destino Almoço e 12h35, leitura em outro contexto com quantidade, calorias e identificador novo. Restauração dos dois dias conferida em contexto independente. Lock e quatro portas livres. Lista de recentes sem corte adicional de oito cartões. 72 cenários locais do menu passaram. A prova de repetição não cobre câmera, aparelho físico ou demais rotas.

### [RV-MET] - Sessão no teste do teclado de Métricas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** separar restauração de sessão da abertura de Métricas. A execução 50271326569 de main passou 208/209 Vite. O snapshot da falha mostra Entrar em português, sem navegação autenticada. Não comprova por que a sessão estava ausente.
- **Recursos e validação:** tests/smoke/metrics-numeric-field.visual.spec.js. Verificar a sessão exposta antes das preferências e antes da navegação após recargas. Manter asserções, limites, Auth e dados intactos. Prova Vite proporcional em série após liberação da CI e dos recursos locais.
- **Evidência local:** em Chromium com sessão simulada inicialmente ausente, o openTracking anterior chamou a navegação com zero abas de Métricas e o corrigido aguardou a restauração e encontrou uma. A prova isola a ordem das ações, sem identificar o motivo da tela de login da CI. Sintaxe válida e preflight sem avisos. Em 18/12/2026, a prova Vite de metrics-numeric-field no commit 2e24cb6 passou 5/5 incluindo configuração, nos projetos móvel e desktop em série. Lock e portas liberados. Preflight sem avisos. Prova original sobre 5e4bdf5. Ausente na main 354981c, a correção entrou via 9566018 e foi integrada pelo #368 em ca19c17.
- **Validação posterior:** a [segunda tentativa da CI da main](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50945767729/attempts/2) em `ca19c17`, descendente de `2e24cb6`, passou em 221/221 casos Vite em 22/12/2026. A espera pela sessão foi validada sem atribuir causa retroativa à falha do #365.
- **PRs/commits relacionados:** #365, 5e4bdf5, 2e24cb6, 9566018 e #368.

### [RV-10] - Adicionar · Busca e bandeja

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Permitir revisar vários itens sem perder seleção.
- **O que se planeja fazer:** Priorizar busca, filtros, resultados, seleção múltipla e revisão. Eliminar seletor repetido.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, add-screen.js, one-ui.css, LogSheet.dc.html e PNGs dos dois temas.
- **Prova de saída:** Passar de zero para dois itens e voltar a zero. Verificar totais e teclado aberto sem registrar por engano.
- **Tempo decorrido:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **Minutos de CI:** ver #362 para a entrega inicial e #365 para o desktop, sem soma por etapa.
- **O que foi feito:** busca móvel, filtros Todos, Salvas e Base de dados, seleção sem gravação, revisão com um seletor de destino e retorno preservando a consulta. O toque no nome abre a porção. O botão de seleção alterna a presença na bandeja. A consulta ao Open Food Facts usa o adaptador existente sem escrever na Despensa.
- **Integração:** nutrition-tracker-controller.js, add-screen.js, one-ui.css, testes unitários e contratos Playwright das rotas de Adicionar. Referências LogSheet.dc.html, 06-add-search-meal-tray.png e 5b-search-tray.png.
- **Comparação local:** em 396 × 878, busca 312 × 48 px, filtros com 34 px de altura, primeira linha em y 211 com 364 × 78 px, ação de revisão com 50 px de altura. Corrigido alinhamento dos nomes à esquerda. Medidas caseiras sem equivalente cadastrado aparecem em gramas. As cores dos marcadores usam os nutrientes disponíveis quando não há categoria definida.
- **Evidência:** 72 cenários no Chromium isolado (seis larguras, duas alturas, três idiomas e dois temas). Seleção 0 → 2 → 0, 393 kcal e 40 g de proteína para dois itens. Enter sem gravação. Altura reduzida simula o espaço do teclado. Respostas externas simuladas. Preflight sem avisos, 1.650/1.650 unitários e Vite com 852 módulos e 16 arquivos permitidos. Avisos de anotação e tamanho de pacote. Pares em `UI_visuals/auditoria-device/2026-12-17-RV10-Chromium`.
- **Pendente:** integração autenticada do RV-10 bloqueada antes do início pela CI 50140411643. Conferir teclado e rolagem no aparelho em rodada física posterior. Sem publicação.
- **PRs/commits relacionados:** a3c9c79 e 0426494, sem PR desta revisão.

### [RV-11] - Descrição livre

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Preservar o rascunho e deixar clara a ação principal.
- **O que se planeja fazer:** Folha própria, retorno, exemplo, sugestões e ação de estimativa.
- **Recursos/arquivos principais envolvidos:** add-screen.js, nutrition-tracker-controller.js, one-ui.css, LogSheet.dc.html, 07-add-describe.png e 5c-describe.png. As duas cópias de LogSheet são idênticas. FlowScreen não contém o formulário de descrição. No desktop aplicar a moldura central do RV-10.
- **Prova de saída:** Testar vazio, preenchido, texto longo e retorno sem perder o rascunho. Conferir os dois temas no Chromium, teclado, sugestões, envio e revisão antes do registro.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** folha de descrição separada do formulário de registro. A seta e Escape devolvem ao menu com o rascunho mantido na sessão. Sugestões acrescentam porção, preparo ou molho. A estimativa abre a revisão, com edição da descrição e sem registro automático. A resposta de um pedido anterior é ignorada após sair. Testes de destino, horário e escolha mantêm as verificações na revisão, com estimativa simulada.
- **Comparação visual:** Chromium isolado com LogSheet, Inter local, texto original em inglês e dados simulados. Em 320, 390, 396, 768, 1024, 1280, 1440 e 1920 px, nos dois temas, os 12 elementos por recorte coincidiram em posição e tamanho com o modelo usado. A altura do campo passou de 100 a 120 px e a fonte de 13 a 16 px com entrelinha de 24 px. Retorno de 44 px, sugestões de 36 px e ação de 52 px. Em 396 px a folha mede 396 × 436 px. A partir de 1024 px a adaptação central de 640 × 366 px segue RV-10, sem alça. Não há arte desktop independente desta folha. Há pequenas diferenças de rasterização nas bordas e sombras. Evidências locais em RV-11/index.html e RV-11/medidas.json.
- **Validação:** 48 combinações isoladas em PT, EN e ES com vazio, preenchido, texto longo, teclado, retorno e envio simulado. 1.666/1.666 unitários após disponibilizar as dependências do Worker e atualizar a contagem de referências do controlador com teste de resposta tardia. Build Vite com 852 módulos e allowlist de 16 arquivos. Pendentes a prova autenticada serial no app integrado e a validação física. Sem publicação.
- **PRs/commits relacionados:** branch codex/rv-11-descricao a partir de 5e4bdf5, sem PR.

### [RV-12] - Teclado de quantidade

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir confirmação do campo e confirmação do registro.
- **O que se planeja fazer:** Acertar visor, formatos das teclas, decimal, apagar e confirmar. Resolver o empilhamento de duas folhas no fluxo de porção.
- **Recursos/arquivos principais envolvidos:** temporal-field.js, meal-result-sheet.js, add-screen.js, nutrition-tracker-controller.js, one-ui.css, tests/smoke/numeric-field.visual.spec.js, SearchScreen.dc.html, ResultCard.dc.html e 5e-quantity-keypad.png nos dois temas.
- **Prova de saída:** Digitar 2,5, apagar e cancelar. Voltar fecha apenas o teclado. Não alterar ainda os campos de Métricas.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Plano de validação:** medir o teclado no Chromium em celular e desktop, conferir entrada física e por toque, cancelamento e retorno à porção sem registrar a refeição.
- **O que foi feito:** teclado modal da porção e dos ingredientes de alimentos salvos. O valor válido já abre destacado. Apagar preserva os dígitos restantes antes da próxima entrada. Vírgula e ponto aceitos. Cancelar, Escape e Voltar preservam a porção. Confirmar edita somente a quantidade. A revisão do restante do resultado pertence ao RV-13. Sem mudança visual em Métricas ou foto.
- **Alinhamento:** a 390 px a folha passou de 485 a 512 px de altura, com margens laterais de 20 px, visor de 86 px, teclas de 50 px com raio de 16 px e confirmação de 48 px com raio de 15 px. A folha de porção compacta ao fundo começa a 30% da altura útil sem segunda camada de escurecimento. A partir de 1024 px, adaptação central de 500 × 502 px sem alça, ocultando a confirmação da refeição. Não há desenho desktop independente para 5e. Até 559 px de altura os espaços diminuem e a rolagem continua disponível.
- **Validação:** Chromium isolado com dados simulados em 320, 390, 396, 768, 1024, 1280, 1440 e 1920 px nos dois temas. Sem divergência nas propriedades medidas dos 20 elementos por cenário. Em 390, 396 e 1280 px os seis recortes coincidiram com o modelo HTML renderizado em Inter, excluídos os quadrados de 28 px nos cantos que mostram o fundo. Evidência local em RV-12/index.html e RV-12/medidas.json. Passaram 18 combinações de edição em PT, EN e ES, inclusive 320 × 480, vazio, casas decimais, toque, teclado, foco, Voltar simulado e Escape com a porção expandida. Preflight sem avisos, 1.666/1.666 unitários, build Vite com 852 módulos e allowlist de 16 arquivos. Pendentes a prova autenticada serial no aplicativo integrado e a conferência física no Android.
- **PRs/commits relacionados:** branch local codex/rv-12-quantidade sobre 86e43cb do RV-11, sem PR ou publicação.

### [RV-13] - Resultado e porção

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Manter origem, porção, ingredientes e totais legíveis na revisão.
- **O que se planeja fazer:** Conferir origem, miniatura, selo, quantidade, quatro nutrientes, ingredientes e destino. Testar separadamente resultado salvo e por foto.
- **Recursos/arquivos principais envolvidos:** meal-result-sheet.js, add-screen.js, image-meal-screen.js, nutrition-tracker-controller.js, temporal-field.js, one-ui.css, ResultCard.dc.html, SearchScreen.dc.html, FlowScreen.dc.html e 5d-portion-review.png e 6e-photo-result.png nos dois temas.
- **Prova de saída:** Conferir três ingredientes, refeição longa e valores ausentes. Validar o recálculo e comparar as duas origens sem trocar os selos.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** revisão de alimento salvo e resultado por foto com cabeçalho fixo, miniatura, selo, origem, porção, quatro cartões, nutrientes adicionais, ingredientes e destino. Alturas compactas de 70% e 68% respectivamente. Área interna rolável, ações secundárias preservadas e confirmação de 48 px. O botão de adicionar alimento salvo leva a porção à bandeja com o destino escolhido. Para foto, o novo ingrediente só entra após nome, peso, kcal e proteína. As hipóteses vêm da estimativa. O teclado RV-12 atende também à foto. Toque e arrasto da alça foram separados após detectar alternância indevida em tela baixa.
- **Comparação local:** 32 cenários de Chromium com dados simulados em inglês, incluindo duas origens, claro e escuro e larguras de 320, 390, 396, 768, 1024, 1280, 1440 e 1920 px. Nas 1.312 comparações dos elementos comuns com o HTML original renderizado, a maior diferença em posição ou tamanho foi 0,015625 px. Não mede a tela de fundo ou ações extras. Sem arte independente de desktop, a moldura central de 640 × 620 px usa a largura do RV-11 e a altura de prévia do ResultCard, limitada à janela. Em telas baixas prioriza espaço útil. As ações auxiliares e o formulário de inclusão são adaptações do aplicativo. Galeria local em RV-13/index.html e RV-13/medidas.json.
- **Validação:** 36 cenários de interação PT, EN e ES com teclado, alteração de porção, destino, expansão e inclusão. O validador real aceitou o ingrediente da foto. Regressão RV-12 em 18 cenários. 16 provas Playwright isoladas em dois formatos com CSS local, sem inicialização autenticada. Dois contratos do controlador foram ajustados para exigir a passagem do destino e a manutenção da bandeja. Resultado final de 1.666/1.666 unitários, build Vite com 852 módulos, allowlist de 16 arquivos, preflight sem avisos e diff sem erros. Pendentes a integração autenticada serial, a persistência e o Android físico.
- **PRs/commits relacionados:** branch local codex/rv-13-resultado sobre 98b1966 do RV-12. Sem PR ou publicação.

### [RV-14] - Câmera · Enquadramento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar obstruir a cena e recuperar acessos laterais.
- **O que se planeja fazer:** Prévia, foco, fechar, flash, galeria, obturador e leitor. Distinguir guias de interface das anotações do protótipo.
- **Recursos/arquivos principais envolvidos:** image-meal-screen.js, nutrition-tracker-controller.js, one-ui.css, CameraScreen.dc.html, LogSheet.dc.html e PNGs dos dois temas.
- **Prova de saída:** No Android real, alternar flash, cancelar e voltar. Conferir fundos claros e escuros, com e sem permissão.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Implementação local:** moldura transparente com raio de 30 px, duas saídas distintas, flash de 46 px de altura, atalhos laterais de 54 px e obturador de 80 px com centro de 56 px. A galeria aguarda a parada da prévia. O leitor aguarda o encerramento do reconhecimento. Tab e Shift+Tab circulam no diálogo e Escape cancela a câmera. Entrada e recuperação reutilizam o seletor do sistema na web e o desenho do ícone de LogSheet.
- **Comparação local:** 6a e 6b, HTML original renderizado em inglês sem as anotações, claro e escuro, flash ligado e desligado, larguras de 320, 390, 396, 768, 1024, 1280, 1440 e 1920 px. Para 396 × 780, a prévia passou de 372 × 514,8 em (12, 74,6) para 368 × 516 em (14, 88). Maior diferença entre modelo e implementação nas posições e dimensões dos dez elementos em 32 combinações de Chromium de 0,0078125 px CSS. Medida geométrica com cena simulada, sem aferição do sensor, do fundo externo uniforme ou dos pixels do raio vetorial. Desktop adaptado em coluna central de 640 px por falta de arte independente. A prévia simulada no desktop não substitui o seletor de arquivos real. Galeria RV-14/index.html e RV-14/medidas.json.
- **Validação:** corrigidas as máscaras dos cantos, a largura do flash e a interferência da regra desktop na altura mínima. 24 cenários simulados de interação PT, EN e ES com áreas reservadas, retrato e paisagem, teclado, ações, ausência de flash e recuperação. 16 provas visuais Playwright isoladas com CSS local nos dois temas, 1.668/1.668 unitários, build Vite de 852 módulos, allowlist de 16 arquivos e preflight sem avisos. Pendentes a integração autenticada serial e a prova física do marco RV-15 Android.
- **PRs/commits relacionados:** branch local codex/rv-14-camera sobre e65b667 do RV-13. Sem PR ou publicação.

### [RV-15] - Câmera · Disparo e análise

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Dar retorno de processamento correspondente ao estado real.
- **O que se planeja fazer:** Separar feedback de toque, captura, processamento e cancelamento. Preservar a imagem e a informação de progresso verdadeira.
- **Recursos/arquivos principais envolvidos:** image-meal-screen.js, image-meal-analysis-screen.js, one-ui.css, FlowScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Comparar antes, durante e depois do toque. Cancelar sem resultado tardio. Conferir novamente o resultado do bloco 13.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Implementação local:** CameraScreen 6c mantém a moldura, reduz a prévia para 95,5%, sobrepõe branco a 28% e reduz o obturador para 72 px com centro de 36 px. A imagem congelada mantém o mesmo retângulo. FlowScreen 6d usa foto sem desfoque, anel de 60 px, três barras de 22 × 4 px e Cancelar a 34 px da base útil. Botão visível de 46 px com área de toque ampliada. O movimento reduzido mantém a indicação sem animação. Texto e barras não representam progresso mensurado do servidor.
- **Comparação local:** 32 cenários de Chromium com cena simulada, claro e escuro, 320, 390, 396, 768, 1024, 1280, 1440 e 1920 px. Modelos originais sem anotações, com coluna de 640 px na prévia desktop adaptada e foto de análise em tela cheia. Em 1.088 medidas de posição e tamanho, maior divergência de 1,71875 px na largura do texto em inglês por manter a mensagem do aplicativo. Nos demais elementos o máximo foi 0,0078125 px CSS. Não mede conteúdo da foto, antialiasing ou hardware. Galeria RV-15/index.html e RV-15/medidas.json.
- **Validação:** corrigidas a área de toque de Cancelar e as transições residuais do centro e da camada branca. 24 cenários PT, EN e ES com áreas reservadas, captura, congelamento, cancelamento e texto até 200%. 16 provas Playwright isoladas com CSS local. A captura auxiliar da regressão RV-13 excedeu o tempo na estabilização do elemento. Sem repetir a exportação de imagens, 36 cenários funcionais passaram. 1.668/1.668 unitários, incluindo descarte de resposta tardia, build Vite de 852 módulos, allowlist de 16 arquivos e preflight sem avisos. Pendentes integração autenticada serial e prova física RV-15 Android.
- **PRs/commits relacionados:** branch local codex/rv-15-analise sobre 27291be do RV-14. Sem PR ou publicação.

### [RV-15 Android] - Segunda rodada física antes de Alimentos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** conferir no Android real as correções posteriores à versão 33 e todo o fluxo de inclusão na rodada física.
- **O que se planeja fazer:** após RV-15 e validações integradas, gerar AAB assinada de teste interno, confirmar versão instalada e commit, repetir a conferência do Diário com RV-08.1 a RV-08.4 e capturar os estados RV-09 a RV-15 em claro e escuro. Verificar teclado, gestos, gravação e reabertura, câmera com e sem permissão, flash, cancelamento, galeria, leitor e resultado. Organizar por tela, estado e tema. Registrar impedimentos e restaurar e conferir as configurações originais do aparelho ao terminar.
- **Recursos/arquivos principais envolvidos:** Android USB, ADB, Play Console interno, referências originais, auditoria da versão 33, capturas e novo relatório comparativo com medidas, causas e correções.
- **Prova de saída:** corrigir e revalidar as divergências da rodada no Chromium e no aparelho na AAB 35. Registrar pendências sem presumir equivalência entre navegador e hardware.
- **Preparação do teste interno:** release isolada codex/rv34-release sobre e951207 (RV-15), com versionCode 34 e versionName 0.11.0-beta. Versão anterior 33 confirmada no Play Console em 18/12/2026. A autorização abrange apenas a faixa interna do Trofia. Build local adaebce. A configuração pública do build web foi repassada ao processo Gradle após o bloqueio inicial. Ambos os verificadores de release passaram, a assinatura corresponde à da versão 33 e os 16 arquivos conferem com o dist validado. SHA-256 conferido após cópia de trofia-0.11.0-beta-v34-RV00-15.aab para Downloads, 8983E00F4F2AC47149EA38A8FC3EFA555EDA62575A74E76DA8510E79917C234B.
- **Validação integrada:** 45/45 no recorte Vite serial do e951207, projetos móvel e desktop. Lock e portas liberados. As provas anteriores de RV-11 (13/13) e RV-MET (5/5, somente teste em branch independente) não foram somadas.
- **Publicação:** em 18/12/2026 às 13h37 de Madri, o Play Console confirmou a versão 34 (0.11.0-beta) disponível para testadores internos do Trofia com notas en-US, pt-BR e es-ES. Dois avisos sobre ausência de arquivo de desofuscação e de símbolos de depuração nativos. Produção inalterada.
- **Prova física de 18/12/2026 (parcial):** SM-S938B, versão 34 (0.11.0-beta) instalada por com.android.vending. Em conta descartável, 33 estados pareados e uma captura extra no escuro. Capturas e relatório locais em UI_visuals/auditoria-device/2026-12-18-v34-RV00-15, fora do Git. O teste de 100 g persistiu após reabrir o processo e foi removido. Verificados toques, rolagem, teclado, câmera, flash, cancelamento da galeria e abertura e parada do leitor. Sem prova de sincronização entre dispositivos, decodificação de produto ou seleção de mídia. Sem alimento disponível para o disparo, análise e resultado por foto. Nenhuma foto enviada.
- **Impedimentos observados na versão 34:** duas falhas fatais com acesso ao serviço negado por AppOps e permissão ainda concedida. CameraActivity.onResume chama Camera.open na linha 332 do plugin e recebeu RuntimeException. Na recusa comum a mensagem apareceu parcialmente fora da área visível nos dois temas. O atalho de foto abre formulário intermediário. A bandeja de busca usa revisão e teclado distintos da porção individual. Corrigir falha nativa e recuperação primeiro, depois entrada e revisão. Revalidar no Chromium e Android. Não considerar o marco concluído.
- **Liberação às 13h53 de Madri:** saída confirmada, app fechado e ADB encerrado. Restaurados e conferidos tema claro, timeout 30 s, manter tela ligada 0, Não Perturbe 0, rotação e orientação 0, sincronização original dos perfis e câmera concedida em primeiro plano. Sem novo CI nesta auditoria.
- **PRs/commits relacionados:** e951207 e preparação da versão 34. Esta linha integra o #368.

### [RV-15.34.0] - Isolamento das avaliações

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Impedir resíduos no Diário.
- **O que se planeja fazer:** Isolar a matriz de idiomas e provar restauração inclusive em falha.
- **Recursos/arquivos principais envolvidos:** authenticated-flows, Playwright.
- **O que foi feito:** Quatro testes de refeição registram a restauração antes da primeira alteração de dados. Na conta descartável, foram removidos 13 registros sintéticos de refeição e um alimento de teste. A leitura de 10 datas não encontrou resíduos das quatro famílias verificadas. Identificação exigiu prefixos e carimbos compatíveis de nome e ID, além de correspondência do snapshot para refeições. A página que escreveu é fechada antes de restaurar Diário, Despensa, idioma e tutoriais em página autenticada separada. A primeira verificação detectou disputa com a gravação tardia de hidratação. A restauração passou a respeitar a janela de hidratação usada na preparação e reler os valores após recarga. Em execução local específica com fechamento antecipado da página após preparar a Despensa, a verificação de restauração passou nos dois projetos. Isso não cobre interrupção forçada do processo inteiro ou falta de conexão. A última execução autenticada da matriz PT/EN/ES e inspeção da conta passou em 5/5, incluindo preparação. Lock e portas liberados.
- **PRs/commits relacionados:** base de desenvolvimento e951207, auditoria 716f9f5. Alterações locais em codex/rv34-ajustes, sem PR.

### [RV-15.34.1] - Falha de abertura e recuperação

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Impedir encerramento do app.
- **O que se planeja fazer:** Proteger abertura nativa e trazer aviso e saídas para a área visível.
- **Recursos/arquivos principais envolvidos:** plugin camera-preview, image-meal-screen.
- **O que foi feito:** O plugin Android rejeita a abertura quando o serviço recusa Camera.open. A recuperação mostra aviso e alternativas sem recentes ou formulário à frente. Compilação Java de depuração aprovada. Contraprova física pendente. Aplicação idempotente em scripts/patch-camera-preview-android.js. A exceção em onResume é comunicada à chamada de início, permitindo a liberação pelo adaptador. No Chromium, o aviso de permissão recusada e o de câmera indisponível, galeria e código ficaram visíveis em 36 combinações de erro, tema, largura e idioma. Falhas simuladas não equivalem à recusa de AppOps no Galaxy.
- **PRs/commits relacionados:** base de desenvolvimento e951207, auditoria 716f9f5. Alterações locais em codex/rv34-ajustes, sem PR.

### [RV-15.34.2] - Atalho de foto

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar formulário intermediário.
- **O que se planeja fazer:** Ir ao visor por toque explícito e validar retorno.
- **Recursos/arquivos principais envolvidos:** Diário, controlador e câmera.
- **O que foi feito:** O atalho de foto solicita o visor diretamente quando o adaptador nativo está disponível. O navegador apresenta as opções de foto e galeria sem abrir automaticamente o seletor de arquivos. CameraScreen.dc.html em claro e escuro, repouso e flash em oito larguras de 320 a 1920 px, com adaptação desktop de 640 px. Em 320 pares de elementos, a maior diferença geométrica foi 0,0078125 px no eixo horizontal da legenda. Os estilos herdados de fonte e cor divergiram nos círculos sem texto do disparador, com borda interna de largura zero. A galeria usa IMG na própria referência. O teste autenticado verifica o botão de captura na área visível sem seletor de modos, cabeçalho de registro ou recentes.
- **PRs/commits relacionados:** base de desenvolvimento e951207, auditoria 716f9f5. Alterações locais em codex/rv34-ajustes, sem PR.

### [RV-15.34.3] - Revisão e acabamento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar caminhos de edição divergentes.
- **O que se planeja fazer:** Conferir porção individual e lote, quantidade, espaços e ações nos dois temas.
- **Recursos/arquivos principais envolvidos:** add-screen, meal-result-sheet, Diário e referências.
- **O que foi feito:** A bandeja usa o teclado de quantidade compartilhado e preserva destino, horário, avaliação e modelo. No Diário móvel, várias notas passam a exibir contagem e botões individuais. Uma nota mantém o painel detalhado. SearchScreen.dc.html com adaptação desktop centralizada de 500 px. Em 16 combinações de tema e largura, 320 pares de elementos do teclado coincidiram nos atributos medidos. Corrigido excesso horizontal de 2 px no cabeçalho. Cancelamento e confirmação com recálculo foram exercitados no Chromium autenticado. O toque no nome mantém a porção individual. Revisar continua a permitir edição de lote inclusive com um item. DiaryTimeline.dc.html, linhas 112 a 123, orienta a apresentação de uma nota. Para várias notas o contador é adaptação, sem média inventada. Em 60 cenários móveis com uma ou seis notas, nomes longos, três idiomas e dois temas, conferidos acesso individual, abertura do horário e cancelamento de exclusão. Em 396 px o cabeçalho mediu 64 px nos dois casos e as seis notas ocuparam 94 px. Na primeira rodada ficaram sob revisão a apresentação do lote de um item e os detalhes da auditoria sem equivalência direta. A cópia isolada da release teve duas falhas por versionCode 34 e presença do arquivo local de assinatura. Na base de desenvolvimento e951207 sem material de assinatura, preflight com 0 avisos e 1.674/1.674 unitários aprovados, sem alterar esses contratos.
- **PRs/commits relacionados:** base de desenvolvimento e951207, auditoria 716f9f5, primeira rodada 4a3f7bc. Alterações locais em codex/rv34-ajustes, sem PR.
- **Segunda rodada local de 18/12/2026.** A revisão de um alimento exibe porção ajustável e quatro indicadores. O lote mantém edição por item. Retirar o último alimento preserva cabeçalho e retorno à busca. Ajustados nomes e ações das refeições salvas, espaço para energia no Diário, setas e rótulos do menu, fundo da descrição e prioridade do leitor na entrada por código. Mantidos horário, destino, modelo e digitação manual.
- **Validação local.** Chromium móvel e desktop nos temas claro e escuro, 48 cenários de revisão individual e lote e 24 de revisão vazia em PT/EN/ES. Recorte Vite autenticado com 11 aprovações incluindo preparação, lock e quatro portas liberados. O ajuste posterior do cabeçalho vazio foi conferido no Chromium e nos unitários. Total de 1.678/1.678 unitários e preflight sem avisos. Sem publicação. A contraprova no aparelho pertence ao RV-15.34.4.

### [RV-15.34.4] - Contraprova física

- **Replanejamento aprovado em 19/12/2026.** Reunir as correções da versão 34 e a rodada de Alimentos (RV-16 a RV-21) na AAB 35 de teste interno. Cada bloco mantém sua validação própria no Chromium móvel e desktop nos dois temas. A contraprova no Galaxy passa para depois de Alimentos. A recuperação da câmera só pode ser considerada resolvida após testar a recusa do serviço sem encerramento do app no aparelho.

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Validar o caminho integrado na AAB 35.
- **O que se planeja fazer:** Conferir bloqueio, cancelamento e resultado com alimento autorizado no Galaxy.
- **Recursos/arquivos principais envolvidos:** Chromium, Android e Play interno.
- **PRs/commits relacionados:** f1246fb, bab4a21 e f1014c7. A auditoria integrada está em RV-21.35, sem validação integral da câmera com alimento.

### [RV-16] - Alimentos · Estrutura

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Manter acessíveis todas as categorias de navegação em português.
- **O que se planeja fazer:** Ajustar título, contagens, Novo, lupa, leitor, abas e filtros. Preservar espaço dos nomes em português. Comparar com os originais claros e escuros no Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, pantry-screen.js, one-ui.css, FoodsScreen.dc.html, PNGs dos dois temas e d3-alimentos-desktop.html.
- **Prova de saída:** Percorrer abas e filtros até o último. Testar contagens grandes e ampliação de texto sem perder o filtro.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** estrutura móvel com título, contagens, Novo, lupa, leitor, quatro abas e filtros. Desktop D3 com resumo, navegação, barra de ações e colunas de prévias reais. Preservados tutorial, configurações e acesso às quatro abas. O filtro oculto deixa de restringir a busca e volta selecionado ao limpar.
- **Validação local:** 120 combinações no Chromium com componentes reais e dados simulados em PT, EN e ES, temas claro e escuro, fontes de 16 e 20 px. Mais 24 verificações de busca com filtro oculto. 1.684/1.684 unitários, build Vite de 852 módulos e allowlist de 16 arquivos, preflight sem avisos. Sem execução autenticada, publicação ou validação física nesta etapa.

#### RV-16 · Medidas de 19/12/2026

- **Celular.** Comparados os estados 01 e 02 do pacote trofia-foods-tabs-categories. Em 396 px, a busca mede 368 × 50 em (14, 80,09), o leitor 40 × 40, as abas 368 × 48 em (14, 142,09) e os filtros têm 36 de altura em y 200,09. No PNG a 2×, os inícios verticais equivalem a 80, 142 e 200. O cabeçalho conserva ajuda e configurações e o texto de busca tem mais contraste no escuro. As abas rolam quando o idioma ou a ampliação excedem a largura disponível.
- **Desktop.** Removido o limite antigo de 640 px da área principal de Alimentos. D3 renderizado sem moldura, reservando 16 px para os ícones externos. Em 1440 px, resumo em (28, 95) de 1384 × 98, navegação em y 207 de 1384 × 58 e busca em y 283 de 1003,22 × 50. Colunas de 932,72 e 433,28 separadas por 18 px. A 1920 px, terceira coluna de 337,39 para suplementos. Em 1024 px foi usada a grade de 1280 ajustada à largura. Posições e dimensões dos controles principais conferidas nos dois temas. A coluna de lista mantém abas e filtros adicionais, sua altura e o desenho das linhas pertencem ao RV-17.
- **Interações.** Larguras 320, 360, 390, 396, 768, 1023, 1024, 1280, 1440 e 1920. Conferidos contagens com cinco dígitos, retorno da busca, troca de aba por teclado, acesso ao último filtro, abertura do editor, entrada pelo código e vazio. Os atalhos laterais encaminham ao formulário existente, sem enviar dados automaticamente. Corrigidos o título quebrado a 320 px com fonte ampliada, o deslocamento de 1 px no desktop e os 8 px excedentes das ações. Evidências locais em RV-16/index.html, results.json e D3.json. A coluna principal tem registro de posição e largura pelo início das abas. As alturas de lista e abas não são comparáveis.
- **PRs/commits relacionados:** base local 6fe74ef, branch codex/rv34-ajustes, sem PR do RV-16.

### [RV-17] - Alimentos · Lista e favoritos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Recuperar densidade e separar consulta de edição destrutiva.
- **O que se planeja fazer:** Densidade, estrela, macros, expansão, porção, estado vazio e separação das ações destrutivas. Validar o registro e a opção de desfazer, com comparação no Chromium móvel e desktop nos temas claro e escuro.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs dos dois temas e D3 desktop.
- **Prova de saída:** Favoritar, abrir, alterar porção e cancelar sem mudar o cadastro. Conferir antes e depois com lista preenchida.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Implementação local.** Lista com uma expansão por vez, favoritos, origem, porção temporária e macros. Fechar descarta a porção. Exclusão confirmada com opção de desfazer. Registro no dia exibido pelo serviço do Diário, com desfazer por ID. O aviso mantém os 8 s do Diário para permitir a ação. A ordenação considera apenas dias em memória e desempata pelo nome. Cadastros sem porção usam 100 g, 100 ml ou 1 unidade.
- **Decisões de adaptação.** Refeição sugerida pela hora local, com café a partir das 5h, almoço às 11h, café da tarde às 15h, jantar às 18h e ceia das 22h às 5h. Ícones desktop aproximados por categoria e macros. Nutrientes adicionais ficam em detalhes. No desktop as abas e os filtros de RV-16 deslocam a lista 112 px abaixo do D3.
- **Chromium local.** Componentes reais com dados isolados dos 14 alimentos do protótipo, 360, 396, 412, 1024, 1280, 1440 e 1920 px, claro e escuro, 70 capturas. Em 396 px o cartão começa em (14, 280,1), mede 368 × 60 px recolhido e 368 × 299 px aberto. Porção 56 px, comandos 36 px, ações 38 px, registro 48 px e aviso 364 × 52 px. D3 com linha de 72 px, ícone de 44 px e edição de 40 px, diferença de largura até 0,04 px nas medidas arredondadas. Persistem variações visuais de peso da fonte no escuro. Evidência local em RV-17/index.html, measurements.json e D3.json na pasta de visualizações da frente.
- **Verificação.** Preflight sem avisos, 1.690/1.690 unitários, build Vite com 852 módulos e 16 arquivos permitidos. Testes isolados de falha de gravação, duplo clique, desfazer preservando entradas posteriores, confirmação, cancelamento e favoritos. Persistência autenticada e reabertura em dispositivo ainda sem contraprova nesta rodada. Sem PR, CI ou publicação deste bloco. AAB 35 e Galaxy após RV-21.

### [RV-18] - Alimentos · Busca

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir dados próprios, externos e falha de consulta.
- **O que se planeja fazer:** Busca local imediata de alimentos e refeições, base externa, expansão, salvar, limpar, distinguir espera, vazio e falha. Comparar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, open-food-facts.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 11–13 e D3.
- **Prova de saída:** Comparar resultado local e externo, zero real e erro de rede. Não confundir indisponibilidade com lista vazia.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Busca imediata em alimentos e refeições, sem distinção de acentos, priorizando nome exato, prefixo e trecho. Consulta separada ao Open Food Facts após 250 ms e a partir de dois caracteres. Respostas antigas são descartadas. Limpar mantém a aba e o filtro. Expansão da base com porção, registro e cópia única por ID externo, sem editar ou excluir a origem. A estrela de um resultado externo ainda não salvo vale para a consulta e passa à biblioteca ao salvar. Falha de rede ou resposta inválida permite nova consulta manual e não informa zero resultados.
- **Comparação local:** FoodsScreen 11–13 a 396 px, campo 368 × 50 px, primeira linha local em y 176,1 e externa em y 346,1 após corrigir margem excedente de 2 px. Cartão externo aberto 368 × 299 px. Entre 2,45% e 3,74% dos pixels do recorte de 368 × 640 px diferiram mais de 16 níveis em algum canal RGB, com diferenças visíveis na renderização de texto e bordas. D3 define a tela base, sem estado de busca aberta. Adaptação com biblioteca à esquerda e base à direita. Campo de 50 px, raio de 18 px e diferença de largura inferior a 0,05 px nas quatro larguras desktop em ambos os temas.
- **Validação:** Chromium isolado com os componentes do app e dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, claro e escuro, 70 capturas em RV-18/index.html na pasta de visualizações da frente. Prova adicional com o cliente real e HTTP simulado em 390 e 1280 px nos dois temas, passando por 503, nova consulta vazia e produto válido. Contrato i8-pantry-shell.visual.spec.js atualizado para distinguir 503 de lista vazia. Preflight sem avisos, 1.694/1.694 unitários e build Vite com 852 módulos e 16 arquivos permitidos. Sem teste autenticado, gravação em conta, consulta ao serviço ao vivo, PR ou publicação. Contraprova física programada no planejamento após RV-21.

### [RV-19] - Alimentos · Refeições salvas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Recalcular múltiplas porções sem modificar a receita salva.
- **O que se planeja fazer:** Resumo, selo de quantidade, expansão, multiplicador, ingredientes, edição, registro e cancelamento. Validar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, saved-meal-card.js, nutrition-tracker-controller.js, food-entry.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 05–06 e D3.
- **Prova de saída:** Duplicar porção, cancelar e conferir valores originais. Testar nome longo e comandos de edição.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Cartões na aba e na busca, selo de itens, favorito preservado na edição, multiplicador inteiro e recálculo antes do arredondamento. Fechar descarta o multiplicador. Registro pelos ingredientes com desfazer por ID e exclusão confirmada com restauração. O editor trabalha com a receita de uma porção, bloqueia quantidade inválida e recalcula valores antigos sem fotografia nutricional usando a quantidade original.
- **Comparação visual:** FoodsScreen 05 e 06 nos dois temas a 396 px. Cartão de 368 × 60 px em x 14 e y 234,1, contra y 234 no desenho. Aberto mede 368 × 299 px. Porção 56 px e botão 48 px. Entre 2,06% e 3,94% dos pixels do recorte de 368 × 578 px diferiram mais de 16 níveis em algum canal RGB, incluindo texto e contornos. O D3 traz uma prévia lateral. A aba completa adapta os estados móveis à largura do painel com resumo dos ingredientes, mesma posição horizontal inicial e altura de linha de 72 px da lista principal do D3. Editor adaptado sem desenho específico.
- **Validação local:** Chromium com os componentes do app e dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, ambos os temas. 98 capturas em RV-19/index.html na pasta de visualizações da frente. Duplicar 642 kcal exibiu 1.284 kcal e reabrir restaurou 642 kcal. Conferidos nome longo, lista vazia, favorito, seleção de ingrediente, quantidade inválida e cancelamento. Busca e troca para um resultado externo também exercitadas em 390 e 1280 px. Preflight sem avisos, 1.700/1.700 unitários e build Vite com 852 módulos e 16 arquivos permitidos. Persistência simulada em memória, sem prova autenticada, PR, CI ou publicação. AAB 35 e validação no Galaxy previstas depois do RV-21.

### [RV-20] - Alimentos · Suplementos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir dose prevista de dose tomada.
- **O que se planeja fazer:** Cartão por item, dose, unidade, última tomada e acesso ao detalhe e registro pelo fluxo do Diário. Validar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 07–08 e D3.
- **Prova de saída:** Conferir nunca tomado, hoje e ontem. Cruzar com a informação de registro do bloco 08.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação b15eee0.
- **O que foi feito:** Cartões com dose padrão, unidade localizada, último registro e detalhe. Multiplicador de doses inteiras, total no botão e registro de hoje pelo mesmo logSupp do Diário (RV-08), inclusive com indicação de hoje se o Diário estiver em outra data. Favoritar, editar sem duplicar o item e excluir com confirmação e desfazer. O log diário não guarda ID de catálogo. Nome e unidade repetidos exibem histórico ambíguo. A consulta cobre hoje e até sete datas anteriores indexadas, com leitura compatível e indicação de histórico parcial se faltarem dados ou houver erro. Nunca tomado só aparece sem correspondência após cobrir o índice disponível.
- **Comparação visual:** FoodsScreen 07 e 08, claro e escuro, a 396 px. Cartão de 368 × 60 px em x 14 e y 234,1 contra y 234 no modelo. Aberto mede 368 × 299 px. Seletor de 56 px e botão de 48 px. No recorte 368 × 578 px a partir de (14,142), diferença acima de 16 níveis em algum canal RGB em 4,08% e 2,44% dos pixels no claro e 1,90% e 2,59% no escuro (lista e detalhe). Preservados cadastro abaixo da lista e ajuda e ajustes no cabeçalho. D3 tem prévia, sem desenho específico da aba completa. Adaptação com linha de 72 px, ícone de 44 px e detalhe no painel principal.
- **Validação local:** Chromium com dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, ambos os temas. 98 capturas em RV-20/index.html na pasta de visualizações da frente. Hoje, ontem, quinta-feira, nunca tomado, nome longo, lista vazia, favorito, edição, troca de unidade, cancelamento e 5 g para 10 g com atualização do horário em memória. Unidades UI e IU equivalentes na consulta. Preflight sem avisos, 1.706/1.706 unitários, build Vite com 852 módulos e 16 arquivos permitidos. Sem prova autenticada, PR, CI ou publicação. AAB 35 e validação no Galaxy previstas depois do RV-21.

### [RV-21] - Alimentos · Categorias

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Organizar famílias sem ocultar nomes e quantidades.
- **O que se planeja fazer:** Grade, cores por família, retorno com foco e rolagem, total, lista por uso, cadastro e edição de categoria. Conferir no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 09–10 e D3.
- **Prova de saída:** Conferir uma, duas e sete categorias. Verificar alinhamento e restauração da rolagem.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 0f77f12.
- **O que foi feito:** Grade em três colunas com cores por família e contagem localizada. Cartões por frequência de uso, expansão, edição e registro pela mesma lista de Alimentos. A volta restaura foco e rolagem. Cadastro manual, leitura de código de barras e edição oferecem a categoria. Nomes personalizados continuam disponíveis e itens antigos sem metadados aparecem em Sem categoria.
- **Comparação visual:** FoodsScreen 09–10 nos dois temas a 396 × 812 px. Grade em x 14 e y 234,1 contra y 234 no desenho. Cartões de 117,3 × 78 px, raio de 18 px e intervalo de 8 px. Voltar mede 36 × 36 px. Lista em y 252,1, com linhas de 60 px. No recorte de 368 × 578 px a partir de (14,142), diferença acima de 16 níveis em algum canal RGB em 1,00% e 1,41% no claro e 1,43% e 1,89% no escuro (grade e lista). Ajuda e ajustes preservados fora do recorte. Em espanhol a 360 px o texto dos cartões usa 12,5 px para evitar partir palavras. O D3 não especifica a grade aberta. Desktop usa o painel principal completo, três colunas, linhas de 72 px e a mesma origem horizontal de D3 em x 35, 41 ou 161 conforme a largura. A lista inicia em y 482, contra y 416 na visão geral, para acomodar o título e o retorno.
- **Validação local:** 126 capturas em RV-21/index.html na pasta de visualizações da frente. Chromium com dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, claro e escuro. Conferidos uma, duas e sete categorias, título longo, categoria vazia, detalhe, escolha no cadastro e edição, ordenação e retorno ao 47º cartão de 60 com foco e rolagem restaurados. Preflight sem avisos, 1.712/1.712 unitários, build Vite com 852 módulos e 16 arquivos permitidos. Persistência autenticada, integração, AAB 35 e contraprova no Galaxy pendentes. Sem PR, CI ou publicação desta etapa.

### [RV-21 Android] - Validação integrada e teste interno 35

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** 20/12/2026.
- **Propósito:** conferir persistência autenticada e entregar os ajustes da versão 34 e RV-16 a RV-21 para a contraprova física.
- **O que se planeja fazer:** integrar RV-MET, validar com conta descartável e reabertura em sessão independente, verificar limpeza e executar os testes aplicáveis. Gerar o bundle assinado, comparar assinatura e recursos, publicar exclusivamente no teste interno se verde e registrar o estado real do envio.
- **Recursos/arquivos principais envolvidos:** branch codex/rv34-ajustes, Playwright Vite, Android Gradle, assinatura de upload local e Play Console.
- **PRs/commits relacionados:** base 5e4bdf5, RV-21 em 9ae65f3, integração de ed91022 em 9566018. A prova de RV-MET anterior não será somada nem repetida.
- **Tempo decorrido:** sem merge nesta entrega de teste interno.
- **Minutos de CI:** 0 min, validação local sem PR.
- **Persistência autenticada:** no recorte Vite local rv35persist3 passaram 3/3 (preparação, desktop e móvel) com conta descartável. Busca, favoritos de alimento, refeição e suplemento, troca de categoria e dose dupla de 10 g conferidos após reabrir em contexto independente. Limpeza verificada nos dois projetos, lock e quatro portas livres.
- **Diagnóstico:** rv35persist1 esbarrou em marcadores iguais para alimento e refeição. rv35persist2 revelou que a consulta compatível devolve documentos com o conteúdo em entry. Corrigidos o leitor do histórico de suplementos, a simulação unitária e a prova local. As duas doses identificadas da tentativa anterior foram removidas e a ausência foi conferida. Sem alteração em Auth, Firestore, regras ou limites.
- **Base de desenvolvimento:** 1.712/1.712 unitários. A primeira execução com configuração de distribuição local falhou em dois contratos que exigem versionCode 2 e ausência de keystore.properties. Mantidos os contratos e separada a cópia de distribuição, como na AAB 34.
- **Integração:** no rv35integrated passaram 11/13. Nos dois projetos a busca tratou corretamente o 503 simulado, mas o coletor interpretou a mensagem do Chromium com “Service Unavailable” como erro crítico. Reprodução isolada com rota simulada. O filtro de Open Food Facts agora reconhece esse texto e a variante vazia, mantendo os demais hosts, códigos e motivos como falha. Contratos do coletor 9/9.
- **Revalidação proporcional:** rv35fix1 passou 3/3 (preparação e os dois casos antes falhos, em claro e escuro), sem repetir os aprovados. Lock liberado e portas 8765/8766/8775/8776 livres. AAB isolada em codex/rv35-revisao, versionCode 35, versionName 0.11.0-beta.
- **Distribuição:** correção c982f5d e ajuste de teste 12d3046. Versão 35 em 043d87b, pacote gerado a partir de f1014c7. A sincronização inicial gerou caminhos locais do Capacitor. Confirmada a equivalência das dependências e restaurados os caminhos portáveis antes da compilação. Gradle bundleRelease aprovado, duas verificações de segurança, certificado igual ao da 34 e 16/16 arquivos web conferidos por hash. SHA-256 do pacote 0365F64504C6D33127F453602A46910C2D443B75AEB32104E312A4675DD0D800.
- **Alinhamento:** entrega interna confirmada pelo Play Console em 20/12/2026 às 06h41 de Madrid, 35 (0.11.0-beta) disponível para testadores internos, notas em pt-BR, en-US e es-ES. Dois avisos não impeditivos por ausência de arquivo de desofuscação e de símbolos nativos. Sem produção ou merge na main. A contraprova física no Galaxy permanece separada e pendente.

### [RV-21.35] - Auditoria física e correções antes de Semana

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** separar as falhas críticas do Galaxy das diferenças leves antes de Semana.
- **O que se planeja fazer:** comparar os dois temas no PDF, registrar os achados, corrigir os críticos e validar no Chromium móvel e desktop. Leves na abertura do RV-22. Manter a validação de disparo e análise pendente de alimento e autorização.
- **Recursos/arquivos principais envolvidos:** Galaxy USB, UI_visuals/auditoria-device/2026-12-20-v35-RV00-21, protótipos, Chromium e Playwright.
- **O que foi feito:** 119 imagens, 59 pares mais uma confirmação de remoção no escuro. Item de prova e registro retirados. Controle passado ao Principal com instrução de devolver sem restaurar. UIUX responsável pela restauração ao final.
- **PRs/commits relacionados:** versão 35 em f1014c7.
- **Registro local (20/12/2026):** PDF de 242 páginas. Ajustados retorno da foto ao menu, fundo da busca, limite para quebra do título Alimentos e orientação sem categorias. 200 testes unitários verdes e 36 capturas de cabeçalho no Chromium. Revalidação física pendente.

### [RV-24 Android] - AAB 36 e revisão física da Semana

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** verificar a correção da auditoria 35 e a Semana antes do RV-25.
- **O que se planeja fazer:** após RV-22, RV-23 e RV-24 validados em celular e desktop nos dois temas, validar integração, gerar e publicar a AAB 36 apenas no teste interno. Após devolução pelo Principal e confirmação da versão instalada, auditar no Galaxy e restaurar os ajustes originais ao final.
- **Recursos/arquivos principais envolvidos:** WeekScreen.dc.html, PNGs, Chromium, Gradle, Play Console e Galaxy.
- **PRs/commits relacionados:** pendentes.
- **Tempo decorrido:** não iniciado.
- **Minutos de CI:** não iniciado.
- **Registro local (20/12/2026):** Preparação da versão 36. Preflight verde, 1.714 unitários verdes. Vite autenticado serial com 5 aprovações e 2 falhas no seletor de fechamento. Corrigido o teste da entrada de foto para o nome acessível Fechar, revalidado isoladamente nos dois projetos. Sem nova CI remota.
- **Registro local (20/12/2026):** Versão 36 (0.11.0-beta) publicada exclusivamente no teste interno e confirmada disponível no Play Console. Base 5565f35, pacote 681b429. Gradle offline aprovado, 2 verificações de segurança, 16 arquivos web conferidos e certificado igual ao da 35. SHA-256 07100988192CD8FBDFC7D190B05CD2FFC7430EED7C21D145A266A224B1A97851. Dois avisos sobre ausência de mapa de desofuscação e símbolos nativos. Sem publicação em produção.
- **Registro local (20/12/2026):** Galaxy atualizado pela Play Store com versionCode 36 confirmado. Doze capturas em UI_visuals/auditoria-device/2026-12-20-v36-RV22-24, seis estados nos dois temas. Oito colunas, saldo, seleção de dois, quatro e zero gráficos e detalhe vazio. Conta sem refeições na semana, portanto faltam os estados físicos com dados e análise. Contador próximo aos controles superiores e cartão vazio mais arredondado que o protótipo. Diário claro e seleção padrão recuperados. Tela e Não Perturbe conferidos com os valores anteriores.
- **Registro local (20/12/2026):** Auditoria da Semana no Galaxy 36 em UI_visuals/auditoria-device/2026-12-20-v36-RV22-24/Trofia-v36-auditoria-Android.pdf, 73 páginas, 16 estados em dois temas, 32 pares e 66 medições. Cinco lançamentos em quatro datas na conta de teste. Saldo +5.834 kcal, 3/7 fechados registrados, 532 kcal e 21 g em média, hoje parcial excluído. Análise gerada e salva nos dois temas. Pendem meta hídrica fixa de 2,5 L divergente do Diário (2,65 e 3,0 L), ausência tratada como zero, marcação literal e texto extenso, gravação de modelo falhando duas vezes sem causa isolada, contraste claro 3,44 para 1, alvos e ajustes visuais. Contraprova da 35 nos dois temas para cabeçalho, categorias vazias, menu e busca. Filtro Escaneados cortado, retorno da câmera sem contraprova física nesta sessão. Lançamentos, alimento e notas de prova retirados, 0/7 após reabrir, dois gráficos e configurações do Galaxy restaurados. Sem alterações no aplicativo ou nova CI.

### [RV-24.36.1] - Análise e notas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** resolver os achados da auditoria física 36 por prioridade.
- **O que se planeja fazer:** Recompor resumo, padrões, leitura integral e ações sem marcação literal. Comparar claro e escuro no Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, PDF 36, referências originais e Chromium.
- **PRs/commits relacionados:** auditoria 57e493c.
- **O que foi feito:** Resumo expansível, limpeza de marcação, ações lado a lado e dois painéis no desktop. Verificados texto longo, abertura, recolhimento, nota integral e falha de atualização com respostas simuladas. Chromium local em claro e escuro, Semana a 360, 384, 396 e 1280 px. 1.719 testes unitários aprovados no conjunto. Persistência autenticada da refeição comprovada em RV-24.36.2. Contraprova física pendente.

### [RV-24.36.2] - Dados e interação

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** resolver os achados da auditoria física 36 por prioridade.
- **O que se planeja fazer:** Alinhar água histórica, cobertura de nutrientes, alvos e contraste. Investigar falha de refeição salva sem presumir sua causa. Comparar claro e escuro no Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** history-loaders.js, week-aggregator.js, week-screen.js, nutrition-tracker-controller.js, PDF 36, referências originais e Chromium.
- **PRs/commits relacionados:** auditoria 57e493c.
- **O que foi feito:** Metas congeladas ou calculadas pelo modelo do Diário, precisão em litros, cobertura ausente, parcial e zero informado, largura mínima de 44 px e contraste do botão claro. O teste de receita mista falhou em UMD e ESM por falta de horário antes da correção em food-entry.js. Agora cada ingrediente recebe horário e o aviso de erro usa a cor de falha. Sem confirmação de que o caso físico original tinha essa causa. Chromium local em claro e escuro, Semana a 360, 384, 396 e 1280 px. 1.719 testes unitários aprovados no conjunto. Persistência autenticada da refeição comprovada em RV-24.36.2. Contraprova física pendente.
- **Registro local (20/12/2026):** A primeira prova expôs acesso a peso e altura antes da inicialização da Semana. Corrigidas as dependências do efeito. Chromium Vite autenticado com 5 aprovações (preparação e dois cenários em celular e desktop), incluindo gravação e reabertura de refeição mista com item legado e retorno pelo histórico. Dados de teste restaurados, lock e portas liberados.

### [RV-24.36.3] - Acabamento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** resolver os achados da auditoria física 36 por prioridade.
- **O que se planeja fazer:** Conferir contador, seletor, vazio, detalhe, ícone e filtros de Alimentos. Comparar claro e escuro no Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, PDF 36, referências originais e Chromium.
- **PRs/commits relacionados:** auditoria 57e493c.
- **O que foi feito:** Contador separado dos controles, seletor com ação principal maior, vazio de raio 18, detalhe compacto e filtros de Alimentos sem corte. Filtros conferidos em 320, 360, 384, 396 e 1280 px nos dois temas. Chromium local em claro e escuro, Semana a 360, 384, 396 e 1280 px. 1.719 testes unitários aprovados no conjunto. Persistência autenticada da refeição comprovada em RV-24.36.2. Contraprova física pendente.

### [RV-22] - Semana · Visão geral

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Explicitar a base de dias usados no saldo.
- **O que se planeja fazer:** Completar o saldo e o selo identificados no bloco 02, médias, cumprimento e acesso diário.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Comparar semana vazia, parcial e completa. Conferir dias sem dado e dias com zero. Não presumir regra de saldo.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Registro local (20/12/2026):** Decisão do usuário para RV-22 a RV-24. Mostrar sete dias anteriores e hoje parcial em oito colunas. Saldo, médias e cumprimento usam apenas os sete anteriores com registro. Hoje entra após a mudança de data. Manter as barras, com 45% de opacidade para hoje. Validar também a virada de dia.
- **O que foi feito:** Semana móvel e desktop nos temas claro e escuro. Saldo e metas verificados na troca de data por dados simulados. Acesso a ontem pelo gráfico e persistência de refeição conferidos no Vite autenticado.

### [RV-23] - Semana · Gráficos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir falta de registro, zero e progresso parcial.
- **O que se planeja fazer:** Barras, metas, cores, iniciais, médias e espaço para o quadro seguinte.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir sete dias, um vazio e um zero real. Ver uma e duas séries e o acesso ao detalhe.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Registro local (20/12/2026):** Oito colunas conforme decisão do usuário. Leitura de água junto ao histórico da semana e preferência local por usuário, sem mudança das regras remotas.
- **O que foi feito:** Barras, seletor, metas, água, detalhe diário, seleção vazia e parcial. Testes UMD e ESM distinguem ausência e zero. A preferência de gráficos é local por conta neste navegador.

### [RV-24] - Semana · Comparações e refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Permitir comparar tipos de dia e contribuição das refeições.
- **O que se planeja fazer:** Treino e descanso, participação por refeição e ação de análise no fim da rolagem.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar apenas treino, apenas descanso e semana mista. Conferir o último cartão sem duplicar a ação existente.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Registro local (20/12/2026):** Treino e descanso somente em dias fechados, médias de refeições de 30 dias e análise conjunta. Gráficos validados em Chromium nas larguras 360, 384, 396 e 1280 nos dois temas.
- **O que foi feito:** Comparação de treino, descanso e semana mista. Médias de refeições e nota combinada com respostas simuladas, inclusive falha ao atualizar. Revisão em Chromium a 360, 384, 396 e 1280 px em ambos os temas. Prova física e análise externa não realizadas nesta etapa.

### [RV-25] - Métricas · Progresso

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Exibir evolução e entrada de peso sem competir com o resumo diário.
- **O que se planeja fazer:** Completar o topo do bloco 02, peso, progresso, ação de pesagem, indicadores e períodos do gráfico.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar ganho, perda e tendência insuficiente. Alternar períodos sem mudar a última medição.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Registro local (20/12/2026):** Início do ajuste do Progresso e dos gráficos conforme FLOW, protótipo e telas 01, 02 e 13–16 nos dois temas, após a prova autenticada da refeição.
- **O que foi feito:** Cartão do plano, peso, barra e marcador, manutenção, meta atingida ou ausente, previsão conforme tendência, ação de pesagem e indicadores. Gráficos de peso, TMB, gordura, cintura e músculo, seleção ao vivo, redefinição, consulta por toque ou teclado e preferências locais por conta. Intervalos em meses civis até a última medição, em vez de assumir uma pesagem por semana. Tutorial da TMB direcionado ao seletor. A composição, o histórico e a nova folha de pesagem continuam nos blocos seguintes.
- **Verificação local (20/12/2026):** 1.721/1.721 unitários. Chromium Vite autenticado, 5 aprovações na rodada final (preparação e dois cenários em cada projeto), com retorno após recarga, período e seleção de gráficos preservados, lock e portas livres. Sem somar a execução anterior. Corrigidos o botão branco sobre branco, moldura dos indicadores, datas contíguas da TMB e concordância do contador.
- **Evidência visual:** 168 PNGs locais em RV-25, dados sintéticos, claro e escuro, 320, 360, 384, 396, 768, 1024 e 1280 px. Referências 01, 02 e 13–16 de trofia-metrics-journey. A 396 px, abas 368 × 44, cartão 368 × 283, botão 332 × 50, indicadores de 88, gráficos 368 × 194 e seletor de 419 px. Desktop adaptado em duas colunas, sem original específico para comparação pixel a pixel. Capturas isoladas sem navegação global. Contraprova física, integração e publicação pendentes.

### [RV-26] - Métricas · Composição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Relacionar composição e alvo corporal sem inventar medidas.
- **O que se planeja fazer:** Ordem dos blocos, grade de composição, alvo e meta de gordura.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Comparar com e sem dados e histórico longo. Obter evidência própria da composição expandida no escuro.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Gráficos, composição, previsão e histórico em sequência. Grade de quatro medidas, contagem de registros de gordura, barra desde a primeira medição, estimativa com e sem tendência, entrada direta de gordura na pesagem e teclado de meta de 3 a 60%. O título expande os detalhes anteriores. No desktop a composição ocupa a coluna do peso. O modelo conserva o peso da última medição de gordura mesmo após uma entrada apenas de cintura. A interface avisa quando reduzir a meta muda o objetivo nutricional.
- **Validação local (20/12/2026):** 1.725 unitários aprovados, zero falhas ou pulos. Chromium isolado com dados sintéticos e callback de gravação simulado, 84 capturas em RV-26 para 320, 360, 384, 396, 768, 1024 e 1280 px em claro e escuro. Verificados valores de 2 e 61 bloqueados, envio de 14,5, cancelamento e abertura da pesagem sem medida. Referências 02 e 24 de trofia-metrics-journey. A 396 px nos dois temas, cartão 368 × 313, células 164 × 54, meta 102 × 32, barra 336 × 8 e teclado 396 × 466. Corrigidas a altura herdada de 50 px na meta e a ausência de fundo escurecido. Desktop adaptado sem PNG próprio. Sem prova autenticada da nova meta, contraprova física, CI ou publicação nesta etapa.
- **Persistência autenticada (20/12/2026):** Gravação pelo desktop e releitura independente confirmaram a meta de gordura e a perda de peso vinculada. A primeira execução falhou na espera e na limpeza por erro de inicialização. Recuperados os seis campos alterados na conta de testes a partir do estado anterior. Nova leitura autenticada no Chromium móvel confirmou o valor histórico gravado e zero diferenças residuais nos campos monitorados. Lock e portas livres. Sem nova escrita pela interface móvel.

### [RV-27] - Métricas · Previsão

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir tendência, aderência e explicação.
- **O que se planeja fazer:** Entrada, quatro indicadores, aderência, escala e texto de ajuda.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Capturar previsão separada da composição. Conferir ajuda aberta e fechada, 0%, dentro e acima da faixa.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Cartão de previsão em PT, EN e ES com meta semanal assinada, déficit, superávit, tendência, aderência e ajuda expansível. Estimativa pelo peso restante, sem prazo inventado se não houver tendência compatível. Manutenção sem meta semanal nem aderência. Sem dias completos, orientação para registrar. Escala limitada visualmente a 150% com valor real preservado. A faixa de 80–120% segue FLOW.md e começa a 53,33% da largura, corrigindo o início a 66,7% do protótipo.
- **Validação local (20/12/2026):** Preflight sem avisos e 1.727 unitários aprovados, zero falhas ou pulos. Referências 03 e 04 de trofia-metrics-journey. Chromium isolado com dados sintéticos, 126 capturas em RV-27 nos temas claro e escuro, 320, 360, 384, 396, 768, 1024 e 1280 px. Ajuda fechada e aberta, 0%, 84%, 175%, manutenção, sem dias, pesagem única, ganho e meta atingida. A 396 px, cartão 368 × 295 ou 368 × 521, botão 32, células 164 × 53 e barra 336 × 8. Ajuda começa 1 px acima do PNG. Corrigida quebra da unidade a 320 px. Desktop adaptado sem PNG próprio, cartão de 992 px a 1280. Sem prova física, CI ou publicação desta etapa.

### [RV-28] - Métricas · Histórico e relatórios

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Dar acesso cronológico a medidas e identificar indisponibilidade.
- **O que se planeja fazer:** Sequência, lista completa, datas, variações, expansão e indisponibilidade dos relatórios.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Abrir lista longa e voltar. Conferir linhas com e sem medidas. Relatório indisponível não pode parecer acionável.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Cartão com cinco registros recentes, comparação com o anterior por direção da meta, medidas ou IMC, lista expansível e lotes de 30 acima de 60. A linha abre edição. Relatórios desativados ficam indisponíveis e os ativos usam o callback existente.
- **Validação local (20/12/2026):** 1.730 unitários aprovados. Referências 05 e 06, 84 capturas sintéticas no Chromium, 320 a 1280 px em sete larguras, PT/EN/ES e dois temas. Conferidas listas de 0, 1, 26 e 95 registros, expansão, retorno, abertura do registro e relatórios. Ajustados divisores curvos, tipografia e margem desktop. A 396 px, histórico de 368 × 366, linhas de 56, botão de 48 e relatórios em inglês de 368 × 90. Desktop de 1280 px com cartão de 992. Edição em painel e exclusão protegida no RV-30.

### [RV-29] - Pesagem · Inclusão e erro

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Preservar rascunho e validar o campo certo antes de salvar.
- **O que se planeja fazer:** Data, rascunho, peso, teclado, unidade, valor anterior e ação de salvar. Reutilizar somente a grade validada em 12.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Distinguir vazio, válido e inválido. Testar peso zero e gordura em 75% separadamente. Confirmar campo não deve gravar o registro.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** Painel de pesagem com seletor de data, quatro campos e grade numérica compartilhada em modo de rascunho. A seleção de campo não grava. O peso válido é obrigatório. A inclusão usa apenas o registro da mesma data para preservar medidas, evitando copiar valores de outro dia.
- **Validação local (20/12/2026):** 168 capturas em Chromium nos dois temas, sete larguras e PT/EN/ES, referências 07–10. A 396 px, quatro campos de 58, teclado e ação de 50. Corrigidos o reinício do buffer a cada dígito e a cor transitória da ação desabilitada. Testados zero, 77,8, troca de campo, gordura 75%, fechamento e confirmação sem envio. Callback simulado, sem dados reais.

### [RV-30] - Pesagem · Medidas e edição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar sobrescrever medidas ou excluir o registro errado.
- **O que se planeja fazer:** Medidas opcionais, altura existente, edição histórica, cancelar, salvar e exclusão protegida.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir valores parciais e data antiga. Cancelar edição e exclusão. Verificar que nenhum dado estranho à edição foi sobrescrito.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **O que foi feito:** A edição abre o painel com valores do registro e preserva a altura. A última pesagem não pode ser excluída. O desfazer se limita à alteração indicada e preserva mudanças posteriores. A troca para outra data já ocupada é bloqueada para evitar perda de dados.
- **Validação local (20/12/2026):** Referência 12 e FLOW. 84 capturas de edição e último registro nas mesmas sete larguras, dois temas e três idiomas. Conferidos preenchimento real, cancelamento, data ocupada, data futura, mudança parcial e bloqueio da última exclusão. O protótipo ilustra edição vazia e a especificação exige preenchimento com os dados gravados. O teste autenticado de abertura em PT/EN/ES passou. A primeira verificação de geometria detectou transformação residual da aba. A correção incluiu o painel na regra que suspende a animação de fundo. Revalidação focada verde nos dois temas, celular e desktop. Teste unitário de desfazer com inclusão, troca de data, edição, exclusão e alteração posterior.
- **Persistência autenticada (20/12/2026):** Inserção em data livre, leitura após recarregar, exclusão pelo painel e comparação do histórico com o original aprovadas. Lock e portas liberados. 1.731 unitários aprovados, zero falhas ou pulos. Sem CI remota.

### [RV-31] - Metas · Perfil

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Mostrar efeitos do perfil nos dois tipos de dia.
- **O que se planeja fazer:** Separar metas de treino e descanso e resumir campos de perfil, mantendo regras condicionais.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir ganho, manutenção e perda, comparando os totais com o Diário do mesmo perfil.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Execução aprovada:** rodada isolada em codex/rv31-perfil sobre 401b01f. Conferir os dois temas no Chromium com dados locais, preservando a faixa autenticada da auditoria 37.
- **Implementação local:** cartões de treino e descanso com valores personalizados do Diário. Perfil com atividade e objetivo, campos condicionais, confirmação e cancelamento. Memória do dia em Ajuste calórico e tutorial em PT, EN e ES. Grade responsiva para evitar sobreposição no desktop.
- **Evidência:** 1.737/1.737 unitários, incluindo 30 de Métricas e comparação com o modelo do Diário nos três objetivos com e sem metas personalizadas. Build Vite de 852 módulos, 16 arquivos permitidos e CSP aprovado. Dependência local do Worker vinculada com lockfile idêntico após ausência de jose.
- **Chromium local:** 42 capturas em 320, 384, 396, 768, 1024, 1280 e 1440 px, dois temas, perda em inglês, manutenção em português e ganho em espanhol. Conferidos também fonte a 125%, troca de objetivo, altura inválida e válida, cancelamento e ajuste negativo. Em 396 px nos dois temas, cartão em x14 y136 de 368 × 168, colunas de 164 × 107, lista em y353 e linhas de 56 px como em 18-goals-top. Duas pranchas em UI_visuals/auditoria-device/2026-12-20-RV31-Chromium.
- **Limites:** desktop adaptado em duas colunas a partir de 900 px sem PNG desktop correspondente. Cabeçalho mantém acesso a configurações e tipografia compartilhada. Seletores, nutrientes e teclado seguem em RV-32 a RV-34. Sem acesso ao Galaxy, persistência autenticada ou CI do bloco nesta rodada. Manter a prova da auditoria 37 separada.

### [RV-32] - Metas · Seletores

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Tornar a escolha única visível e acessível.
- **O que se planeja fazer:** Atividade e objetivo em folhas inferiores, rádio, recuos e fechamento.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, choice-field.js, nutrition-tracker-controller.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar todas as opções e a última linha com fonte maior. Confirmar seleção única, retorno e posição do fundo.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Validação prevista:** Chromium local interativo em claro e escuro, celular e desktop. Capturar menu aberto, foco, seleção e rolagem antes de fechar, pois o fechamento remove a evidência do DOM. Comparar com as telas 20 e 21 sem usar a conta autenticada.
- **Entrega local:** painéis de atividade e objetivo com seleção única, confirmação localizada da mudança e fechamento sem gravação ao repetir o valor. A alça fecha o painel, com Escape, toque externo e retorno ao controle de origem. O modo de rádio é exclusivo destes dois seletores.
- **Verificação:** 34/34 testes focados e 1.737/1.737 unitários. Preflight sem avisos, build Vite de 852 módulos, 16 arquivos permitidos e CSP aprovado. Chromium interativo com dados locais em 320, 384, 396, 768, 1024, 1280 e 1440 px, temas claro e escuro, cinco atividades e três objetivos. PT com fonte a 150% e altura de 370 px para a última opção, EN nas comparações e ES por teclado. Verificados foco, posição da página e chamadas locais de gravação. Evidência em UI_visuals/auditoria-device/2026-12-20-RV32-Chromium com 42 capturas e quatro comparações.
- **Referências 20 e 21:** em 396 × 812 px, topo em y419 e y547, alturas 393 e 265 px, linhas de 60 px, anel de 22 px e miolo de 10 px. Cores amostradas do painel, seleção e centro coincidem nos dois temas. Fundo escuro sob a máscara com diferença de um nível em vermelho e verde. Mantidos os textos reais dos níveis de atividade conforme FLOW §5.4. No desktop o painel fica centralizado na base com até 520 px, adaptação sem arte própria. Pendentes prova autenticada, CI e Galaxy no RV-35.

### [RV-33] - Metas · Nutrientes

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Tornar explícita a origem de cada meta.
- **O que se planeja fazer:** Sete linhas com unidade, estado automático ou personalizado, ajuda e semântica de salvar.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, nutrition-tracker-controller.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir valores ausentes, zero e manual. Checar quando cada alteração é persistida.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Execução autorizada:** validar localmente a referência 19, nos dois temas e em larguras de telefone e desktop, com dados isolados. A prova interativa deve capturar estado anterior, confirmação, cancelamento e retorno ao automático antes de mudar de linha. Teclado definitivo no RV-34.
- **O que foi feito:** sete metas com unidade, marcador, origem e ajuda. Valores automáticos do perfil de hoje, incluindo água do modelo diário, independentes de datas congeladas. Teclado reutilizado com rascunho local. Salvar atualiza só a chave escolhida, sem substituir outras metas. Cancelar descarta a edição. Usar automático remove só essa chave. Valores vazios ou zero não geram uma nova meta.
- **Correções durante a validação:** eliminados os cantos individuais das linhas e a altura global de 36/44 px. Ajustado o cinza do sal nos dois temas. O teste estrutural esperava 168 estados no controlador. Agora verifica 167 porque o rascunho saiu do controlador. Teste adicional em UMD e ESM cobre alteração isolada, valor inválido e preservação de mudanças concorrentes.
- **Evidência local:** 144/144 testes focados e 1.741/1.741 unitários. Build Vite de 852 módulos com 16 arquivos permitidos e CSP aprovado. Chromium em 320, 384, 396, 768, 1024, 1280 e 1440 px, claro e escuro, PT, EN e ES. Edição e retorno ao automático para as sete chaves em memória, cancelamento e fonte a 150%. Em 396 px, cartão de 368 × 378 px com sete linhas de 54 px e 14/14 cores centrais iguais à referência 19. Em espaço reduzido a etiqueta passa para baixo do nome. Desktop adaptado sem PNG próprio.
- **Limites:** 56 capturas e duas comparações da seção em UI_visuals/auditoria-device/2026-12-20-RV33-Chromium. Sem prova autenticada de reabertura ou CI desta etapa. Revisão final do teclado no RV-34 e Galaxy no RV-35.

### [RV-34] - Metas · Entrada numérica

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar troca de unidades e teclados simultâneos.
- **O que se planeja fazer:** Multiplicador e meta individual, unidade, teclado e retorno ao automático.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, nutrition-tracker-controller.js, NumericKeypad de temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Alternar proteína por kg, proteína diária, energia e água. Validar decimal e cancelamento sem teclado duplicado.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação 6a3b0f6.
- **Execução autorizada:** comparar os teclados com as referências 22 a 24 nos dois temas, celular e desktop. Prova interativa local em Chromium para inspecionar foco, valor, unidade e erro antes de confirmar ou cancelar, pois cada fechamento desfaz o rascunho. Preservar a faixa autenticada.
- **O que foi feito:** perfil, composição corporal e sete metas usam o mesmo painel numérico. Unidades distintas para proteína diária e por kg, vírgula ou ponto conforme idioma, semanas inteiras, altura 80–250 cm, gordura 3–60%, peso a partir de 0,1 kg e multiplicador a partir de 0,8. Valor inválido bloqueia a confirmação. Cancelamento descarta o rascunho. Confirmar sem mudança fecha sem gravar. O retorno ao automático remove apenas a substituição selecionada.
- **Correções:** evitada montagem duplicada da meta de gordura na seção oculta. O ajuste automático ignora o valor manual na prévia. Perda usa déficit e ganho usa superávit inclusive ao mudar o objetivo com ajuste ativo. Em manutenção é possível inverter o sinal explicitamente. A memória de cálculo do dia permanece acessível no ajuste.
- **Evidência local:** 60/60 testes focados e 1.743/1.743 unitários. Build Vite de 852 módulos com 16 arquivos permitidos e CSP aprovado. Chromium em 320, 384, 396, 768, 1024, 1280 e 1440 px, ambos os temas e interações PT, EN e ES, inclusive janela com altura de 360 px e fonte a 150%. Conferidos teclado único, cancelamento por Escape, ausência de entrada nativa visível, limites, sinais, troca de unidade e retorno ao automático em memória.
- **Comparação:** referências 22 a 24, 396 × 812 px. Painel em y346 com 466 px de altura, grade em x16 y514 de 364 × 218 px. As 18 amostras de cor de painel, tecla e ação coincidiram. UI_visuals/auditoria-device/2026-12-20-RV34-Chromium contém 56 capturas e duas pranchas. As pranchas comparam os painéis, preservando a rolagem real do conteúdo atrás. Desktop centralizado conforme a adaptação de pesagens, sem PNG desktop correspondente.
- **Pendências:** A evidência posterior da AAB 38 está no RV-35. Conferir a tecla Voltar física na próxima prova aplicável.

### [RV-35] - Revisão integrada

- **Marco aprovado em 20/12/2026:** após validar RV-34 e integrar as correções, gerar a AAB 38 para teste interno. Usar essa versão no RV-35 para a auditoria física no Galaxy nos dois temas, confrontando os 90 pares e 308 apontamentos com as referências e a revisão desktop. AAB 38 publicada e auditada em 20/12. Cobertura detalhada abaixo.
- **Escopo autorizado em 20/12/2026 para a versão 38:** validar a persistência autenticada de Métricas após a auditoria 37 e no RV-34, confirmar a restauração dos dados de teste, integrar as correções e conferir a CI do código integrado. Com as validações verdes, gerar a AAB 38 assinada e publicar somente no teste interno. O usuário atualizará o Galaxy e conectará o aparelho para a auditoria RV-35.
- **Persistência autenticada em 20/12/2026 — Trofia-UIUX.** Em 9e380b1, com 401b01f integrado, o recorte Vite passou 5/5 (preparação e quatro casos). Desktop claro em português e móvel escuro em espanhol na pesagem. Após recarregar, o idioma e o registro persistiram, o aviso permaneceu fixo na inclusão e salvar sem mudanças ficou desativado. A remoção exclusiva da pesagem temporária restituiu o histórico inicial nos dois projetos. A meta de nutriente persistiu após recarregar e voltou ao automático, com as personalizações originais conferidas após nova recarga nos dois projetos. Lock liberado e portas 8765, 8766, 8775 e 8776 livres. Preflight sem avisos e build Vite de 852 módulos. Situação anterior à publicação da 38.
- **Revisão do PR #368 em 20/12/2026 — em andamento.** A CI 50654667102 de 1eccf60 registrou 187 aprovações, 10 saltos e 24 falhas no legado. Vite não executou na CI. A correção aguarda a hidratação do Diário antes de comparar os dados restaurados, simula a estimativa no cliente apenas no legado e impede o corte de 1 px ao passar o ponteiro nos filtros da Despensa. A integração local fd07976 incorporou a preparação de sugestões do #366. O teste fecha o seletor de imagem antes do painel Adicionar e exige altura CSS exata, verificando a geometria com quatro casas decimais.
- **Validação proporcional local.** Legado 49/49 antes da integração. A suspensão do Windows interrompeu o primeiro recorte Vite. Na retomada, 46 aprovações e 3 falhas. Após os ajustes, Vite 5/5 e legado 7/7 nos cenários afetados, incluindo uma preparação por execução. Lock e portas liberados. Os recortes não se somam nem substituem a CI integral. AAB 38 (0.11.0-beta) assinada a partir de 22c552a sobre 593e2ae, publicada em 20/12/2026 por autorização explícita antes do resultado da CI integral. O Google Play confirmou disponibilidade exclusiva para testadores internos. SHA-256 do bundle 2334cf344391556da3f2325effefe0bab0af6b40d27884b5982577559e216475. Galaxy reconectado em 20/12/2026.
- **RV-35 em andamento • prova física 38.** SM-S938B, Play Store, espanhol, temas claro e escuro. Na matriz de 90 pares, 48 capturas diretas, 32 contextos parciais e 10 sem captura (alimento pessoal, categoria, disparo, análise e resultado). Dos 308 apontamentos, 144 com captura direta, 130 parciais e 34 sem prova. Cobertura não equivale a aprovação. Mais 12 comparações de Métricas. Evidência local em UI_visuals/auditoria-device/2026-12-20-v38-RV35, PDF de 112 páginas, índice e matriz. Desktop usa evidência anterior do Chromium. Abertura clara com salto de 32 px para cima e 23 px para baixo em 360 × 780. Primeira exclusão da pesagem temporária não persistiu na reabertura. Após nova remoção, oito originais confirmadas na partida a frio e no fim. Investigar persistência e falha intermitente da busca. Ajustes de hierarquia, dose e câmera pendentes. Sem envio de foto. Restaurados tema claro, Diário, gráfico original, tela de 30 s e Não Perturbe desligado. ADB encerrado.

**RV-35 • auditoria complementar 38 (20/12/2026, em andamento).** Em UI_visuals/auditoria-device/2026-12-20-v38-RV35, Trofia-38-auditoria-consolidada.pdf reúne 190 páginas novas e as 112 anteriores. Complementar/Indice-complementar-38.csv registra 154 pares claro/escuro (74 Galaxy, 17 Chromium local e 63 simulações com dados fictícios). Inclui 36 passos de ajuda. Galaxy com painéis brancos no escuro, idioma misto e problemas de leitura e teclado. No Chromium, Cancelar sobrepõe a ação secundária em 37 px em seis erros de foto e a saudação de verificação perde contraste. Confirmar no fluxo integrado. Removidos os lançamentos acidentais de 250 ml e uma refeição. Diário vazio após reabertura e configurações restauradas. Sem envio de imagens. Permanecem pendentes os contextos parciais, alimento próprio expandido, categoria preenchida, disparo, análise e resultado reais, permissões e demais fluxos externos ou sensíveis listados no PDF. Simulações não encerram pendências físicas. Diagnóstico anterior a dbb18e1.
- **Diagnóstico.** Os 12 cenários falharam nos dois projetos da CI original. O legado não fornece inicialização web ao cliente da estimativa. O teste Vite mantém a simulação na rota HTTP. A linha de filtros de 36 px perdia 1 px no deslocamento vertical de hover. Mantido o requisito de visibilidade de 99%. O Chromium mediu 50,00000762939453 px na busca de 50 px. A suspensão local produziu 3 erros de mudança de rede e 43 de conexão recusada, além de 3 aprovações. A retomada usou uma solicitação temporária de energia limitada à execução. O Galaxy foi liberado com os ajustes originais restaurados às 19h15 de Madrid.

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Detectar regressões entre fluxos e temas antes de qualquer recomendação.
- **O que se planeja fazer:** Repassar as 90 comparações e os percursos completos no dispositivo. Reabrir divergências na origem.
- **Recursos/arquivos principais envolvidos:** Inventario.csv, Matriz-blocos.csv, Trofia-auditoria-integral.pdf, Git e Android.
- **Prova de saída:** Conferir os 308 apontamentos, as adaptações aprovadas e as lacunas de captura separadamente antes de recomendar versão de teste.
- **PRs/commits relacionados:** #368 em draft, SHA 593e2ae, CI 50682940604 e preflight 50682940588 verdes. Evidência anterior às novas correções.

**Plano de correções de 21/12/2026.** Validar cada ajuste nos dois temas no Chromium, em viewport móvel e desktop, antes de avançar. A publicação da 38 permanece registrada. AAB 39 condicionada à validação do conjunto integrado. Não instalar antes da liberação.

**Conferência documental de 21/12/2026 · Trofia-UIUX.** A matriz conserva as páginas da auditoria original na coluna Página PDF. A última coluna indica a página da auditoria física da 38, anterior às correções. Correspondência única para 308 itens por bloco, estado, tema e conferência. Os 102 registros do índice inicial incluem 90 comparações e 12 extras de Métricas. Conferidos por SHA-256 os 102 originais, as 92 capturas disponíveis e os 308 arquivos complementares. As 10 comparações sem imagem não foram aprovadas por inferência. A situação em andamento identifica o bloco, não uma aprovação de cada item.

### [RV-35.01] - Pesagem após exclusão

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar reaparecimento de registros.
- **O que se planeja fazer:** Reproduzir a reabertura e verificar sincronização antes de corrigir. Usar só entrada temporária autorizada e comparar os originais.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js e nutrition-tracker-controller.js.
- **O que foi feito em 21/12/2026:** Pesagem passa a aguardar a gravação ao excluir. Antes, reabrir após 120 ms recuperava a linha nas quatro combinações. Com armazenamento simulado foram conferidas falha, exclusão e reabertura com 9 de 10 registros.
- **Validação complementar:** Recorte Vite autenticado aprovado em desktop e móvel. Inclusão, recarga, exclusão e comparação do histórico original aprovadas na conta de testes. A primeira exclusão física continua como caso para rechecagem.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.02] - Erros de reconhecimento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Separar comandos concorrentes.
- **O que se planeja fazer:** Retirar Cancelar residual em seis erros, unificar fechamento e testar foco e toque, preservando cancelamento durante o processamento.
- **Recursos/arquivos principais envolvidos:** image-meal-analysis-screen.js e image-meal-screen.js.
- **O que foi feito em 21/12/2026:** Removidos controles concorrentes nos erros de foto. Verificados seis erros simulados e processamento por combinação, com destinos de clique distintos. Sem envio de imagem.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.03] - Verificação de e-mail

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Garantir leitura da saudação.
- **O que se planeja fazer:** Confirmar contraste na montagem integrada e garantir que texto e fundo tenham cores distintas.
- **Recursos/arquivos principais envolvidos:** verify-email-screen.js.
- **O que foi feito em 21/12/2026:** Corrigidas as cores do aviso de e-mail e a quebra de texto. Conferidos texto #1C1C1A sobre #FFFFFF e #F1EFE8 sobre #1C1C1A.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.04] - Abertura (verificação preventiva)

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Verificar se o T permanece estável após 401b01f, integrado à AAB 38.
- **O que se planeja fazer:** O usuário não observa mais a tremida. Manter a abertura e conferir a frio nos dois temas. Só reabrir a correção mediante reprodução. Preservar a evidência histórica.
- **Recursos/arquivos principais envolvidos:** Android, WebView e identidade I4/H2.
- **O que foi feito em 21/12/2026:** Verificação preventiva, sem mudança na animação. Dez quadros por combinação com recuos simulados e deslocamento vertical máximo de 0,008 px CSS. Falta partida física.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.05] - Registros de água

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Editar ou remover cada registro de água no Diário sem aumentar a linha.
- **O que se planeja fazer:** Manter o registro compacto com lápis para hora e/ou volume e × para exclusão confirmada. Conferir total, cronologia e reabertura com volumes repetidos.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css e nutrition-tracker-controller.js.
- **O que foi feito em 21/12/2026:** Lápis e × no fim da linha de hoje, na linha do tempo móvel e na área de água desktop. Sem painel adicional. Lápis abre a edição de hora e volume, × exige confirmação com hora e volume. Testadas alterações separadas e conjuntas, cancelamento e remoção seletiva entre dois registros de mesmo volume. Histórico somente leitura.
- **Validação complementar:** Recorte Vite autenticado aprovado nos dois projetos. Registro temporário de 150 ml alterado para 173 ml às 08h23, recarregado, preservado ao cancelar e excluído após confirmação. Nova leitura após recarga idêntica ao conjunto original.
- **Diagnóstico inicial:** diagnóstico pela captura AguaDetalhe/Claro.png e pelo código. O painel recolhido omite os registros. O × de 14 px sem preenchimento próprio chama removeWater pelo identificador.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.06] - Seleção dos gráficos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Manter a leitura depois do gesto.
- **O que se planeja fazer:** Fixar ponto, data e valor após toque ou arraste. Separar passagem do mouse de seleção. Preservar rolagem vertical, teclado e independência das cinco séries. Reavaliar a seleção ao mudar período ou dados.
- **Recursos/arquivos principais envolvidos:** body-metrics-charts.js e metrics-screen.js.
- **O que foi feito em 21/12/2026:** Seleção por data separada da passagem do ponteiro. Testados arraste, soltura, saída e teclado no gráfico de peso. Pendente conferir todas as séries no Galaxy.
- **Validação complementar:** Cinco séries com toque ou mouse e teclado em quatro combinações de tela e tema. Com o gráfico centralizado antes do gesto, todos preservaram a seleção.
- **Diagnóstico inicial:** Chromium local, largura 384, cinco valores de exemplo no componente real. Índices 4 → 2 → 1 → 4 ao soltar. pointerleave limpa cursor após pointerup e apaga a leitura. Mouse também volta ao último índice ao sair. Sem alteração funcional.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.07] - Sugestão de refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Destacar os ingredientes antes dos indicadores.
- **O que se planeja fazer:** Adotar Lista com porções. Alternar opções com nomes e quantidades primeiro, proteína e kcal menores por item, totais, impacto e saldo após a refeição visíveis. Manter avaliação e percentuais em detalhes e adicionar a opção escolhida ao Diário sem mudar o algoritmo.
- **Recursos/arquivos principais envolvidos:** ga-result-card.js e diary-screen.js.
- **O que foi feito em 21/12/2026:** Proposta 1 aplicada. Lista com porções antes do impacto e do saldo. Cenário local de uma sugestão com alimentos de exemplo, detalhes e inclusão.
- **Validação complementar:** Cenário sintético com limites de 800 kcal e 40 g de proteína produziu cinco opções no algoritmo real. Alternância para a segunda opção, detalhes e adição simulada passaram nas quatro combinações.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.08] - Temas e idioma

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Uniformizar superfícies e comandos.
- **O que se planeja fazer:** Revisar configurações, privacidade, senha, exclusão, IA, avisos e 36 passos de ajuda. Conferir realce dos alvos, textos e decimais em PT, EN e ES, sem mudar o código de confirmação.
- **Recursos/arquivos principais envolvidos:** settings-panel.js, privacy-panel.js, tutorial-overlay.js, meal-review-modal.js e one-ui.css.
- **O que foi feito em 21/12/2026:** Painéis usam as cores do tema. Corrigidos comandos em espanhol e notas localizadas. Conferidas configurações, privacidade, avisos e início do tutorial em PT, EN e ES. DELETE preservado em espanhol.
- **Validação complementar:** Corrigidos os destinos de ajuda para controles visíveis de Adicionar, Alimentos e Metas. Na Semana e em Composição, destaque limitado ao alvo específico. Percorridos 36 passos em português × 4 configurações no Chromium. Os quatro passos sem alvo por desenho permaneceram sem destaque. Não houve sobreposição medida nos demais.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.09] - Formulários e refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar campos difíceis de ler e ações encobertas.
- **O que se planeja fazer:** Corrigir contraste dos nutrientes, alinhamento e edição de dose, teclado, revisão de porção, ingredientes expandidos e controles da câmera. Verificar nomes extensos e última ação acessível.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, diary-screen.js, add-screen.js e one-ui.css.
- **O que foi feito em 21/12/2026:** Rótulos de nutrientes, dose e unidade alinhadas a 50 px, registro junto à dose, composição explícita na expansão e ação primária em linha inteira na revisão. Conferidas expansão e dose, inclusive altura móvel reduzida a 470 px.
- **Validação complementar:** Revisão de porção simulada nos quatro cenários, com registro ocupando a linha antes da avaliação. Teclado nativo e câmera física pendentes.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.10] - Busca e estados da IA

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Distinguir indisponibilidade, ausência de resultados e estado da sessão.
- **O que se planeja fazer:** Reproduzir a busca intermitente, separar configuração de IA de verificação da sessão e corrigir somente causas confirmadas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js e settings-panel.js.
- **O que foi feito em 21/12/2026:** Configuração da IA diferenciada da verificação da sessão. Simulações de HTTP 503 e resposta vazia mostraram mensagens distintas. Causa da intermitência externa ainda não comprovada.
- **Validação complementar:** A consulta real por avena recebeu HTTP 503. Sem prova de que a causa no aparelho foi a mesma. O serviço desaconselha busca por digitação (https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/). Filtro local imediato, envio externo explícito via botão ou Enter na Despensa e na bandeja. Simulações de 503, 429 e vazio passaram nas quatro combinações por tela, sem consulta ao digitar. Disponibilidade externa não garantida.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.

### [RV-35.11] - Regressão do conjunto

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Revalidar as correções sem confundir simulações com provas físicas.
- **Marco autorizado em 21/12/2026:** integrar a main após #361, preservar deduplicação, leitura e limpeza do código de barras e busca externa explícita. Validar o conjunto local e na CI sem concorrência autenticada. Somente após o sinal verde, gerar a AAB 39 e publicar no teste interno. Conferência física posterior, sem instalar agora.
- **Integração local em 21/12/2026:** alterações preservadas em dbb18e1 e integração de 354981c (#361). Leitura explícita prioritária, código retornado por nome quando disponível e limpeza ao receber produto sem código. A inclusão direta da base também consulta a revisão de duplicatas. Ajustados os testes assíncronos de categoria após duas falhas locais. 1.766/1.766 unitários e preflight sem avisos. Recorte autenticado e CI do conjunto integrado ainda pendentes. Não somar a CI da main 50764278973 ao PR #368.
- **O que se planeja fazer:** Comparar temas e referências em celular e desktop, repetir no Galaxy os casos físicos disponíveis e registrar lacunas, incluindo alimento próprio, categoria preenchida, câmera e resultado reais. Não enviar mídia sem autorização.
- **Recursos/arquivos principais envolvidos:** Chromium, Galaxy e matriz da auditoria 38.
- **Antes da integração em 21/12/2026:** Chromium local com dados sintéticos, 384 × 832 e 1366 × 900 em claro e escuro. 1.752 testes unitários aprovados, zero pulos. Build Vite com 852 módulos e 16 arquivos permitidos. Evidências locais em UI_visuals/auditoria-device/2026-12-20-v38-RV35/RV35-Fixes.
- **Validação complementar anterior à integração:** recorte autenticado 5/5 (preparação e quatro casos). Lease 50763795694 encerrado, lock e quatro portas livres. PR #368 em 593e2ae ainda não inclui esta rodada. Não gerar AAB 39 nem instalar no aparelho antes das correções. Integração e CI do novo código pendentes.
- **PRs/commits relacionados:** base 593e2ae do #368, correções locais dbb18e1 e integração 86b27ea. Não atribuir os checks da base a estes commits.
- **Validação do integrado 86b27ea em 21/12:** 1.766 unitários, preflight sem avisos, build Vite com 852 módulos e 16 arquivos permitidos. Busca explícita e revisão da porção no Chromium em 384 e 1366 px, claro e escuro, com respostas simuladas. A prova autenticada 5/5 precede esta integração. Permanecem pendentes o recorte autenticado integrado, a CI do novo SHA, a AAB 39 e a nova prova física.
- **21/12/2026 • Retorno ao Diário.** Na tentativa 1 da main 354981c (run 50764278973, Vite 208/209), o Chromium desktop em inglês encontrou a aba Diário fora da área visível após Escape. O teste de idiomas agora exige que o seletor feche e devolva o foco ao campo de ingrediente. A navegação confere o nome acessível da aba e usa clique normal. Sem mudança no aplicativo. Passaram 40/40 unitários relacionados e 12/12 transições em Chromium isolado com dados simulados (PT, EN, ES, claro e escuro, 384 × 832 e 1280 × 720, com rolagem longa). Falta confirmar o fluxo autenticado e a CI do novo SHA.
- **21/12/2026 • AAB 39 candidata, sem publicação.** Por autorização do usuário, geração antecipada em codex/rv39-release, commit 33f2eed sobre f8c8cd8, somente versionCode 39 (0.11.0-beta). Build de produção com 852 módulos e 16/16 arquivos idênticos no pacote. Verificações de segurança e assinatura aprovadas, certificado igual ao da 38. Arquivo trofia-0.11.0-beta-v39-RV35.aab com 18.000.621 bytes e SHA-256 EAA52820C8A0FDDFB0AEB59B9DEDDE75B67CB1AAC24787D9B6FEEA3C396B7943. A publicação no teste interno depende da persistência autenticada e da CI integral verdes. Gerar novamente se mudar o conteúdo distribuído. Sem instalação no Galaxy.
- **21/12/2026 • Persistência integrada.** A segunda tentativa da main 354981c passou no run 50764278973. Integração e9b6c76 com a main cd97e61, sem mudança distribuível desde f8c8cd8. O recorte autenticado Vite passou 13/13 (preparação e 12 casos em celular emulado e desktop) com pesagem, água, Despensa e seletor de ingredientes e suplementos. Registros de teste restaurados, lock e portas 8765, 8766, 8775 e 8776 livres. Preflight sem avisos. A CI integral do novo SHA do #368 e a publicação interna da AAB 39 permanecem pendentes.
- **21/12/2026 • CI do #368 em 9b97156.** Preflight documental 50780987940 verde. A tentativa 1 do run 50780987937 falhou no legado móvel e desktop em authenticated-flows.spec.js:463. O relatório 17431164814 mostra notas em português 2,35 e 2,38 com vírgula e a expectativa exigia ponto. Vite/CSP não executou. O teste passa a exigir nota única entre 0,00 e 5,00, com vírgula e duas casas antes e depois da edição. Sem alteração no aplicativo. Passaram 12/12 unitários do modal.
- **21/12/2026 • Nota geral da refeição.** A primeira validação focada identificou sete valores no modal, incluindo os nutrientes. O teste agora localiza a nota geral pelo bloco da escala “de 5,00” e verifica a vírgula e as duas casas decimais antes e depois da edição. Recorte autenticado de authenticated-flows.spec.js:429 aprovado em série no legado (3/3) e no Vite (3/3), cada um com preparação, celular emulado e desktop. Lock e portas 8765, 8766, 8775 e 8776 liberados. Apenas teste e documentação mudaram. A publicação interna segue condicionada à CI integral do novo SHA.
- **21/12/2026 • RV-35 e teste interno 39.** [CI integral 50790540041](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50790540041) e [preflight documental 50790540047](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50790540047) aprovados em eea7ff8. Legado com 211 aprovados e 10 pulados, Vite 221 aprovados, CSP aprovado e build com 852 módulos. A busca por data-meal-review-modal, MealReviewModal, textos da escala e padrão decimal nos testes, auxiliares, fixtures, mocks, scripts e documentação identificou duas asserções obsoletas em authenticated-flows.spec.js. O fluxo de idiomas, a fixture de carregamento e os unitários de modal, Diário e áreas seguras não exigiam o ponto decimal. A AAB 39 (0.11.0-beta) de 33f2eed difere do SHA validado apenas no versionCode, teste e documentação. SHA-256 conferido contra o registro da candidata. Play Console confirmou disponibilidade no teste interno. Notas em en-US, único idioma do formulário. Dois avisos não impeditivos sobre arquivo de desofuscação e símbolos de depuração nativa. Web validada no Chromium. Android com pacote e assinatura verificados, sem instalação ou auditoria física da 39. Nenhuma integração iOS alterada. PR #368 em draft, sem merge.
- **21/12/2026 • Reconciliação 4181d17.** Preflight 50829962064 e legado verdes. CI 50829962084 com 218/221 Vite, artefato 17459372026. Três falhas móveis. Em Métricas a espera por #loading consumiu 5 s e a limpeza tentou reabrir o seletor por 12,35 s. A proposta local aguarda a sessão e a hidratação e preserva o erro do cenário separado do erro de restauração. No RV-36 o limite de 30 s foi atingido na sessão após a recarga final. Unificadas as recargas de preparação de idioma e modelo, mantendo a recarga de persistência e ambas as conferências de dados. Em I4-B o menu abriu a 390 px e falhou a 1280 px. Chromium isolado reproduziu o clique no botão móvel durante a transição. Após selecionar a ação do layout de destino, 8/8 aberturas em dois temas. Unitários relacionados 66/66. Sem mudança no aplicativo ou limites. Recorte autenticado e CI pendentes, sem classificar como falha anterior. Galaxy 39 pendente.
- **21/12/2026 • Recorte após #375.** A main efa6656 foi integrada em 0b0f697. Com os ajustes dos três testes, passaram 7/7 no Vite e 7/7 no legado em série, cada execução com preparação e três cenários em Chromium móvel e desktop. Métricas verificou as preferências após recarga, RV-36 confirmou a persistência da refeição mista em data anterior e I4-B verificou a troca de 390 para 1280 px. Ambas as execuções terminaram com código 0, lock e portas 8765, 8766, 8775 e 8776 livres. Sem alteração no aplicativo ou limites. A CI integral do novo SHA e a conferência física da versão 39 permanecem pendentes.
- **21/12/2026 • CI 50873814555 em 120c80a.** Legado e preflight 50873814564 aprovados. Vite 219/221. Artefato 17475494688, Chromium desktop, metrics-numeric-field.visual.spec.js. O elemento #loading permaneceu no DOM na segunda troca de tema (15.004 ms) e na abertura do cenário de idiomas (15.007 ms). Neste último, o documento estava completo e o aplicativo montado na fase splash-hide. Não houve falha de asserção do teclado. O relatório não distingue hidratação tardia de animação interrompida. Preparado diagnóstico de tempos e visibilidade apenas nos testes, sem ampliar esperas. Unitários de abertura e Métricas 42/42. Reprodução autenticada pendente após #367.
- **21/12/2026 • Recorte de Métricas às 22h51 de Madrid.** Vite desktop autenticado 3/3 em 1,6 min incluindo preparação. Teclado e temas em 29,0 s, idiomas em 20,2 s. Ambos chegaram às verificações do teclado. O tempo de cada teste não mede isoladamente a abertura do app. A falha do run 50873814555 não se reproduziu e o diagnóstico condicionado à falha não foi acionado. Causa em investigação. Lease 50907367765 encerrado, lock e quatro portas livres. A CI integral permanece pendente.
- **22/12/2026 • [PR #368](https://github.com/magnoClovis/nutrition-tracker/pull/368) integrado.** Primeiro commit `86e43cb`. Merge `ca19c17` às 01h33min43s UTC, com árvore idêntica à de `c0502d4`. Preflight 50908320581 aprovado. Na [CI 50908320637](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50908320637/attempts/2), 1.766 unitários, Worker (48 Node e etapa complementar), 77 Functions, legado com 211 aprovados e 10 pulados. A segunda tentativa executou apenas Vite/CSP no mesmo SHA, com 221/221 e CSP aprovado.
- **Evidência da primeira tentativa.** Vite 217/221. Em Métricas mobile, o limite interno de hidratação de 12 s foi atingido e a animação ainda estava no atraso previsto ao fim da espera. NumericField chegou à saída da abertura. Os dois casos TemporalField ficaram na fase de preferências. Sem causa única comprovada. Recorte local mobile 5/5 com preparação em 2,1 min. O diagnóstico adicional por leitura ficou apenas local.
- **Tempo decorrido:** 87 h 12 min 57 s
- **Minutos de CI:** 681 min 37 s (leve: 3 min 07 s; pesado: 678 min 30 s)
- **Contagem do #368.** Sete preflights e oito execuções pesadas, sem duplicar o legado nem incluir intervalos, CI da main ou Pages. A primeira tentativa usa o registro individual e a última usa o encerramento do run. As métricas são do PR inteiro, incluindo RV-MET, RV-11 a RV-35 e identidade visual, sem atribuir a duração total a uma etapa isolada.
- **22/12/2026 • Primeira tentativa pós-merge em `ca19c17`.** Preflight 50945767793 e etapa do legado aprovados. Na [CI da main 50945767729](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50945767729/attempts/1), o [job Vite/CSP](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50945767729/job/157295087280) falhou com 215 aprovações, seis falhas móveis, zero pulos e zero casos instáveis no relatório Vite. [Pages 50962274204](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50962274204) ignorado. Sem confirmação de publicação deste SHA.
- **Diagnóstico do artefato 17507411305.** O caso `searchable-choice-field.visual.spec.js:152` excedeu a espera em `setTheme` na linha 87. O caso da linha 226, `selection-controls.visual.spec.js:58/144` e `temporal-field.visual.spec.js:50/126` ficaram em `preferences`, sem a tela principal montada e sem solicitação de saída da abertura. A leitura específica e a causa comum não foram demonstradas. Recorte encaminhado ao Principal.
- **22/12/2026 • Contraprova local do Principal.** No código original de `ca19c17`, os seis cenários Vite mobile e a preparação passaram (7/7 em 160,142 s, sem pulos nem casos instáveis). Reserva 50963491846 encerrada. A falha remota não se reproduziu e a causa permanece em investigação. O Principal iniciou a [segunda tentativa de Vite/CSP](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50945767729/job/157333820673) sem repetir o legado.
- **22/12/2026 • Validação da main e publicação web.** A [CI 50945767729](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50945767729/attempts/2) passou em `ca19c17`. Preflight documental 50945767793 aprovado. Foram 1.766 unitários, 48 testes Node do Worker, 77 de Functions e 211 aprovações no legado com 10 pulos, preservados da primeira tentativa. Na segunda, Vite 221/221, build com 852 módulos e CSP aprovado. O [Pages 50972380325](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50972380325) confirmou build, implantação e verificação do site. As execuções da main e do Pages ficam fora das métricas dos PRs.
- **Limite da validação.** A auditoria física da AAB 39 permanece suspensa até o fim da otimização da CI. A publicação web não substitui a conferência visual no Galaxy.

### [MARCA-J] - Trofia · Ícone I4 e assinatura H2

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Unificar a identidade aprovada da web e do Android sem alterar a navegação.
- **O que se planeja fazer:** Aplicar o I4 aos ícones, ao lançamento e à abertura, usar a H2 em claro e escuro, verificar os recursos Android e a apresentação em Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** Rodada J, assets/brand, gerador de ícones, HTML, one-ui.css, telas de entrada e cabeçalho, manifest.json e recursos nativos Android.
- **PRs/commits relacionados:** sem PR nesta etapa.
- **O que foi feito:** O ícone I4 passou a identificar o launcher Android, a abertura, o favicon e a instalação web. As camadas adaptativas preservam o ajuste aprovado de 1,6%. A assinatura H2 em curvas usa as variantes clara e escura da biblioteca I8 na abertura, na entrada e onde o cabeçalho exibe Trofia. Os títulos das seções permanecem intactos. A abertura fica acima do login e o formulário permite rolagem em telas baixas.
- **Validação local (20/12/2026):** 1.728 unitários aprovados, Vite com 852 módulos e 16 arquivos na allowlist, CSP aprovada no navegador e recursos Android compilados com processDebugResources. O setup global exigiu App Check antes de iniciar os testes. A execução pública isolada do mesmo spec em Chromium passou em 6/6 cenários Vite e 6/6 legados, em desktop e celular. Abertura e login conferidos em 320, 396 e 1280 px nos dois temas, com troca de tema e cabeçalho desktop verificado isoladamente.
- **Pendências:** Conferência física do launcher e da transição nativa, integração e publicação. Sem alteração na ficha da loja.

### [MARCA-J-MOV] - Abertura animada e entrada no Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Reproduzir a simulação aprovada da assinatura H2 na abertura da web e do Android.
- **O que se planeja fazer:** Pulsar o T durante a espera, revelar a, i, f, o, r e o pingo âmbar após o sinal de prontidão, dissolver a assinatura e mostrar a tela real com deslocamento curto. Conferir os dois temas, movimento reduzido, falha e remoção. Revisar a sequência de UI/UX para a próxima AAB.
- **Recursos/arquivos principais envolvidos:** Curvas H2, vídeos aprovados, index.html, fixture legada, CSS, Chromium e Capacitor.
- **PRs/commits relacionados:** sem PR nesta etapa.
- **O que foi feito:** As curvas da H2 compõem um SVG na camada inicial. A pulsação aguarda o sinal real de prontidão. O recorte libera as letras da direita para a esquerda, seguido do pingo e da dissolução sobre a tela carregada. Movimento reduzido mostra a assinatura estática. Uma falha cancela a saída e mantém o erro disponível.
- **Validação local (20/12/2026):** 1.728 unitários, 8 cenários públicos no Vite e 8 no legado, sem falhas. Build de 852 módulos, allowlist 16, CSP no Chromium, cópia Capacitor e processDebugResources aprovados. Revisão a 320, 396 e 1280 px em claro e escuro revelou contato transitório do f com a folha, removido ao retardar o crescimento do f. Abertura pública conferida quadro a quadro. A sessão autenticada foi restaurada nos testes de pesagens. A transição visual até o Diário no aparelho aguarda auditoria.

### [RV-30 Android] - AAB 37 de revisão visual

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Reunir a nova abertura e as revisões visuais até as pesagens para conferência física.
- **O que se planeja fazer:** Validar o pacote web e a persistência na conta de testes, preparar versionCode 37 em árvore de release separada, compilar o bundle e verificar assinatura e recursos. Após aprovação, publicar somente no teste interno do Google Play e conferir a disponibilidade da versão 37.
- **Recursos/arquivos principais envolvidos:** Vite, Chromium, Capacitor, Gradle, android/app/build.gradle e verificador de segurança Android.
- **PRs/commits relacionados:** sem PR nesta etapa.
- **O que foi feito (20/12/2026):** AAB 37, versão 0.11.0-beta, gerada em 45 s a partir de 0121a54 com versionCode isolado no commit 79fabb8. Inclui I4, abertura H2 (53ee6f4) e RV-28 a RV-30. Preflight sem avisos, 1.731 unitários, CSP, persistência autenticada e duas verificações de segurança Android aprovadas. Conferidos certificado igual ao da 36, integridade do arquivo, animação, Métricas e 16 arquivos idênticos ao build Vite. Cópia verificada em Downloads, trofia-0.11.0-beta-v37-RV00-30.aab, 17.988.235 bytes.
- **SHA-256:** `D5064123695D0F046CEE4EE274137F7CE3550CA0EFC8ADA82C5410CEC379A5AB`.
- **Publicação (20/12/2026):** Google Play Console confirmou a versão 37 (0.11.0-beta) do Trofia como disponível para testadores internos. Dois avisos sem bloqueio por ausência de arquivo de desofuscação e de símbolos de depuração nativos.
- **Pendências:** Correções e provas complementares abaixo. As 336 capturas de RV-28 a RV-30 são de Chromium com dados sintéticos. Sem deploy web ou lançamento em produção.
- **Auditoria física autorizada (20/12/2026):** Instalação da versão 37 confirmada por ADB. Conferir abertura, Métricas e pesagens RV-25 a RV-30 nos dois temas com os originais 01 a 12 e relatório separado. Prioridade alta para o salto vertical antes da pulsação, sem modificar a expansão aprovada. Acompanhamento interativo necessário para verificar cada transição e capturar avisos transitórios. Restaurar o estado inicial do dispositivo ao final.
- **Resultado físico (20/12/2026):** Galaxy 1440 × 3120, AAB 37. Relatório local em UI_visuals/auditoria-device/2026-12-20-v37-RV25-30/Trofia-37-auditoria-Galaxy.pdf, 27 páginas, 24 pares de referência e captura, 6 recortes da abertura e índice SHA-256. Inclusão temporária e abertura do editor nos dois temas. Removida somente a entrada criada em cada prova. Contagem original confirmada após reabertura. Restaurados tema claro do app, espanhol, tela de 30 s e Não Perturbe desligado. Uma reabertura mostrou inglês, sem causa isolada. A seguinte respeitou a seleção explícita de espanhol.
- **Prioridade 1 — abertura (não iniciado):** Nos dois temas, o centro do T sobe 96 px e desce 69 px em vídeo 1080 × 2340. Medir recuos e janela da WebView antes de corrigir a centralização em index.html. Preservar a animação aprovada.
- **Prioridade 2 — confirmação (não iniciado):** O aviso de pesagem no fluxo desloca o botão em cerca de 60 unidades. Rever app-header-navigation.js e weightNotice para sobrepor a superfície inversa prevista no FLOW sem afetar outras mensagens nem a ação de desfazer.
- **Revisão posterior:** Contraste de relatórios, ativação de salvar na edição sem mudanças e persistência de idioma. Estados 01–04 condicionados à manutenção sem plano de perda, meta de gordura ou dias suficientes. O 09 demonstrou músculo, não cintura. Faltam as variantes exatas, sem alterar metas da conta. Nenhuma correção funcional, nova compilação ou publicação nesta auditoria.
- **Correções aprovadas em 20/12/2026 — em andamento:** estabilizar a abertura e depois sobrepor a confirmação de pesagem. Revisar edição sem mudança, contraste de relatórios e idioma no retorno. Provar cada etapa em Chromium claro e escuro, com referências H2 e Metrics Journey, incluindo cintura, metas e previsão com dados isolados. Manter RV-31 separado até a validação. Testes visuais interativos exigem inspeção imediata dos quadros transitórios e dos estados antes de prosseguir.
- **Correções locais de 20/12/2026:** No Android, o gradiente aparece imediatamente e o T só é revelado após 100 ms de geometria estável, com limite de 300 ms dentro dos 900 ms existentes. O teste simula os dois deslocamentos medidos. Abertura H2, curvas, ordem e saída preservadas. O aviso exclusivo de pesagem agora flutua acima do conteúdo, com superfície inversa, topo de 14 mais recuo seguro conforme MetricsScreen.dc.html, laterais de 16, altura mínima 52 e raio 18. Desfazer mantém os 3 segundos e o controle de versão do registro.
- **Ajustes secundários:** Edição preenchida, com salvamento inativo até alteração válida de data ou medida normalizada. Contraste e contorno da indicação de relatórios desativados reforçados intencionalmente em relação ao PNG. A reabertura privilegia o idioma local válido e consulta a conta como alternativa. Login explícito mantém a preferência da conta. A divergência física de idioma ocorreu uma vez e sua origem exata não foi isolada.
- **Verificação local:** 1.735/1.735 unitários, 12/12 casos públicos de abertura Vite no Chromium, build 852 módulos e 16 arquivos permitidos, CSP aprovado. Em 320, 384, 396 e 1280 px nos dois temas, o aviso deslocou o botão em 0 px. Edição, restauração, cintura, composição com meta, previsão e ajuda conferidas com dados isolados. Evidência local em UI_visuals/auditoria-device/2026-12-20-RV37-Chromium com 56 imagens e duas pranchas. Pendentes prova autenticada após liberação da CI concorrente e nova partida física em futura versão Android. RV-31 iniciado depois, em frente isolada.

### [CI-OPT-UI] - Preparação dos campos em dois temas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 22/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar uma recarga redundante na preparação visual dos campos sem perder validações.
- **O que se planeja fazer:** comparar a preparação original e a combinada em NumericField, TemporalField e Métricas, conferir localmente as duas sequências e depois medir com autenticação em janela coordenada. Integração e CI integral pendentes.
- **Recursos/arquivos principais envolvidos:** três specs de campos, Playwright, Chromium e preparação local de idioma e tema.
- **O que foi feito:** piloto local opcional em quatro cenários. No Chromium com página simulada, 36 recargas na preparação original e 28 na combinada somando duas larguras. Sem medição de tempo autenticado e sem ativação na CI. Ver [protocolo](CI_OPT_UI_CAMPOS.md).
- **Tempo decorrido:** pendente de merge
- **Minutos de CI:** 0 min; não iniciado
- **PRs/commits relacionados:** base ca19c17 após #368. Trabalho local separado do diagnóstico de preferências.
- **Compatibilidade:** busca por setTheme, setAppLanguage, recargas e nomes dos três specs em testes e scripts. Preservadas as três matrizes de idioma, preparação da sessão de Métricas, fixture de Despensa, persistência de idioma e verificações de tema e abertura. Descoberta em legado e Vite de 14 casos por configuração mais a preparação. Sem alterações no app Web, Android ou iOS.
- **Dupla conferência de 22/12:** listas de 221 casos idênticas entre base e piloto em cada configuração, segunda simulação de 36 para 28 recargas e inventário estático de 28 specs em CI_OPT_UI_CAMPOS.md. Ainda faltam comparação autenticada, medição de tempo e integração coordenada.

### [RV-39.01] - Suplementos sem sobreposição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Manter notas e ações acessíveis com teclado aberto e preservar a navegação ao sair da edição.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **Tempo decorrido:** 16 h 35 min 24 s
- **Minutos de CI:** 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s)
- **PRs/commits relacionados:** #412, c22870e a f6ca2cf sobre 30d706e, merge bacbf19. Tempo e CI compartilhados pelas duas etapas, contabilizados uma única vez para o PR (dois preflights e três integrais, sem main ou Pages).
- **O que foi feito:** A barra fixa sai apenas com foco em input do cadastro em largura móvel e reaparece ao perder foco. Sobreposição em 24 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.
- **Evidência local:** Chromium com painéis da Despensa em estrutura isolada, altura móvel reduzida para simular teclado, larguras 320/360/384/412/1366, PT/EN/ES e dois temas. O conjunto passou em 60/60 após correção. Unitários de Despensa, cabeçalho e layout desktop passaram em 72/72. Preflight sem avisos. Busca por fr-supp-form, pantry-category-grid, data-pantry-category-tile, pantry-supplement-unit e data-app-nav encontrou pantry-screen.test.js, i8-pantry-shell, pantry-choice-field e desktop-shell. Sem alteração de DOM ou seletores. Web e Android compartilham CSS. Os recortes isolado e unitário usaram a base 9f65bbc. Após sincronização e instalação isolada das dependências ausentes, build Vite de 852 módulos e recorte autenticado em 13e36e9 com i8-pantry-shell e pantry-choice-field em desktop e mobile, quatro casos por projeto e preparação em série (196,67 s). A prova de layout com teclado reduzido é simulada. Sem prova física nova ou validação iOS. A primeira execução na main perdeu o executor durante o legado. A segunda passou no mesmo SHA.

### [RV-39.02] - Nomes das categorias

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Adaptar a grade à largura útil para evitar a última letra isolada sem cortar o nome.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **Tempo decorrido:** 16 h 35 min 24 s
- **Minutos de CI:** 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s)
- **PRs/commits relacionados:** #412, c22870e a f6ca2cf sobre 30d706e, merge bacbf19. Tempo e CI compartilhados pelas duas etapas, contabilizados uma única vez para o PR (dois preflights e três integrais, sem main ou Pages).
- **O que foi feito:** A grade usa até três colunas com mínimo responsivo de 8,5 rem por cartão. Quebra de rótulo em 16 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.
- **Evidência local:** Chromium com painéis da Despensa em estrutura isolada, altura móvel reduzida para simular teclado, larguras 320/360/384/412/1366, PT/EN/ES e dois temas. O conjunto passou em 60/60 após correção. Unitários de Despensa, cabeçalho e layout desktop passaram em 72/72. Preflight sem avisos. Busca por fr-supp-form, pantry-category-grid, data-pantry-category-tile, pantry-supplement-unit e data-app-nav encontrou pantry-screen.test.js, i8-pantry-shell, pantry-choice-field e desktop-shell. Sem alteração de DOM ou seletores. Web e Android compartilham CSS. Os recortes isolado e unitário usaram a base 9f65bbc. Após sincronização e instalação isolada das dependências ausentes, build Vite de 852 módulos e recorte autenticado em 13e36e9 com i8-pantry-shell e pantry-choice-field em desktop e mobile, quatro casos por projeto e preparação em série (196,67 s). A prova de layout com teclado reduzido é simulada. Sem prova física nova ou validação iOS. A primeira execução na main perdeu o executor durante o legado. A segunda passou no mesmo SHA.

### [RV-39.03] - Saídas da câmera

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Diferenciar voltar às opções e sair do reconhecimento sem modificar a captura.
- **O que se planeja fazer:** Conferir o contrato de saídas da câmera no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** image-meal-screen.js, testes de câmera e fixture visual.
- **O que foi feito:** O X encerra o reconhecimento e a seta retorna à etapa anterior. A busca por data-camera-close identificou os consumidores de foco, rótulo e toque. Atualizados os rótulos PT/EN/ES e a prova do ícone. Não houve disparo real.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

### [RV-39.04] - Nota provisória

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Agrupar nutrientes com a mesma lacuna, origem e contagem.
- **O que se planeja fazer:** Conferir o contrato de nota provisória no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** ga-result-card.js e testes de sugestão.
- **O que foi feito:** No cartão de sugestões, agrupar apenas motivos com mesma origem, numerador e denominador. Os testes preservam o caso unitário e distinguem refeição de registros anteriores. Em Chromium, três nutrientes geraram uma justificativa.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

### [RV-39.05] - Legibilidade

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar cortes nos exemplos de nome e ampliar a leitura da fórmula calórica.
- **O que se planeja fazer:** Conferir o contrato de legibilidade no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** i18n.js, one-ui.css, body-metrics-charts.js.
- **O que foi feito:** A linha expandida mostra o nome inteiro, a fórmula usa 15 px, e o gráfico identifica o último valor quando o ponto selecionado é outro. Verificados 75 kg selecionados e 74 kg no último ponto. Busca por foodNamePh identificou pantry-screen.js. Exemplos de 75/74/71 px em PT/EN/ES na medição isolada a 14 px, sem corte do nome da auditoria em uma linha flexível de 220 px.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

### [RV-39.06] - Abertura Android

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Verificar o primeiro quadro e evitar exibir a marca antes da estabilização.
- **O que se planeja fazer:** Conferir o contrato de abertura android no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** index.html, tests/fixtures/index.legacy.html e testes de entrada e abertura.
- **O que foi feito:** Proteção Android antes da primeira pintura, hashes CSP recalculados. Uma versão intermediária atrasou a marca no desktop em um quadro e foi substituída. A base inicial tinha 72 scripts externos. Com o tutorial do iPhone, a simulação combinada conserva 75 externos e inclui a proteção Android entre os 77 scripts totais. Na simulação final de insets em ambos os carregadores, primeira marca Android aos 200–217 ms, desvio vertical absoluto abaixo de 0,001 px. Desktop no quadro inicial.
- **30/12/2026 — revisão local após ad4995b.** A CI 52827693340 passou antes desta correção. Em simulação do código de ambas as entradas com o primeiro quadro atrasado 320 ms, o limite de 300 ms desde o início do carregamento liberava a marca antes da primeira medição estável (amostra visível em 16,7 ms com desvio de 9,6 px). O orçamento de 300 ms agora começa na primeira medição e pode terminar mais tarde em relação ao início da página. Mantidos 100 ms de estabilidade, mínimo de 900 ms e asserção de 70 ms. Simulação corrigida em 200 ms sem desvio. Hash CSP atualizado. Unitários 24/24, build Vite e recorte público de initial-loading.visual.spec.js:110 com um worker, 4/4 clássico e 4/4 Vite em Chromium móvel e desktop nos dois temas. Sem prova física ou CI do novo ajuste.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

### [RV-39.07] - Seletores do Diário e peso

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Usar os controles locais de hora e data nos fluxos auditados, preservando teclado, limites e cancelamento.
- **O que se planeja fazer:** Conferir o contrato de seletores do diário e peso no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, metrics-screen.js, temporal-field.js, controlador, entradas Web e legado, CSS e I4-B.
- **O que foi feito:** Horários do menu, refeição, água e suplemento e calendário de pesagem usam o idioma do app. Busca por time, date, showPicker, createDiaryScreen e createMetricsScreen cobriu entradas, testes, fixtures e scripts. Migrados mocks, espelho JSX e o preenchimento do I4-B mantendo 12:35 e a asserção de persistência. Escape e Voltar simulado preservaram a janela pai, dia futuro desabilitado. Nenhum título de cenário mudou.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

### [RV-39.08] - Peso atípico

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Avaliar uma confirmação contextual reversível sem bloquear pesos válidos.
- **O que se planeja fazer:** Conferir o contrato de peso atípico no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js e testes de pesagem.
- **O que foi feito:** Proteção de digitação experimental para diferença de um fator de dez ou mais frente ao último peso ou ao original em edição. A primeira ação pede revisão, a segunda aceita. Alterar o rascunho invalida a confirmação. Sem novo limite clínico ou mudança de persistência. Verificados 75 para 1 kg, revisão após editar e gravação normal de 74,5 kg em simulação.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **PRs/commits relacionados:** base inicial 9b6b293, sincronizada com 30d706e e depois com 2d8e834.

**Evidência compartilhada RV-39.03 a RV-39.08, 29/12/2026.** Na base 30d706e com alterações locais, preflight sem avisos e 475/475 testes unitários selecionados. Corrigidos os consumidores de rótulos da câmera e a contagem de scripts da fixture antes do resultado final. Chromium isolado com componentes reais e dados simulados em Pixel 5 e desktop 1366 px, temas claro e escuro, 64 capturas locais em rv39-local. Comparação visual com 6a-camera-idle, 04-log-supplement-dose, 05-add-sheet e 08-log-sheet-weight. Não comprova igualdade integral de telas, câmera física ou dados remotos. Web e Android compartilham os componentes. Sem alvo iOS específico neste recorte. Naquela etapa, sem uso da conta compartilhada ou CI.

**Validação de RV-39.03 a RV-39.08 em 30/12/2026.** Pacote isolado sobre 2d8e834, sem C26-B. Preflight sem avisos, 300/300 unitários em oito arquivos e build Vite aprovado. No recorte autenticado de i4b-add-sheet.visual.spec.js:219, a preparação e as provas em desktop e celular passaram (3/3 em 130,345 s, sem saltos nem instabilidade). A nova sessão manteve o destino e o horário 12:35. Reserva 52774576205 encerrada. A contagem da fixture legada passou a 77 scripts, 75 externos, preservando o tutorial e a proteção inicial do Android. A prova de peso em aparelho e a CI integral continuam pendentes.

### [RV-40.01] - Menu do Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Garantir ícones legíveis e uma saída identificável.
- **O que se planeja fazer:** Aplicar o esboço aprovado, SVGs próprios, idioma, chave de tema e grupos.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, one-ui.css, nutrition-tracker-controller.js.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **O que foi feito:** Aplicados os dez ícones SVG do esboço, subtítulo do idioma e chave acessível. Corrigidos separadores e visibilidade da saída em 320 × 640. Componente real em app-header-navigation.js.

### [RV-40.02] - Origem dos alimentos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Explicitar a origem de cada busca.
- **O que se planeja fazer:** Identificar busca na despensa, leitura de código de barras, descrição de refeição e filtros Minha despensa, Refeições salvas e Base online.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, add-screen.js, meal-result-sheet.js.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **O que foi feito:** Atualizados os três atalhos em diary-screen.js, filtros, busca contextual e identificação da origem no painel de porção. Consulta externa continua explícita. A tradução é local aos componentes.

### [RV-40.03] - Quantidade antes de incluir

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar adições acidentais e incrementos de dez unidades.
- **O que se planeja fazer:** Abrir pelo +, tornar o nome informativo, confirmar, editar ou retirar a seleção e variar unidades de uma em uma.
- **Recursos/arquivos principais envolvidos:** add-screen.js, meal-result-sheet.js, nutrition-tracker-controller.js, testes I4-B.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **O que foi feito:** O nome é informativo. O botão abre a porção, confirma ou edita por ID, permite retirar e preserva a busca. Unidades variam em 1, g e ml em 10. Ajustados NumericField e fluxo autenticado. I4-B preserva 12:35 e usa o contexto original para restaurar, com verificação independente e bloqueio em erro de leitura.

### [RV-40.04] - Refeição pelo horário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar o café da manhã como padrão fixo.
- **O que se planeja fazer:** Sugerir pelo horário local ou escolhido até escolha manual. Preservar edição, origem e rascunho. Sem horários personalizáveis.
- **Recursos/arquivos principais envolvidos:** nutrition-tracker-controller.js, add-screen.js.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** 0 min; não iniciado.
- **O que foi feito:** Definidos os inícios locais 05h00, 11h30, 16h00, 19h00 e 22h30 para café, almoço, café da tarde, jantar e ceia. Antes das 05h00 vale ceia. Escolha manual prevalece inclusive na descrição e na revisão.

**Validação local RV-40 em 31/12/2026.** Trabalho separado sobre 014dd43 (#421), main 9999819. Busca em testes, auxiliares e scripts por tray-name, tray-toggle, placeholder, openStagedMeal, data-create-menu-option, onMealChange e menu-settings. Consumidores atualizados em i4-create-menu, numeric-field, authenticated-flows, manual-meal-result e i4b-add-sheet, sem alterar títulos, limites ou legacyDish. 317 testes unitários selecionados aprovados. Chromium com componentes reais e dados simulados em 320, 390 e 1366 px, claro e escuro, menu PT, busca e registro PT/EN/ES. Após ajuste da altura, seis conferências do menu. Sincronização com a main d1d5295, de árvore idêntica à 014dd43. Build Vite e preparação do mínimo legado com verificação dos digests aprovados. Recorte Vite autenticado no Chromium desktop e móvel com 22/23 em 571,491 s. I4-B passou nos quatro casos, incluindo repetição e persistência de Almoço às 12:35 em nova sessão nas duas larguras. A leitura inicial falha de forma explícita se indisponível. A sessão de restauração fica pronta antes de escrever e a conferência independente confirmou a reposição dos dados iniciais.

O único erro foi a ambiguidade de Cancelar no teclado móvel e no fechamento da porção em numeric-field.visual.spec.js. O teste agora busca a ação dentro do teclado e confirma que ele fechou. Nova preparação e cenário PT/EN/ES nas duas larguras aprovados, 3/3 em 93,062 s, sem pulos nem instabilidade. Reservas encerradas e portas livres. Web e Android compartilham a interface, sem alteração nativa iOS. Pendentes CI integral, integração e conferência física do candidato conjunto com C26-B.
