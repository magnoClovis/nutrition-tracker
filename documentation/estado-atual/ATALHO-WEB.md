# Guia de atalho no navegador do iPhone

R3 aprovada em 29/12/2026. Apenas site no iPhone, antes da primeira entrada normal, sem prompt de instalação. Excluir desktop, Android Web, apps nativos, tablets e modo independente. Pular e concluir suprimem reapresentação por origem e perfil, sem dados de conta. Reabrir pelo login e Configurações.

Safari, Chrome e Firefox: orientar apenas quando a opção existir. No iOS 26 desligar “Abrir como App da Web”. Edge e Opera: orientar via Safari sem inferir suporte. Nenhuma URL transitória ou com credenciais deve ser copiada. Consulta da sequência antes de abrir o menu do sistema. Não confirmar a criação pelo site.

## Integração local em 29/12/2026

Base bacbf19. Marcador trofia.shortcutGuide.seen escrito na apresentação efetiva e ao sair. Sem persistência, uma nova visita pode reabrir o guia. Rotas com consulta, fragmento ou credenciais não têm entrada automática nem manual. Requer dialog.showModal. Edge e Opera copiam apenas https://magnoclovis.github.io/nutrition-tracker/ (rever antes da migração do repositório).

Busca de LoginScreen, SettingsPanel, pendingEmail, hideInitialLoading, openApp, index.legacy.html e consumidores do carregador. Preservados o espelho nutrition-tracker.jsx e os tutoriais anteriores. app-entry.test.js exige os três scripts adicionais em ordem. QA forneceu 14 casos dentro do recorte de 80 unitários aprovados. UIUX reportou 48 fluxos isolados. Build Vite aprovado. Após o build, node scripts/check-shortcut-guide.cjs testa os carregadores clássico e Vite sem servidor ou conta: Chromium com perfil de iPhone, URL de verificação sintética, marcador, Pular, recarga, cinco caminhos, reabertura sem perda de formulário e exclusão standalone.

Pendentes: CI integral, sessão restaurada e Configurações autenticadas, confirmação de menus, acessibilidade e destino em iPhone real e publicação. Simulação não comprova abertura em navegador.
