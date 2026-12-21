# Documento 5 — Mudanças técnicas desde 1º de setembro de 2026

**Matriz técnica aprofundada: antes → agora → evidência → limite operacional**

**Base anterior:** `documentation/snapshots/2026-09-01/`.
**Referência atual:** `origin/main` em `4e727679d8b556e89a590b2861acc1b7b53b8b72`.
**Versão nomeada nos manifests:** `0.11.0-beta`.
**Regra de evidência:** merge, CI, rollout controlado, staging, teste interno e lançamento público são estados independentes.

## Guia de uso deste documento

**Propósito:** Explicar como cada fronteira mudou desde setembro e qual evidência permite afirmar seu estado operacional.

**Público-alvo:** Engenharia, segurança, operações, auditoria e revisão de release.

**Escopo:** Aplicação, Firestore, autenticação, App Check, Worker, Functions, Android, CI, staging e gates até o commit de referência.

**Fora de escopo:** Mudanças posteriores ao recorte, lançamento público, disponibilidade contínua e garantias clínicas ou de segurança absoluta.

**Como utilizar:** Use a taxonomia operacional antes da análise. Cada fronteira conecta situação anterior, decisão, implementação, prova e limite residual.

**Convenção de evidência:** Merge, CI verde, rollout controlado, staging parcial, teste Android interno e lançamento público são estados independentes.

**Referência fixa:** versão `0.11.0-beta`, consolidação em 01/11/2026, `origin/main` no commit `4e727679d8b556e89a590b2861acc1b7b53b8b72`. O snapshot registra um estado comprovável do projeto e não equivale a lançamento público.

## 1. Taxonomia operacional usada nesta comparação

| Estado | Critério usado neste documento |
|---|---|
| Código mesclado | O commit-base contém a alteração. Não prova deploy nem ausência de defeitos. |
| CI verde | Um run identificado executou o gate declarado. Não generaliza para toda execução. |
| Rollout de produção controlado | Serviço remoto foi publicado e exercitado com conta/cenário delimitado. Não abre o produto ao público. |
| Staging parcial | Alguns recursos e fronteiras existem, mas o ambiente incompleto continua fail-closed. |
| Android interno | AAB instalado pela faixa interna e testado em aparelho. Não é faixa pública. |
| Lançamento público | Exige gate C25 e evidência de disponibilidade geral. Não comprovado. |

## 2. Matriz por fronteira

### 2.1 — Versão e recorte

- **Antes → agora:** snapshot nomeava 0.10.0-beta → package/web/Android nomeiam 0.11.0-beta
- **Arquivos, componentes e serviços:** `package.json`, Gradle, manifests, `VERSIONING.md`
- **Evidência versionada:** PR #169/merge `0187c90`; commit-base `4e727679d8b556e89a590b2861acc1b7b53b8b72`
- **Decisão e trade-off:** a versão declarada não é usada como prova de distribuição
- **Impacto técnico:** identifica o código comparado e reduz mistura com PRs posteriores
- **Limites comprovados:** `VERSIONING.md` ainda preserva uma linha histórica chamada estado atual para 0.9.0-beta; versionCode interno não é inferível só do Gradle
- **Estado operacional em 01/11/2026:** código mesclado; lançamento público não comprovado
### 2.2 — Diálogos e acessibilidade básica

- **Antes → agora:** cinco usos ativos de `alert/confirm/prompt` → `GenericDialog` com portal, foco contido, Escape/Enter/Back e estados bloqueados
- **Arquivos, componentes e serviços:** componente UMD/ESM, controladores consumidores, CSS e Playwright
- **Evidência versionada:** PR #172, merge `f612de2`
- **Decisão e trade-off:** substituir primitivas do navegador sem mudar contratos de domínio
- **Impacto técnico:** comportamento consistente em desktop/mobile e temas
- **Limites comprovados:** não cobre todos os diálogos futuros; apenas os cinco usos inventariados
- **Estado operacional em 01/11/2026:** mesclado e validado
### 2.3 — Firestore rules e schema

- **Antes → agora:** envelope amplo e falhas de leitura podiam parecer vazio → delete client-side negado, limites raiz/data, allowlists/tipos/tamanhos e leitor profundo fail-closed
- **Arquivos, componentes e serviços:** `firestore.rules`, `firebase-firestore-sdk.js`, `C14_B2_FIRESTORE_SCHEMA_INVENTORY.md`, testes Admin/emulador
- **Evidência versionada:** PRs #174/#175/#178; merges `141da41`, `8d2ddae`, `80bc2ca`; run `33575611133`
- **Decisão e trade-off:** a validação profunda dos seis componentes foi movida das rules ao leitor porque excedia 1.000 expressões; `diff().affectedKeys()` valida mudanças
- **Impacto técnico:** reduz aceitação de documento inesperado sem bloquear toda escrita legítima histórica
- **Limites comprovados:** não afirma sanitização retroativa de todos os documentos; C22 continua único delete administrativo
- **Estado operacional em 01/11/2026:** mesclado e rules publicadas; C14 global ainda parcial

#### Encadeamento técnico

Em setembro, o risco não estava apenas na permissão de escrita. Uma listagem remota que falhasse ainda podia ser interpretada como coleção vazia, e um backup parcial podia parecer completo. C14-A alterou primeiro o leitor e o exportador para propagar a falha e preservar estado recuperável. C14-B1 negou exclusão direta pelo cliente e reservou a remoção integral ao fluxo administrativo C22. C14-B2 acrescentou allowlists, tipos, tamanhos e limites por documento, além de validar mudanças com `diff().affectedKeys()`.

A tentativa de validar profundamente os seis componentes dentro das próprias rules ultrapassou o orçamento de 1.000 expressões do Firestore. A decisão documentada foi manter nas rules a fronteira autorizativa e transferir a verificação estrutural profunda ao leitor fail-closed. O trade-off evita negar toda escrita histórica legítima, mas exige que rules e leitor permaneçam coerentes. Os PRs #174, #175 e #178, os merges `141da41`, `8d2ddae` e `80bc2ca` e o run `33575611133` sustentam esse estado. A evidência não prova que todo documento histórico já foi sanitizado.

### 2.4 — Modelo canônico e compatibilidade C23

- **Antes → agora:** legado já estava fisicamente fechado em agosto → o hardening de setembro preserva schema C23 e valida somente contratos canônicos
- **Arquivos, componentes e serviços:** `nutrition/{uid}`, `data/{key}`, `days/{date}/meals|water|supplements`, importador histórico
- **Evidência versionada:** C23 PRs #107–#112; C14-B2 PR #178
- **Decisão e trade-off:** não reabrir paths antigos para facilitar compatibilidade; aceitar backup antigo somente na entrada
- **Impacto técnico:** rules, backup e exclusão convergem para a mesma árvore
- **Limites comprovados:** export de segurança tem lifecycle de 90 dias; compatibilidade de importação será removida somente conforme decisão futura C15
- **Estado operacional em 01/11/2026:** produção canônica; paths antigos fechados

#### Sequência C22 e C23

C22 retirou do cliente a capacidade de apagar uma conta inteira e construiu uma operação administrativa retomável. A sequência criou Functions separadas, um motor idempotente, lock de escrita, exclusão recursiva, Cloud Tasks com retries e reconciliador. O cliente suspende autosave, bloqueia novas escritas e limpa o estado local quando a operação é confirmada. A prova destrutiva utilizou conta descartável; ela valida o fluxo delimitado, não autoriza tratar qualquer falha futura como resolvida.

C23 executou o corte do armazenamento legado em sete fatias. O inventário paginado falhava fechado; 54 documentos foram copiados, mesclados e verificados antes do cutover. Rules transitórias permitiram leitura controlada enquanto o cliente passou ao destino canônico. Depois de sete dias de observação, exportação, exclusão transacional e fechamento das rules encerraram os caminhos antigos. Backups antigos continuam aceitos somente na entrada. Essa compatibilidade não reabre os documentos `nutrition/{uid}_*` como armazenamento ativo.

### 2.5 — Detalhes e edição do Diário

- **Antes → agora:** ações básicas sem domínio completo de detalhe/movimentação → detalhe somente leitura, edição e movimento preservam ID; avaliação incompatível é invalidada
- **Arquivos, componentes e serviços:** `diary-screen.js`, controlador, menus, snapshots C19 e testes
- **Evidência versionada:** PRs #182/#184; merges `842b7de`, `cadad17`
- **Decisão e trade-off:** preservar identidade do registro e invalidar metadados derivados em vez de copiá-los
- **Impacto técnico:** correção histórica sem recriar item e sem score obsoleto
- **Limites comprovados:** não entrega timeline/calendário I6
- **Estado operacional em 01/11/2026:** mesclado e testado
### 2.6 — Domínio proporcional de estimativas

- **Antes → agora:** foto e descrição tinham caminhos de edição parcialmente distintos → ambas usam recálculo proporcional compartilhado; limite de itens é específico da superfície
- **Arquivos, componentes e serviços:** `meal-estimate.js`, editor compartilhado, foto, descrição, Worker/cliente
- **Evidência versionada:** PRs #186/#188 e #345/#346; merges `3cfe038`, `7069d4d`, `f025e47`, `6f796b1`
- **Decisão e trade-off:** recalcular valores determinísticos no cliente; não pedir nova inferência generativa após cada edição
- **Impacto técnico:** consistência entre origens e correção do limite herdado
- **Limites comprovados:** estimativa continua dependente da qualidade da entrada; limites não são intercambiáveis
- **Estado operacional em 01/11/2026:** mesclado; documentação pós-merge presente
### 2.7 — Auth e persistência de sessão

- **Antes → agora:** persistência web implícita e senha mínima histórica menor → `SESSION` padrão, `LOCAL` opt-in, Android persistente, senha nova ≥12 e perfil incompleto recuperável
- **Arquivos, componentes e serviços:** `login-screen.js`, `profile-validation.js`, Firebase Auth modular, i18n e Console
- **Evidência versionada:** PR #215; merge `b307d29`
- **Decisão e trade-off:** compatibilidade de contas antigas foi mantida; Firebase ficou em Notificar em vez de enforcement de senha global
- **Impacto técnico:** reduz sessão permanente acidental e conta parcial
- **Limites comprovados:** incidentes de reload/perfil permanecem monitorados; não há prova de causa universal eliminada
- **Estado operacional em 01/11/2026:** mesclado; Auth de produção configurado conforme fonte
### 2.8 — App Check nos clientes e Worker

- **Antes → agora:** verificação parcial/observacional → sete clientes enviam token; CI usa debug provider; Worker exige token válido e rejeita ausência com 401
- **Arquivos, componentes e serviços:** `app-check-client.js`, clientes IA, `firebase-app-check-token.js`, Wrangler, workflows e Play Integrity
- **Evidência versionada:** PRs #189/#191/#210; merges `323610e`, `e118872`, `f799a93`; runs `34478874949`, `35024249874`
- **Decisão e trade-off:** observe → prova web/AAB → enforce; bloquear somente depois de confirmar clientes legítimos
- **Impacto técnico:** chamada sem atestação não alcança Gemini
- **Limites comprovados:** debug é restrito ao lane autenticado; staging web ainda sem enforcement e Android staging sem Play Integrity
- **Estado operacional em 01/11/2026:** produção controlada do Worker em enforce; staging parcial

#### Da observação ao bloqueio

O rollout foi dividido para evitar bloquear clientes legítimos antes de provar a cadeia completa. C14-C1 colocou a verificação em observação no Worker. C14-C2 e C14-C3 fizeram os sete clientes de inteligência enviarem token e criaram um provider de debug restrito ao lane autenticado de CI. C14-C4 provou o site publicado e um AAB com Play Integrity. Somente depois C14-C5 tornou a atestação obrigatória.

O Worker rejeita token ausente ou inválido com 401 antes de chamar o provedor generativo. Isso reduz chamadas originadas fora das superfícies aprovadas, mas não substitui autenticação, validação de contrato, CORS ou rate limit. Os PRs #189, #191 e #210, os merges `323610e`, `e118872` e `f799a93` e os runs `34478874949` e `35024249874` comprovam o recorte de produção. O staging web ainda não tinha enforcement e o Android de staging ainda não possuía Play Integrity no commit de referência.

### 2.9 — Worker: limites, tiers e telemetria

- **Antes → agora:** limites fixos e observabilidade menor → HMAC por UID, tiers em observação, 40 s/128 KB, métricas sanitizadas e retenção ≤30 dias
- **Arquivos, componentes e serviços:** Worker, Durable Object SQLite, Analytics Engine/Logs, contratos e Wrangler
- **Evidência versionada:** PR #257/merge `6293899`; rollout #262/merge `859f6fb`; versão `179df5a8`
- **Decisão e trade-off:** medir tiers antes de cobrar; não registrar prompt, foto ou resposta; limitar saída do provider
- **Impacto técnico:** diagnóstico e preparação comercial sem expor conteúdo
- **Limites comprovados:** tiers não aplicam cobrança/entitlement; C30 não iniciado
- **Estado operacional em 01/11/2026:** rollout F1 a 100% com smokes controlados

#### Autoridade e contenção no proxy

O Worker continua sendo a única fronteira que conhece o provedor de inteligência. Ele valida identidade, origem, método, tamanho e contrato antes da chamada externa. O UID é pseudonimizado por HMAC para métricas; prompts, fotografias e respostas não entram na telemetria. O limite documentado de resposta é 128 KB e o timeout é 40 segundos. A retenção das métricas sanitizadas é de até 30 dias.

C14-F1 introduziu tiers apenas observados para medir comportamento antes de qualquer monetização. Nenhum entitlement pago é concedido ou negado por esses tiers. O PR #257, merge `6293899`, o rollout #262, merge `859f6fb`, e a versão `179df5a8` sustentam o rollout a 100% e os smokes controlados. Essa evidência comprova o comportamento exercitado; não prova disponibilidade ininterrupta nem conclui C30.

### 2.10 — IA: contratos estruturados e narrativos

- **Antes → agora:** critérios espalhados e risco de interpretar ausência como zero → política `c08-ai-nutrition-policy-v1`, schemas estruturados e prompts narrativos minimizados
- **Arquivos, componentes e serviços:** `AI_NUTRITION_POLICY.md`, `food-autofill-ai.js`, `dish-description-ai.js`, `pantry-suggestions-ai.js`, `meal-review-ai.js`, Worker
- **Evidência versionada:** PRs #147/#149/#151/#152/#165/#167; merges `67514dd` a `2547a19`
- **Decisão e trade-off:** estruturado para dados que entram no editor; narrativo para explicação/padrões; autoridade numérica continua local
- **Impacto técnico:** respostas malformadas/injeção/IDs desconhecidos falham fechadas
- **Limites comprovados:** Gemini depende de rede; prova real foi controlada e não é validação clínica
- **Estado operacional em 01/11/2026:** mesclado; Worker publicado/validado nas fatias citadas
### 2.11 — Android release

- **Antes → agora:** backup/cleartext/FileProvider e verificações menos estritas → Auto Backup/account transfer/cleartext negados, cache privado e AAB verificado por configuração, manifesto, assinatura, versão e hash
- **Arquivos, componentes e serviços:** AndroidManifest, `file_paths.xml`, Gradle, scripts/testes de release e AAB
- **Evidência versionada:** PR #213/merge `fbb8486`; run `35109617209`
- **Decisão e trade-off:** falhar o build quando configuração release não pode ser comprovada; não gerar artefato sem autorização
- **Impacto técnico:** reduz exfiltração local e release mal configurado
- **Limites comprovados:** versionCode histórico distribuído não é derivável apenas do Gradle; iOS ausente
- **Estado operacional em 01/11/2026:** mesclado; provas internas, não publicação pública

#### Cadeia de release e prova em dispositivo

C14-D alterou a postura do build Android para fail-closed. A geração de release verifica configuração Firebase, manifesto, assinatura, versão e hash antes de aceitar o artefato. O manifesto desativa Auto Backup, transferência de dados e tráfego sem criptografia; o compartilhamento usa cache privado por `FileProvider`. A marca T com folha possui variantes legada, redonda, adaptativa e monocromática geradas de fonte versionada.

Os testes internos incluíram AABs instalados pela faixa interna da Google Play e provas físicas em Galaxy para tema, câmera, flash, cancelamento, retorno do background e edições proporcionais. O PR #213, merge `fbb8486`, e o run `35109617209` comprovam o hardening da cadeia. Os AABs internos citados em CAM-RED comprovam cenários específicos em dispositivo; não comprovam faixa pública, cobertura de todos os aparelhos nem uma versão iOS.

### 2.12 — Câmera e resultado compartilhado

- **Antes → agora:** preview/análise/resultado fragmentados → foto congelada, palco central, flash real, análise full-screen, erros/retry e `MealResultSheet` comum
- **Arquivos, componentes e serviços:** CAM-RED-2–9, Camera Preview 8.0.1, `image-meal-*`, sheet, editor, Galaxy e Play
- **Evidência versionada:** PRs #203/#207/#227/#244/#246/#256/#277/#323; merges documentados de `caeb515` a `9537a9d`
- **Decisão e trade-off:** preservar dois frames e `stop()` anticrash; primeira pintura usa captura bruta enquanto normalização ocorre em paralelo
- **Impacto técnico:** continuidade visual, ação recuperável e edição proporcional compartilhada
- **Limites comprovados:** CAM-RED-10 ainda não iniciado; busca aberta/barcode fora; foto temporária
- **Estado operacional em 01/11/2026:** código mesclado, CI verde e múltiplas provas em faixa interna
### 2.13 — C28: cache, offline e sincronização

- **Antes → agora:** arquitetura offline-first recém-entregue em agosto → hardening posterior opera sobre SDK modular, cache protegido, escrita granular e status observável
- **Arquivos, componentes e serviços:** `firebase-firestore-lifecycle.js`, `firebase-firestore-sdk.js`, `daily-entry-persistence.js`, `firebase-sync-state.js`, IndexedDB
- **Evidência versionada:** C28 PRs #113–#124; merges `c9c5662`–`9e19575`; incidentes/backup PRs #264/#271/#274
- **Decisão e trade-off:** cache persistente só em dispositivo confiável; troca de conta bloqueia e apaga; diffs/lotes evitam autosave agregado
- **Impacto técnico:** resiliência a rede, multi-aba e concorrência
- **Limites comprovados:** IA/busca/exclusão não funcionam offline; algumas corridas históricas de loader permanecem dívida C15
- **Estado operacional em 01/11/2026:** arquitetura mesclada; incidentes adicionais corrigidos/monitorados

#### Do SDK modular ao corte offline-first

C28 foi executado em oito etapas para não trocar transporte, cache e modelo de escrita ao mesmo tempo. F1 coalesceu execuções imediatas e limitou CI autenticado a uma vez por SHA. F2 modularizou Firebase App e Auth e preservou a ponte de App Check. F3 substituiu o acesso Firestore mantendo a fachada usada pelo restante do aplicativo. F4 ativou IndexedDB com lifecycle por conta. F5 tornou os loaders cache-first e deduplicou subscriptions por chave.

As fatias F6A a F6E estabilizaram IDs de mutação, separaram refeições, água e suplementos em documentos granulares, mantiveram leitura híbrida durante o corte e expuseram estados pendente, sincronizado e falha com retry. F7 e F8 fecharam o cutover, backup e rollout. A troca de conta bloqueia escritas, encerra listeners, apaga a base local e só então associa o cache à próxima identidade. Se a limpeza falhar, o bloqueio permanece. Essa escolha pode exigir nova tentativa, mas evita reutilizar dados locais entre contas.

Os PRs #113 a #124 e os merges `c9c5662` a `9e19575` registram a sequência. Incidentes posteriores de loader e backup foram corrigidos nos PRs #264, #271 e #274. Inteligência artificial, busca externa e exclusão administrativa continuam dependentes de rede; offline-first não significa operação integral sem conexão.

### 2.14 — Backup e preview

- **Antes → agora:** leitura permissiva/repetitiva podia gerar arquivo ou preview enganoso → export fail-closed, coalescência por data e normalização histórica somente em memória
- **Arquivos, componentes e serviços:** `firebase-backup-internal.js`, preview/import, histórico PT/EN/ES, sync lifecycle
- **Evidência versionada:** PR #174 e PRs #264/#271/#274; merges `141da41`, `d617840`, `adc4dcf`, `2d40a10`
- **Decisão e trade-off:** não regravar dados persistidos durante análise; recusar parcial em vez de completar silenciosamente
- **Impacto técnico:** medição documentada caiu de 1.793 para 623 requests no cenário observado
- **Limites comprovados:** não extrapolar a medição para toda latência; export offline declara pending writes
- **Estado operacional em 01/11/2026:** mesclado e validado nos recortes
### 2.15 — Functions, IAM, Tasks e Scheduler

- **Antes → agora:** identidade Editor compartilhada e invocadores herdados → build/runtime/scheduler dedicados, callable/processador/reconciliador isolados e invocador residual removido
- **Arquivos, componentes e serviços:** IAM/Cloud Run/Functions/Tasks/Scheduler/Artifact Registry, `functions/src/config.js`, lockfiles
- **Evidência versionada:** PRs #258/#265/#288/#292/#298–#300/#311; merges documentados até `75c5c0e`; execuções naturais HTTP 200
- **Decisão e trade-off:** migrar consumidor por consumidor com baseline e rollback; não revogar Editor sem decisão separada
- **Impacto técnico:** menor blast radius e prova de retry/callable/Scheduler com contas descartáveis
- **Limites comprovados:** `roles/editor` permanece residual rastreado; staging não possui stack equivalente
- **Estado operacional em 01/11/2026:** produção controlada comprovada; C14-F2 concluída com residual explícito

#### Redução de privilégio e retomada operacional

O fluxo de exclusão havia herdado uma identidade ampla com papel Editor. C14-F2 separou build, runtime e agendamento, migrou callable, processador e reconciliador por consumidor e removeu invocadores residuais comprovadamente desnecessários. A estratégia preservou baseline e rollback em cada passo, porque uma revogação única poderia interromper retries ou tarefas já enfileiradas.

As execuções com contas descartáveis provaram callable, retry e Scheduler natural com respostas HTTP 200. Os PRs #258, #265, #288, #292, #298 a #300 e #311, com merges documentados até `75c5c0e`, sustentam o estado de produção controlada. O papel histórico `roles/editor` permanece registrado como residual e não foi removido por inferência. O staging ainda não possuía a stack equivalente de Functions, Tasks, Scheduler e IAM.

### 2.16 — CSP e superfícies de debug

- **Antes → agora:** destinos mais amplos e helpers globais → meta CSP restrita, debug condicionado e verificação do HTML publicado
- **Arquivos, componentes e serviços:** `index.html`, Vite, storage, `verify-csp-policy.js`, Pages, WebChannel
- **Evidência versionada:** PR #294/merge `5dfff2a`; provas desktop/mobile no domínio real
- **Decisão e trade-off:** interpretar corretamente o transporte WebChannel; cabeçalhos codificados no POST não são ausência de proteção
- **Impacto técnico:** reduz destinos possíveis para XSS e exposição de diagnósticos
- **Limites comprovados:** CSP é uma camada, não prova de inexistência de XSS; staging exige política própria
- **Estado operacional em 01/11/2026:** Pages publicado/provado; não implica lançamento do produto
### 2.17 — I1/I2/I3

- **Antes → agora:** loading genérico, cadastro concentrado e política histórica de tema → marca por 900 ms, sete decisões progressivas e tema local v2 claro/escuro/sistema
- **Arquivos, componentes e serviços:** loading/bootstrap, login/perfil, `theme-policy.js`, Configurações, i18n e Playwright
- **Evidência versionada:** PRs #280/#293/#321; merges `b0e20f4`, `f09ac0b`, `76b71eb`
- **Decisão e trade-off:** não corrigir runtime reduzindo espera ou aumentando timeout do teste; tema migra uma vez e depois respeita escolha
- **Impacto técnico:** prontidão explícita, menor carga cognitiva e preferência previsível
- **Limites comprovados:** tema não sincroniza; incidentes intermitentes continuam monitorados
- **Estado operacional em 01/11/2026:** mesclado; I3 também validado em AAB interno 28
### 2.18 — I4-A/I4-B

- **Antes → agora:** entrada direta fragmentada e coordenação de destino/horário dispersa → menu de quatro caminhos + sheet com destino, horário, repetição recente e Undo
- **Arquivos, componentes e serviços:** navegação, `add-screen.js`, sheet, ChoiceField/TemporalField, marca/ícones, i18n e Playwright
- **Evidência versionada:** PR #332/merge `b00f7e5`; PR #337/merge `3657dde`; closeout #347/merge `9ba057d`
- **Decisão e trade-off:** reutilizar fluxos existentes e provar fonte/destino com identidades separadas; barcode fica fora
- **Impacto técnico:** criação mais encontrável e repetição reversível
- **Limites comprovados:** I4-C bandeja/pesquisa não iniciada; nenhum deploy/AAB/Play alterado por I4-B
- **Estado operacional em 01/11/2026:** mesclado; CI do PR e main verde
### 2.19 — I8-A

- **Antes → agora:** acordeões de alimentos/refeições/suplementos → shell com contagens, busca, quatro segmentos, filtros e categorias derivadas
- **Arquivos, componentes e serviços:** `pantry-screen.js`, controlador, modelos existentes, CSS, i18n, Playwright e mock Open Food Facts
- **Evidência versionada:** PR #340; merge/base `4e72767`; gate local 1.572 unitários, legado 185+10, Vite 195 e cutover 60/60
- **Decisão e trade-off:** preservar schema/persistência e filtrar somente 503 deliberado do host opcional exato
- **Impacto técnico:** melhora navegação sem reescrever dados
- **Limites comprovados:** documentação viva ainda diz em andamento/draft; I8-B/C não iniciadas
- **Estado operacional em 01/11/2026:** código mesclado; fechamento documental contraditório
### 2.20 — C14-H staging

- **Antes → agora:** não havia ambiente separado → projeto/apps/Auth/App Check web/manifesto/CSP parciais, com fronteiras Web/Functions/Worker fail-closed
- **Arquivos, componentes e serviços:** `trofia-staging`, `config/staging-environment.json`, Vite, `.firebaserc`, Wrangler, scripts, Firebase/Cloud
- **Evidência versionada:** PRs #315–#343; merges #320 `240d4d4`, #330 `74a988a`, #334 `6499845`, #341 `364eb4d`, #343 `04a77bc`
- **Decisão e trade-off:** mesclar verificadores antes de provisionar recursos; campos vazios bloqueiam build/deploy; alerta €1 não é cap
- **Impacto técnico:** reduz risco de mistura entre contas/projetos
- **Limites comprovados:** sem Worker/DO/Functions/Tasks/Scheduler/IAM/CI lane/Android/matriz completa; App Check web sem enforcement; nenhum deploy staging
- **Estado operacional em 01/11/2026:** parcial e fail-closed; C14-H aberta

## 3. Relações causais principais

### 3.1 C23 → C28 → C14-B2

C23 fechou fisicamente caminhos antigos e definiu a árvore canônica. C28 pôde então trocar REST por SDK modular e granularizar o dia sem manter dois sistemas de escrita. C14-B2, por sua vez, endureceu rules sobre um schema conhecido. Inverter essa ordem teria exigido rules para formatos em movimento ou compatibilidade operacional indefinida. O trade-off foi manter importação histórica isolada e aceitar que validação profunda de componentes ficasse no leitor quando o orçamento de expressões das rules se esgotou.

### 3.2 C20/C19 → C08

O score determinístico e o snapshot aceito definem os números e a integridade histórica. Só depois a política de IA pôde receber metas/totais/cobertura já calculados e limitar o modelo a estimar ou explicar. Isso impede que uma resposta narrativa altere silenciosamente nota, total ou histórico.

### 3.3 C14-C → C14-F1 → C30

App Check prova origem; F1 cria pseudonimização, limites e tiers observados. Cobrança/entitlements C30 ainda precisa de verificação de compra, estados de assinatura e fonte de verdade no backend. Observar um tier no Worker não concede nem restringe benefício pago.

### 3.4 CAM-RED → I4

CAM-RED criou captura e resultado reutilizável. I4-A apenas escolhe o caminho e I4-B coordena destino/hora/repetição. I4-C, ainda futura, deve usar o mesmo `MealResultSheet`; não deve introduzir outro editor.

## 4. Matriz de gates e alcance

Os gates abaixo respondem a perguntas diferentes. Teste local comprova o comportamento exercitado naquela máquina; CI verde comprova o workflow daquele SHA; rollout controlado comprova uma publicação e um cenário delimitado; AAB interno comprova instalação e uso na faixa interna. Nenhum desses estados, isoladamente, demonstra lançamento público. O gate C25 permanece a fronteira documental para essa afirmação.

| Fronteira | Gate comprovado | Alcance | Não comprovado |
|---|---|---|---|
| Firestore/rules | emuladores, Admin fail-closed, run pós-deploy | schema e mudanças permitidas | ausência de todo documento histórico inesperado |
| Worker | unitários/runtime, smokes reais, App Check | endpoints e clientes cobertos | disponibilidade ininterrupta e tiers pagos |
| Functions | testes puros/emulados, contas descartáveis, Scheduler natural | exclusão e identidades publicadas | stack equivalente em staging |
| Android | scripts release, AAB interno, Galaxy | artefatos e cenários citados | faixa pública, iOS, todos os aparelhos |
| UI | legado/Vite, desktop/mobile, PT/EN/ES, cutover | contratos dos cenários | todo estado futuro ou redesign ainda planejado |
| Staging | verificadores negativos e identidades parciais | bloqueio de mistura | ambiente completo ou rollout |

## 5. Contradições e lacunas preservadas

1. I8-A está no commit-base via PR #340, mas documentos vivos ainda registram “em andamento” e “PR draft”.
2. `VERSIONING.md` preserva 0.9.0-beta como “estado atual” histórico, enquanto manifests nomeiam 0.11.0-beta.
3. O Gradle versionado não prova qual `versionCode` foi distribuído em cada rodada interna.
4. `roles/editor` residual não foi revogado; existe item separado e não há atestado de risco eliminado.
5. Incidentes de reload/sessão/perfil permanecem sob investigação ou monitoramento; repetição verde não determina causa universal.
6. Staging parcial não possui recursos remotos, Android e matriz completos.
7. Não há evidência de lançamento público nem entrega iOS.

## 6. Fontes verificadas

- snapshot imutável `documentation/snapshots/2026-09-01/`;
- `RESUMO-STATUS.md`, `ROADMAP.md`, `BUG-INVENTORY.md`, `VERSIONING.md`;
- `AI_NUTRITION_POLICY.md`, `NUTRITION_SCORE.md`, rules, Worker, Functions, Android e workflows;
- documentos C14, I2, I3, I8 e CAM-RED-9 em `documentation/estado-atual/`;
- `git log --first-parent` até `4e727679d8b556e89a590b2861acc1b7b53b8b72` e PRs/commits indicados em cada fronteira.
