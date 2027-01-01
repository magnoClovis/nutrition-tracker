# C14-E — Auth, sessão e onboarding recuperável

### [AUTH-EMAIL-1221] - Verificação após login e cadastro

01/01/2027 — Chat: Trofia-Principal. Reconciliação de f25c1d2d com 4f38783c: preservadas as duas origens no resumo e histórico. Passaram 142 verificações focadas e 26 de contrato de armazenamento, build Vite (16 arquivos) e preflight sem avisos. Recorte público com Firebase simulado: 4/4 clássico e 4/4 Vite. Ainda sem prova de entrega, integração remota ou distribuição. Busca por onPendingVerification, fbSendVerificationEmail, EMAIL_DELIVERY_FAILED e textos de envio em hosts, adaptadores REST/SDK, fixtures, mocks e testes. Conferidos app.js, nutrition-tracker.jsx, src/App.jsx, telas de login/verificação, contagem de hooks e preservação do tutorial. Playwright app.smoke.spec.js:137/157, desktop e mobile, um worker por ambiente em paralelo, sem credenciais, 25,5 s e 25,4 s respectivamente. Pedido único no login pendente e recusa após cadastro sem alegar entrega. Classificação local R5: integral exigida. Não houve correio real; validar link, retomada e distribuição separadamente.

29/12/2026 — Reconciliação local de bddc71c sobre 30d706e. Preservados os dois históricos nos conflitos de inserção; sem conflito de código. Conferidos envio explícito, restauração neutra, erro do provedor, reenvio sem cadastro e bloqueio de acesso em login-screen, verify-email-screen, app.js, src/App.jsx, adaptadores REST/SDK e consumidores de teste. Passaram 88/88 unitários de login, verificação, entrada, perfil e recuperação; preflight sem avisos. O aceite do pedido não comprova chegada à caixa postal. Revalidar os fluxos simulados nos dois carregadores após a integração com #415; pendentes CI, prova de recebimento/link em caixa controlada e distribuição Web/Android. Nenhuma mensagem real enviada.

Em 21/12/2026, identificado que o login de conta não verificada abria uma tela que alegava envio sem solicitá-lo. No cadastro, a primeira solicitação dependia da conclusão da escrita do perfil. A métrica agregada de sucesso de uma chamada de código fora de banda não identifica destinatário nem comprova entrega. Consulta somente leitura: transporte padrão, modelo com marcador de link e ação HTTPS. Sem diagnóstico conclusivo de entrega.

| Entrada | Comportamento local |
|---|---|
| Login explícito, senha aceita, verificação pendente | Solicitar um link. Não liberar acesso antes da verificação. |
| Login verificado ou restauração de sessão | Não enviar automaticamente. Sessão pendente restaurada não alega envio. |
| Perfil salvo, pedido recusado | Manter verificação pendente. Permitir novo pedido sem recriar a identidade ou gravar o perfil novamente. |
| Reenvio | Impedir chamadas concorrentes e separar aceitação, erro e limite. Nunca mostrar a mensagem bruta do provedor. |

1.685/1.685 unitários (46 de login/verificação), 4/4 Playwright legado e 4/4 Vite (desktop e mobile, Firebase simulado), build Vite com 16 arquivos permitidos e preflight sem avisos. Falta validar a versão distribuída com caixa de teste controlada: confirmar recebimento, abertura do link, verificação efetiva e retomada do perfil incompleto. Não registrar endereço, token ou URL de ação.

### [BUG-SIGNUP-APPCHECK-2026-12-20] - Recuperação do cadastro Android

- [CI 50634328848](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50634328848) em 6b24dd4: legado aprovado, Vite 208/209. No desktop o menu mostrava “Copia y restauración” e o teste de backup buscava apenas PT/EN. Ajustado o teste para os três idiomas, exigindo o título específico da tela aberta em vez de texto genérico. Sem alteração de produto, conta ou timeout.

- Status: em andamento — Chat: Trofia-Principal
- Data de início: 20/12/2026
- Data de conclusão: não concluído
- Propósito: permitir concluir o perfil sem excluir a identidade já criada.
- O que se planeja fazer: preparar App Check antes da criação e repetição, recuperar perfil ausente após login confirmado, testar regressões, validar CI e depois conferir no Android da Play.
- Recursos/arquivos principais envolvidos: login-screen.js, src/App.jsx, gate de perfil, Firebase Auth e Firestore.
- O que foi feito: triagem somente leitura confirmou identidade criada sem perfil salvo. Cadastro não aguardava App Check antes da escrita; não há trace que prove a causa da recusa. Nenhuma alteração na conta ou nas regras.
- Implementado: Vite aguarda App Check antes de criar a identidade e ao repetir, confere o UID do checkpoint e conserva o mesmo ID de medição. Login com perfil incompleto oferece conclusão explícita em PT/EN/ES, sem recriar a conta. Não há formulário automático em erro de leitura.
- Validação local: 72/72 focados, 1.667/1.667 unitários, build Vite (16 arquivos permitidos), preflight e diff.
- PR #366, [CI 50626850398](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50626850398): no legado, desktop e celular não encontraram o seletor de refeição alvo do Diário; Vite não executou. O teste não preparava a despensa. Em simulação do controlador, despensa vazia impede abrir sugestões; com a fixture isolada de selection-controls o painel abre nas duas inicializações sem gravar no servidor. Os artefatos não comprovam o conteúdo da despensa remota. ChoiceField passa a compartilhar essa fixture, mantendo verificações e prazos.
- PRs/commits relacionados: #366, 52649b1 (preflight 50642079606 e CI 50642079670 verdes), mesclado em 2e30fcf em 20/12/2026 às 19:38:15 UTC.
- Tempo decorrido: 6 h 53 min 35 s
- Minutos de CI: 2 h 47 min 46 s (1 min 16 s leve + 2 h 46 min 30 s pesado)
- Main (fora da soma dos três pares do PR): preflight 50670742815 verde em 28 s; CI 50670742811 aprovada na segunda tentativa em 1 h 06 min 33 s (legado 199 aprovados, 10 pulados; Vite 209 aprovados e CSP verde).
- Prova física pendente: entrar com a identidade existente, confirmar o e-mail se solicitado, concluir o perfil ausente e reabrir o app. Verificar persistência sem recriar a conta nem duplicar medidas. A aprovação na main não atualiza a versão instalada.
- Roteiro de recuperação: entrar com a identidade original, reenviar a verificação se necessário, confirmar o e-mail e escolher Concluir cadastro. A ação verifica novamente e-mail, App Check e perfil no servidor. Se já completo, não sobrescrever. Se parcial, completar nascimento, gênero, atividade, objetivo e parâmetros aplicáveis. Só liberar após releitura válida. Nome e medidas não persistidos devem ser conferidos no perfil; não reconstruir dados por inferência.
- Regressão: validar criação limpa, indisponibilidade antes de Auth, repetição após erro parcial, troca de usuário, reinício e falha de leitura. Não confundir êxito em simulação com prova física.


## Estado

- **Status:** concluído.
- **Início comprovado:** 16/09/2026.
- **Conclusão:** 16/09/2026.
- **Tempo decorrido:** 2 h 27 min 26 s, do primeiro commit ao merge.
- **Minutos de CI:** 63 min 55 s no total — 1 min 12 s leves e 62 min 43 s pesados.
- **Responsável:** Trofia-Principal.
- **Branch:** `codex/c14-e-auth-session-onboarding`.
- **Entrega:** PR #215, merge `b307d29`.

## Propósito

Fechar riscos de autenticação que podem manter uma sessão web além da intenção do usuário, aceitar credenciais abaixo da política aprovada ou deixar uma conta recém-criada com onboarding parcialmente persistido e sem caminho explícito de recuperação.

## Escopo aprovado

1. Exigir no cliente senha mínima de 12 caracteres, sem composição forçada, em cadastro e alteração de senha, com mensagens equivalentes em PT/EN/ES.
2. Oferecer “Manter logado” no login web: desmarcado seleciona persistência Firebase `SESSION`; marcado seleciona `LOCAL`.
3. Preservar persistência adequada no Android nativo, sem aplicar a semântica de fechamento de aba da web ao aplicativo instalado.
4. Não engolir falhas das gravações iniciais do perfil; permitir repetir com segurança a conclusão do onboarding sem criar outra conta.
5. Manter o modal obrigatório de perfil restrito a uma conta recém-criada confirmada; conta existente recebe erro recuperável, nunca o formulário de criação.
6. Cobrir PT/EN/ES, reload, login existente, cadastro novo, falha intermediária, retry idempotente e persistências `SESSION`/`LOCAL`.
7. Alinhar manualmente a política efetiva de senha no Firebase Console antes do encerramento da fatia.

## Achados iniciais

- `firebase-auth-sdk.js` fixa `browserLocalPersistence` durante `initialize()`, sem escolha do usuário.
- `login-screen.js` e `privacy-panel.js` validam apenas 6 caracteres.
- `login-screen.js` ignora falhas de `updateProfile` e de todas as gravações iniciais no Firestore e continua para verificação de e-mail.
- o gate atual já impede conta existente de acessar o modal de criação e será preservado como limite fail-closed.

## Implementação atual

- O adaptador modular deixou de sobrescrever a persistência restaurada durante a inicialização e aplica `SESSION`/`LOCAL` imediatamente antes do login ou cadastro, de acordo com a escolha explícita.
- “Manter logado” aparece somente na web; o Android instalado continua usando persistência local apropriada ao aplicativo.
- Cadastro e alteração de senha exigem 12 caracteres, sem composição forçada, em PT/EN/ES.
- As gravações iniciais do perfil deixaram de ignorar erros. Um checkpoint de sessão com ID estável permite repetir somente a conclusão do onboarding sem criar outra conta.
- O marcador de criação é não sensível, restrito a `sessionStorage` e removido no login normal, logout ou conclusão do perfil; contas antigas continuam fail-closed fora do modal de criação.
- Falha de entrega do e-mail de verificação permanece distinta de falha ao persistir o perfil.

## Validação até o momento

- Testes focados: 83/83 no primeiro conjunto e 33/33 após cobrir separação entre persistência e entrega da verificação.
- Suíte local completa: preflight verde, 1.396 unitários, 48/48 smoke legado, 48/48 smoke Vite e 60/60 cutover.
- PR [#215](https://github.com/magnoClovis/nutrition-tracker/pull/215), mesclado em `b307d29`.
- Preflight documental do PR: verde no run `35120342282`.
- A primeira matriz autenticada (`35120342305`) confirmou preflight, unitários, Worker e Functions, mas revelou uma incompatibilidade do fixture: a nova persistência web `SESSION` não pode ser transportada pelo `storageState` do Playwright para contextos novos. O setup autenticado passou a marcar explicitamente “Manter logado”, usando `LOCAL` apenas no ambiente de teste que precisa reutilizar o estado; a semântica padrão do produto permanece `SESSION`.
- Suíte local completa após o ajuste do fixture: verde novamente — preflight, 1.396 unitários, 48/48 smoke legado, 48/48 smoke Vite e 60/60 cutover.
- CI autenticado real final: run `35126370601` totalmente verde — 1.396 unitários, Worker verde, 74/74 Functions, legado com 103 aprovações e 8 skips Vite-only documentados, e Vite com 111/111 aprovações e zero skips.
- Política de senha do Firebase Console: confirmada manualmente em 16/09/2026 com mínimo 12, máximo 4.096, sem composição forçada e modo **Notificar**. A escolha preserva login de contas antigas potencialmente não conformes; a migração futura para **Exigir a aplicação** está registrada como P11.
- **Alinhamento:** 100%; todo o escopo aprovado foi entregue. A escolha de **Notificar** formaliza uma transição compatível para contas antigas, sem reduzir a exigência de 12 caracteres aplicada pelo cliente a novos cadastros e trocas.

## Critérios de aceite

- login web sem opt-in não reaparece após fechar a sessão do navegador; com opt-in, permanece;
- Android continua com persistência compatível com app instalado;
- nenhuma senha nova abaixo de 12 caracteres passa pela UI de cadastro ou troca;
- falha de persistência no cadastro aparece ao usuário, mantém um estado recuperável e pode ser repetida sem novo `createUser`;
- leitura indisponível ou perfil incompleto de conta antiga continua fora do modal de criação;
- testes focados, suíte completa e CI autenticado real ficam verdes;
- configuração manual do Firebase é confirmada com mínimo 12 e a decisão de compatibilidade fica explicitamente documentada.

## Limites

- nenhuma regra de composição obrigatória será adicionada;
- o modo Firebase **Exigir a aplicação** não será ativado sem transição explícita das contas antigas; essa decisão futura está em P11;
- nenhuma senha, token, e-mail real ou dado de perfil será registrado em documentação ou logs;
- mudanças de provedores de login, MFA e recuperação administrativa ficam fora desta fatia.
