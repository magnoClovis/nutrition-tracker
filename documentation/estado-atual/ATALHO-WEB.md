# Guia de atalho no navegador do iPhone

R3 aprovada em 29/12/2026. Apenas site no iPhone, antes da primeira entrada normal, sem prompt de instalação. Excluir desktop, Android Web, apps nativos, tablets e modo independente. Pular e concluir suprimem reapresentação por origem e perfil, sem dados de conta. Reabrir pelo login e Configurações.

Safari, Chrome e Firefox: orientar apenas quando a opção existir. No iOS 26 desligar “Abrir como App da Web”. Edge e Opera: orientar via Safari sem inferir suporte. Nenhuma URL transitória ou com credenciais deve ser copiada. Consulta da sequência antes de abrir o menu do sistema. Não confirmar a criação pelo site.

## Integração local em 29/12/2026

Base bacbf19. Marcador trofia.shortcutGuide.seen escrito na apresentação efetiva e ao sair. Sem persistência, uma nova visita pode reabrir o guia. Rotas com consulta, fragmento ou credenciais não têm entrada automática nem manual. Requer dialog.showModal. Edge e Opera copiam apenas https://magnoclovis.github.io/nutrition-tracker/ (rever antes da migração do repositório).

Busca de LoginScreen, SettingsPanel, pendingEmail, hideInitialLoading, openApp, index.legacy.html e consumidores do carregador. Preservados o espelho nutrition-tracker.jsx e os tutoriais anteriores. app-entry.test.js exige os três scripts adicionais em ordem. QA forneceu 14 casos dentro do recorte de 80 unitários aprovados. UIUX reportou 48 fluxos isolados. Build Vite aprovado. Após o build, node scripts/check-shortcut-guide.cjs testa os carregadores clássico e Vite sem servidor ou conta: Chromium com perfil de iPhone, URL de verificação sintética, marcador, Pular, recarga, cinco caminhos, reabertura sem perda de formulário e exclusão standalone.

## Publicação Web — 30/12/2026

#417: primeiro commit 28cd04c às 17:21:13 UTC de 29/12, merge a4002c8 às 08:08:43 UTC de 30/12. Árvore 20d2abc idêntica ao candidato 2b70e85. Tempo decorrido: 14 h 47 min 30 s; Minutos de CI: 310 min 31 s (leve: 1 min 20 s; pesado: 309 min 11 s). Leves: 52586122000, 52666596627, 52681067161. Pesados: 52586121939, 52666596698, 52681067174, 52694667891.

As duas últimas integrais do PR e a main 52708995372 passaram com 211 aprovados e 10 pulos no clássico, 221/221 no Vite e CSP verde. Revisão e main repetiram a matriz por escopo; nenhuma repetição interna de caso nessas três execuções. Preflight main 52708995348 e Pages 52723393061 verdes. Página pública e assets/index-DsmHXft1.js retornaram HTTP 200; bundle contém o marcador, o host e o seletor do guia. Verificação de conteúdo não prova o comportamento no aparelho.

Pendente em ATALHO-WEB-I: validar sessão restaurada, Configurações autenticadas, menus, acessibilidade e destino do ícone em iPhone real.

## Incidente na validação do #417 — 29/12/2026

Seguimento em 30/12: autorizado reutilizar a conta primária descartável, não presumir restauração histórica. Legado local 2/2, lease 52666394395. Em 17ac108, preflight 52666596627 e legado aprovados. Vite 52666596698 (job 163005027888): 208/221. Doze falhas em meal-cleanup-session-unverified e uma em desktop-shell.visual.spec.js:87 durante splash-hide, sem causa comprovada para esta última.

Busca por mealFixture, meal-cleanup, identity e valueEncoded: seis fluxos × dois projetos; o Playwright pode codificar todo o registro IndexedDB por um campo opcional undefined. Falha reproduzida antes e corrigida depois em Chromium sintético, sem inspecionar sessões privadas. A fixture projeta somente UID e e-mail para o verificador existente, rejeitando campos ambíguos. Sem mudar o aplicativo, o executor E5, prazos ou política de retry. 20/20 unitários, build Vite e recorte coordenado 15/15 em 6,1 min (preparação, doze fluxos e geometria nos dois projetos). Não comprova o formato exato no runner nem dispensa o gate remoto.

Contraprova independente do incidente: em Chromium offline a perda do registro sintético de autenticação no IndexedDB do cenário preservou a identidade do contexto separado de limpeza. Não comprova recuperação do estado remoto.

Na revisão de Configurações, a busca por TrofiaShortcutHost, createSettingsPanel, window.open e openUrl identificou um objeto local chamado window que ocultava o guia em settings-panel.js, compartilhado por app.js e src/App.jsx. O teste em scripts/check-shortcut-guide.cjs reproduziu a falta do botão após Pular. Removido o objeto intermediário, preservando a chamada injetada do feedback. 28/28 unitários de painel e elegibilidade, build Vite, entrada nos dois carregadores e painel React isolado com sessão simulada passaram, inclusive reabertura e retorno de foco. Não equivale a login real ou teste físico.

Em 28cd04c, preflight 52586122000 aprovado. CI 52586121939, artefato 18174439800: legado 210 aprovados, 10 pulos, uma falha desktop no histórico semanal. O teardown expirou em mealFixture:39 antes de chamar restore; o relatório mostrava login. O êxito mobile não comprova a restauração. Não atribuir causa ao guia ou à base. Vite/CSP não executado. Os valores anteriores estavam apenas na memória do processo; não foi localizada referência confiável nos artefatos. Não repetir nem usar a conta como referência sem resolver essa lacuna.

Após f969ad2, busca de mealFixture, prepareMeal e authenticated-flows identificou seis consumidores, inclusive backup e RV-36. Preservados títulos, prazos, asserções, controles de repetição e conferências finais. Limpeza em contexto separado com estado inicial da suíte, sem página concorrente, comparando identidade antes da alteração e antes/depois de restaurar. Erros continuam bloqueantes. 25/25 unitários no recorte e simulação Chromium offline com sessão original apagada. Não recupera dados anteriores nem comprova restauração real.
