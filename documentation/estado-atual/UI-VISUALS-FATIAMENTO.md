# Distribuição dos visuais `UI_visuals`

## Estado desta análise

- **Data da revisão:** 12/10/2026.
- **Origem auditada:** `UI_visuals/`, com 132 PNGs, 21 HTMLs, 6 arquivos JavaScript, 6 JSXs e 6 documentos Markdown.
- **Autoridade:** PNGs e documentos de fluxo são a especificação visual e comportamental recebida; os HTMLs/JSX são referência interativa, não código a copiar. Dados, datas, metas e refeições exibidos são mock data.
- **Prioridade aprovada:** redesenhar as quatro abas principais — Diário, Alimentos/Despensa, Semana e Métricas — antes de aprofundar superfícies secundárias que não sejam pré-requisitos dessas abas.
- **Cobertura comprovada:** a pasta contém especificação completa para as **quatro** abas principais: Diário, Alimentos/Despensa, Semana e Métricas. O pacote de Métricas foi auditado em 11/10/2026 e substitui o placeholder anterior da I10 por quatro fatias implementáveis.
- **Implementações em curso preservadas:** I4-A foi concluída e mesclada no PR #332; em 12/10/2026 o usuário antecipou expressamente a I4-B para execução paralela a I8-A/I10-A. CAM-RED-9 e seus gates/prova física permanecem independentes deste fatiamento.

## Inventário e precedência das fontes

1. `trofia-diary-timeline-calendar-add-sheet/`: Diário Timeline v2, calendário, histórico e fluxo Adicionar.
2. `trofia-diary-supplements-notes-meal-detail/`: extensão do Diário com nutrientes, suplementos, notas e detalhe expansível; quando houver conflito, `DiaryTimelineV3.dc.html` prevalece sobre a Timeline v2.
3. `trofia-foods-tabs-categories/`: aba Alimentos/Despensa com alimentos, refeições salvas, suplementos, categorias, favoritos e busca local/base aberta.
4. `trofia-week-overview/`: aba Semana com janela móvel de sete dias, banco calórico, gráficos, recortes treino/descanso, médias e análise por IA.
5. `trofia-metrics-journey/`: aba Métricas com Progresso/Metas, jornada, gráficos, composição corporal, histórico, pesagens e edição do perfil/metas.
6. `handoff/`: consolidação anterior do Diário/Adicionar/câmera. Serve para rastrear decisões compartilhadas, mas não reabre CAM-RED-7/8/9 e não prevalece sobre os cinco pacotes mais específicos acima.

Os estados claro e escuro dos PNGs foram conferidos. A composição é consistente em tipografia, raios, superfícies tonais, barra inferior, ação central, sheets e estados vazio/preenchido. Hexadecimais externos orientam a aparência, mas devem ser mapeados aos tokens do `one-ui.css` e comprovados por contraste no runtime.

## Distribuição por família

### Família I4 — entrada e criação compartilhada

#### I4-A — ação principal e menu de criação

- ação central/FAB e menu já aprovados;
- foto, descrição, montagem manual e refeição salva;
- foco, Android Back, alvos, movimento reduzido e encaminhamento aos fluxos existentes;
- identidade instalada “T + folha” em Android e web dentro do mesmo gate.
- implementação, gate local integral e CI concluídos; o PR #332 foi mesclado em `b00f7e5aa5be1b74cfe7d3209a0129a3166e928f`.

#### I4-B — orquestração do sheet Adicionar

- **Concluída em 01/11/2026** no PR #337, mesclado em `3657dde9243facbbea6982b739d4de631d543275`;
- a fixture autenticada de repetição foi isolada em fonte D−11 e destino D−12: o SHA final `833aea4` exige uma cópia no destino após repetir, zero após Undo e preservação da fonte, sem alterar runtime, Auth, Firestore, rules, timeout ou retry. O preflight `41311971579` passou em 30 s, o CI `41311971507` em 51 min 21 s e o CI da main `41323656471` em 52 min 48 s, com preflight da main `41323656496` em 28 s; todos verdes;
- destino da refeição e horário;
- repetição recente com Undo;
- entrada manual e retorno ao contexto que abriu o sheet;
- Barcode continua pendente de decisão específica, pois não foi aprovado junto ao menu I4-A.

#### I4-C — pesquisa e bandeja de refeição

- busca do fluxo Adicionar, filtros e seleção cumulativa;
- bandeja inferior com totais e ação Revisar;
- revisão no `MealResultSheet` existente, sem novo resultado paralelo.

I4-C não é a busca permanente da aba Alimentos: ela monta uma refeição no contexto do sheet Adicionar. A busca e a gestão da biblioteca pertencem à I8-C.

### Família I6 — aba Diário

#### I6-A — cabeçalho, resumo e navegação

- título, data, Hoje contextual e avatar por iniciais/foto abrindo Configurações;
- treino/descanso, resumo de proteína/calorias/água e frase do dia;
- barra inferior compartilhada e encaixe com a ação I4-A;
- composição desktop própria preservando o contrato D2.

#### I6-B — timeline diária e hidratação

- água rápida/favorita/personalizada e Undo;
- timeline de refeições e água, marcador Agora, vazio e slot da próxima refeição;
- ordenação, conteúdo longo e estados vazio/parcial/preenchido.

#### I6-C — histórico semanal, mensal e salto de período

- faixa semanal com gesto/setas;
- calendário mensal e seletor mês/ano;
- limites entre primeiro registro e hoje;
- agregações pelos loaders/cache, sem leitura individual por célula.

#### I6-D — nutrientes e atalhos de IA

- atalhos para os fluxos de IA já existentes;
- sheet de macros e micronutrientes com cobertura explícita;
- nenhuma coleta, endpoint ou alegação nutricional nova.

#### I6-E — suplementos e notas temporizadas

- ações rápidas e eventos na timeline;
- doses múltiplas, horário, Undo, offline e restauração;
- migração de nota e qualquer mudança de schema/rules dependem de contrato da frente Principal.

#### I6-F — detalhe expansível de refeição

- uma refeição expandida por vez;
- itens, gramas, macros, avaliação e suposições existentes;
- mover horário/categoria, salvar e excluir com sincronização/Undo/`GenericDialog`;
- reutilização de `DIARY-MENU-A`, `PHOTO-03` e do domínio de recálculo atual.

### Família I8 — aba Alimentos/Despensa

#### I8-A — shell, abas e categorias

- cabeçalho e contagens reais de alimentos/refeições/suplementos;
- busca visível, controle segmentado Alimentos/Refeições/Suplementos/Categorias e barra inferior comum;
- filtros locais, grade de categorias e lista interna com estados vazios;
- loading, listas longas, claro/escuro, mobile e composição desktop própria.

O pacote usa o rótulo inglês `Foods`; PT-BR deve preservar o termo aprovado pelo produto — atualmente Alimentos/Despensa — e não será renomeado por tradução literal silenciosa.

Na base reconciliada `a9aa0c5`, o gate serial autenticado de 31/10/2026 passou com preflight sem avisos, 1.572/1.572 unitários, smoke legado com 185 aprovações e 10 skips estruturais, Vite 195/195, CSP verde, cutover 60/60 e build de 848 módulos/allowlist 14. Após um CI posterior registrar como erro de console apenas o 503 proposital do mock da API opcional Open Food Facts, o helper passou a ignorar somente essa combinação de origem e status; o recorte Vite de 5 cenários, preflight, 1.572/1.572 unitários e build de 848 módulos/allowlist 14 passaram. O gate autenticado integral e o CI funcional do SHA técnico final `83d7b2f` ficaram verdes; o PR #340 foi mesclado na `main` por `4e72767` em 01/11/2026. Resta apenas a CI pós-merge da `main` e o registro documental final exclusivamente documental.

Após o merge técnico, a CI da `main` identificou que a fixture de backup era escrita antes de a fachada Vite e a sessão autenticada estarem prontas. A correção #353 espera a sessão exposta antes da escrita e separa legado/Vite em jobs autenticados sequenciais com guarda de 90 minutos, sem mudar contrato, Auth, Firestore, deadlines ou retries. As provas focadas passaram 3/3 cada; o run final do PR e a CI pós-merge `41637759086` ficaram verdes com preflight sem avisos, 1.578/1.578 unitários, legado 191 aprovados + 10 skips estruturais, Vite/CSP 201/201 e build de 848 módulos/allowlist 14. O fechamento documental da I8-A depende apenas do merge deste PR.

#### I8-B — cartões, porções e ações da biblioteca

- linhas recolhidas/expandidas com uma expansão por vez e `aria-expanded`;
- stepper de porção, macros recalculadas, favorito, editar, excluir e Undo;
- adicionar alimento/refeição ao Diário e registrar dose de suplemento;
- reutilização dos modelos atuais de despensa, refeições salvas e suplementos, sem schema novo por aparência.

#### I8-C — busca unificada e base aberta

- resultados locais imediatos, normalização sem acentos, ranking existente e debounce da base aberta;
- separação visual entre biblioteca e base, salvar item externo na biblioteca e estados sem resultado;
- Barcode permanece fora até decisão coordenada com I4-B e auditoria de ciclo de vida da câmera/scanner;
- o sheet `+ Novo` continua usando o formulário atual, porque seu redesenho não foi definido pelo pacote.

### Família I9 — aba Semana

#### I9-A — contrato semanal, banco calórico e resumo

- janela móvel dos últimos sete dias terminando hoje;
- hoje excluído de médias e banco até o encerramento civil do dia;
- banco `Σ(meta − consumido)`, dias registrados, médias e meta de proteína;
- metas históricas treino/descanso resolvidas por data, água incluída e estados sem dados.

#### I9-B — gráficos configuráveis e detalhe do dia

- gráficos de proteína, calorias, carboidratos, gordura, fibra e água em ordem fixa;
- seleção persistida por usuário, Protein/Calories como padrão e possibilidade de zero gráficos;
- metas por dia, hoje com progresso parcial, hit area acessível e sheet do dia;
- abrir/logar o dia diretamente no Diário sem toast substituindo navegação real.

#### I9-C — comparação treino/descanso e médias de refeições

- médias separadas por tipo de dia;
- médias de refeição dos últimos 30 dias, ordenadas por proteína;
- reuso de `aggregateMealAverages`, `resolveHistoricalGoals` e loaders existentes;
- exportação sai da Semana e permanece responsabilidade de Configurações.

#### I9-D — análise semanal consolidada

- unificar feedback semanal e padrões de 30 dias em um card de IA;
- execução paralela, sucesso parcial, erro recuperável, atualização e salvamento combinado nas notas;
- esconder sem dias registrados e não criar endpoint novo;
- nota temporizada depende do contrato I6-E; até lá, usar o salvamento de nota existente.

### Família I10 — aba Métricas

#### I10-A — shell, jornada e estado atual

- cabeçalho, segmentos Progresso/Metas com seleção por sessão, navegação compartilhada e retorno ao topo;
- card Jornada, progresso do plano, previsão e CTA de pesagem;
- tiles Peso/IMC/TMB, skeletons, primeiro uso, uma única pesagem e ausência de altura;
- preservação dos hooks `metrics-measures`, `metrics-current` e da composição desktop D4.

#### I10-B — gráficos, composição e previsão

- seleção persistida de gráficos e intervalo global persistido por usuário;
- Peso/TMB/gordura/cintura/músculo com estados sem dados e linhas-alvo reais;
- composição corporal e meta de gordura usando `body-metrics-model.js`;
- progresso/previsão e relatórios avançados usando os contratos existentes, sem endpoint novo.

#### I10-C — pesagens e histórico determinístico

- sheet de nova pesagem com data e campos Peso/Gordura/Cintura/Músculo;
- validação equivalente ao `NumericField`, substituição por data e confirmação de persistência;
- histórico compacto, edição, exclusão, paginação e Undo;
- falha/offline preserva a entrada e restauração cobre todas as mutações.

#### I10-D — metas, perfil e objetivos nutricionais

- seção Metas com alvos diários de treino/descanso;
- lista de perfil para atividade, objetivo, altura, meta de gordura, kg, semanas, ajuste calórico e proteína/kg;
- objetivos nutricionais Auto/Personalizado com `ChoiceField`/`NumericField` e callbacks existentes;
- recálculo, PT/EN/ES, acessibilidade e persistência sem criar schema visual paralelo.

### I7 — domínio transversal de metas e consistência

Pertencem à I7, não ao CSS das abas:

- classificação diária `meta atingida`, `parcial` e `sem registros`;
- pontos de status na faixa/calendário e totais mensais;
- frases motivacionais e slot “normalmente cerca de ...” quando derivados de metas/médias;
- contador opcional e preferência para desativá-lo.

I6 e I9 podem exibir esses dados, mas devem consumir uma classificação única. O material ainda não define completamente o contador opcional da I7.

## Limites e dependências

- **D2:** mocks são mobile; cada família deve preservar o desktop já entregue e acrescentar composição larga própria.
- **I5:** Configurações não integra o caminho crítico atual. O avatar pode abrir a tela existente; quando o novo desenho solicitado for recebido, ele será auditado como reabertura `I5-R` e subdividido sem apagar nem reclassificar entregas históricas anteriores.
- **CAM-RED-7/8/9:** captura, análise e resultado são reutilizados. Nenhum PNG reabre câmera ou amplia a auditoria física.
- **Persistência:** qualquer schema/rules/migração descoberto por I6-E, I8 ou I9 vira pré-requisito explícito da frente Principal.
- **Navegação compartilhada:** Diário, Alimentos, Semana e Métricas usam a mesma barra; sua geometria e ação central devem ter uma única implementação e cobertura comum.
- **Testes:** toda fatia que alterar design, função ou background deve atualizar helpers, seletores e provas visuais no mesmo PR para que os gates futuros descrevam o runtime novo.

## Ordem priorizada

1. concluir I4-A já em andamento, porque a navegação/ação central é pré-requisito compartilhado;
2. **passagem de núcleo visual:** I6-A/I6-B → I8-A → I9-A → I10-A;
3. **passagem de conclusão funcional:** I6-C/I6-D/I6-F → I8-B/I8-C → I9-B/I9-C/I9-D → I10-B/I10-C/I10-D;
4. I4-C — completar pesquisa/bandeja do fluxo Adicionar depois de estabilizar as quatro abas; a I4-B foi antecipada por decisão explícita em 12/10/2026 e passou a avançar em paralelo;
5. I6-E e I7 — somente após os contratos de persistência/domínio aplicáveis;
6. I5-R — somente quando o novo pacote de Configurações for recebido e aprovado.

A estratégia em duas passagens coloca rapidamente as quatro superfícies principais no novo sistema visual e depois conclui cada contrato profundo sem misturar grandes domínios no mesmo PR. Dentro de cada passagem, as fatias são sequenciais porque compartilham navegação, `one-ui.css`, helpers e snapshots; trabalho paralelo só é seguro quando o diff e o gate autenticado não se sobrepõem.

## Revisão visual Android · RV-00 a RV-35

Plano aprovado em 17/12/2026. O registro abaixo complementa a distribuição anterior. A [matriz](Matriz-blocos.csv) identifica as páginas por estado e tema. Os números são locais ao PDF Trofia-auditoria-integral.pdf, em UI_visuals/auditoria-device/2026-12-16-atual/Auditoria-integral. Manter imagens pessoais fora do Git.

Cada bloco exige desenho, antes e depois com tema, dados e rolagem equivalentes, teste focado, revisão dos componentes compartilhados e nova prova após correção. Comparar dimensões normalizadas, contraste, ícones, fontes, margens, foco e sobreposições. Validar cada bloco no Chromium em ambos os temas e corrigir divergências antes de avançar. A prova conjunta no Android fica para depois de RV-08 por orientação do usuário. Sem avanço dependente enquanto houver falha. Revisões pessoais após 08, 15, 24 e 34, com revisão integrada em 35. As 54 entradas sem captura ficam em fila separada.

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
- **Prova de saída:** Validar os hashes de cada par, a cobertura documental e a reprodução da navegação antes da edição.

### [RV-01] - Navegação inferior e botão +

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Liberar o conteúdo coberto pelo botão e identificar cada destino por ícone e legenda.
- **O que se planeja fazer:** Recompor a barra com quatro ícones e legendas, seleção, centro e área de gesto. Tirar o + de cima do conteúdo.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html e PNGs dos dois temas.
- **O que foi feito:** A barra de 72 px usa quatro ícones de 20 px, legenda e ação central de 58 px. O botão deixou de herdar a posição fixa global. O menu foi compartilhado entre abas. Duas falhas iniciais de contrato de desktop foram resolvidas incorporando a regra à seção existente. Validação final com 165 testes focados aprovados, 48 combinações móveis em Chromium isolado e checagem de desktop a 1024 px. Centro em 198 px na largura de 396 px. Faltam prova física no Android e validação integrada. Comparativos locais em Auditoria-integral/RV-01. O Capacitor usa dist e o versionCode versionado é 2, inferior ao 31 auditado. Rever a numeração antes de empacotar.
- **Prova de saída:** Abrir as quatro abas, tocar no centro e rolar até o fim. Nenhuma seta, ação ou campo coberto. Fechar a folha e voltar à aba de origem.

### [RV-02] - Conteúdo próprio de cada aba

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar que um resumo de outra aba desloque o início da tela.
- **O que se planeja fazer:** Isolar o resumo e a saudação do Diário. Definir o início da rolagem em Alimentos, Semana e Métricas sem refazer seus cartões.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, pantry-screen.js, week-screen.js, metrics-screen.js, one-ui.css, referências DiaryTimeline, FoodsScreen, WeekScreen e MetricsScreen em HTML e PNG nos dois temas.
- **O que foi feito:** No layout móvel, Alimentos, Semana e Métricas abrem com título próprio, sem data, saudação, progresso ou resumo do Diário. O limite inicial passou a coincidir com o de redimensionamento abaixo de 1024 px. Ajuda e configurações permanecem ao lado do título como adaptação funcional. Corrigidos o parâmetro ausente em Métricas e a margem anulada pela cascata na Semana (14 px entre topo e conteúdo). Passaram 222/222 testes focados e 64 cenários no Chromium isolado (4 abas × 2 temas × 8 larguras de 320 a 1024 px), com remontagem, troca, retorno e restauração simulada de rolagem. Regressão RV-01 aprovada nas 48 combinações móveis e em desktop. Comparativos locais em Auditoria-integral/RV-02 com dados sintéticos e área superior simulada de 28 px. A posição de + Novo, o período semanal e os cartões seguem em RV-16, RV-22 e RV-25. Validação integrada pendente, prova física após RV-08.
- **Prova de saída:** Abrir cada aba a frio, sair e voltar. Distinguir rolagem preservada de conteúdo indevido. Conferir título, barra de sistema e ajuda.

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
- **Prova de saída:** Conferir hoje, dia anterior, futuro e dia de dois dígitos. Sete dias e duas setas visíveis. Mudar data por toque e gesto. O treino continua acessível uma vez.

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
- **Prova de saída:** Comparar zero, parcial e excesso. Trocar treino e data, validar totais e conferir que o bloco 03 não se moveu.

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
- **Prova de saída:** Verificar dia vazio e preenchido, nomes longos e último comando. Comprovar que o + não cobre suplemento ou análise.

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
- **Prova de saída:** Abrir mês de seis linhas, selecionar dia anterior e voltar a hoje. Fundo sem interação, foco restaurado e nenhuma aba sobreposta.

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
- **Prova de saída:** Abrir com dia vazio e com dados. Verificar legibilidade no escuro, recuos e diferença entre zero e desconhecido.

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
- **Prova de saída:** Cancelar sem alteração e registrar uma vez em dados de teste. Conferir g, mg e UI, retorno e notas.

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
- **Segunda rodada local de 18/12/2026.** A revisão de um alimento exibe porção ajustável e quatro indicadores. O lote mantém edição por item. Retirar o último alimento preserva cabeçalho e retorno à busca. Ajustados nomes e ações das refeições salvas, espaço para energia no Diário, setas e rótulos do menu, fundo da descrição e prioridade do leitor na entrada por código. Mantidos horário, destino, modelo e digitação manual.
- **Validação local.** Chromium móvel e desktop nos temas claro e escuro, 48 cenários de revisão individual e lote e 24 de revisão vazia em PT/EN/ES. Recorte Vite autenticado com 11 aprovações incluindo preparação, lock e quatro portas liberados. O ajuste posterior do cabeçalho vazio foi conferido no Chromium e nos unitários. Total de 1.678/1.678 unitários e preflight sem avisos. Sem publicação. A contraprova no aparelho pertence ao RV-15.34.4.

#### Conferência das divergências da versão 34

Origem em `UI_visuals/auditoria-device/2026-12-18-v34-RV00-15/Achados.csv`, 67 capturas de 34 estados. Seis capturas de Alimentos, Semana e Métricas estão classificadas como futuras. As medidas abaixo são CSS px no Chromium. As pranchas originais são móveis. No desktop foi conferida a adaptação centralizada, sem extrapolar coordenadas do celular.

| Área e referência original | Decisão e evidência nos dois temas |
| --- | --- |
| Hoje e semana · DiaryTimeline e DiaryTimelineV3 | A 396 × 878 com 40 px de topo simulado, avatar em (328, 62,25) contra (328, 62), 50 × 50. Sábado em x 313,70 contra 314, y 133, 42 × 60,97 contra 42 × 61. Em 168 cenários conferidos semana e datas. Mantidos atalhos V3. |
| Metas, água e fim do Diário | Metas em y 228,48 contra 228, altura 177,81 contra 178, largura 368. Primeiro cartão em y 297,28 contra 297, largura 106,66 contra 107. Água começa em y 418,30 contra 418. Preservado arredondamento fracionário do navegador. Exercitados vazio, água, notas e ações em 336 casos móveis e painéis em oito configurações desktop. |
| Refeições e notas | Nomes em até duas linhas, energia separada e menu mantido para evitar remoção acidental. Uma ou seis notas, três idiomas, 60 casos. Cabeçalho de 64 e seis ações de nota em 94 a 396 px. A contagem conserva cada avaliação. Editor multilinha continua editável. |
| Calendário, nutrientes e suplementos | 252 cenários de calendário e 24 verificações com fevereiro, setembro e agosto de 2026 para quatro, cinco e seis linhas. 252 casos de nutrientes, preservando zero e ausência, e 336 de suplementos. Abas do cadastro completo seguem com Alimentos. |
| Adicionar e busca · LogSheet e SearchScreen | 48 combinações do menu de 320 a 1920, inclusive Descrever em uma linha a 320. Em 96 cenários de refeições salvas, nome pode ocupar duas linhas e ações independentes têm altura mínima de 44. Conferidos seleção múltipla, desfazer, vazio e erro. |
| Descrição e quantidade · FlowScreen e SearchScreen | Diário inerte por trás da descrição aberta a partir dele. 16 comparações de 12 elementos da descrição sem diferenças nos atributos medidos e 48 cenários de teclado. Teclado de quantidade com 320 pares medidos, largura máxima de 500 no desktop. Quantidade após descrição só tinha captura física escura. |
| Revisão · ResultCard | Em 396, largura útil de 364 contra 364, indicadores de 100, 80, 80 e 80. No painel desktop de 640, porção de 608. Botão de 48. A 320, duas colunas de 140 evitam cortes em quatro colunas. Ajuste de 10 g ou ml e uma unidade discreta, decimal pelo teclado. Dados ausentes exibem travessão. |
| Código e câmera · CameraScreen e ResultCard | Em 96 cenários de código, entrada pelo Diário oferece leitura e campo manual antes do nome. Mantido o editor completo. Exercitados prévia, recusa, saída, disparo, análise e resultado com câmera e respostas simuladas. A cena real e a textura do protótipo não são equivalentes. |

A validação física ainda precisa conferir barras e teclado Android, permissão e reabertura, flash, código de produto conhecido e fotografia de alimento com análise real. As medições locais não comprovam sincronização entre aparelhos. Não há prancha específica para todos os estados de recuperação, lote e editor.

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

### [RV-16] - Alimentos · Estrutura

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Manter acessíveis todas as categorias de navegação em português.
- **O que se planeja fazer:** Ajustar título, contagens, Novo, lupa, leitor, abas e filtros. Preservar espaço dos nomes em português. Comparar com os originais claros e escuros no Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, pantry-screen.js, one-ui.css, FoodsScreen.dc.html, PNGs dos dois temas e d3-alimentos-desktop.html.
- **Prova de saída:** Percorrer abas e filtros até o último. Testar contagens grandes e ampliação de texto sem perder o filtro.
- **O que foi feito:** estrutura móvel com título, contagens, Novo, lupa, leitor, quatro abas e filtros. Desktop D3 com resumo, navegação, barra de ações e colunas de prévias reais. Preservados tutorial, configurações e acesso às quatro abas. O filtro oculto deixa de restringir a busca e volta selecionado ao limpar.
- **Validação local:** 120 combinações no Chromium com componentes reais e dados simulados em PT, EN e ES, temas claro e escuro, fontes de 16 e 20 px. Mais 24 verificações de busca com filtro oculto. 1.684/1.684 unitários, build Vite de 852 módulos e allowlist de 16 arquivos, preflight sem avisos. Sem execução autenticada, publicação ou validação física nesta etapa.

#### RV-16 · Medidas de 19/12/2026

- **Celular.** Comparados os estados 01 e 02 do pacote trofia-foods-tabs-categories. Em 396 px, a busca mede 368 × 50 em (14, 80,09), o leitor 40 × 40, as abas 368 × 48 em (14, 142,09) e os filtros têm 36 de altura em y 200,09. No PNG a 2×, os inícios verticais equivalem a 80, 142 e 200. O cabeçalho conserva ajuda e configurações e o texto de busca tem mais contraste no escuro. As abas rolam quando o idioma ou a ampliação excedem a largura disponível.
- **Desktop.** Removido o limite antigo de 640 px da área principal de Alimentos. D3 renderizado sem moldura, reservando 16 px para os ícones externos. Em 1440 px, resumo em (28, 95) de 1384 × 98, navegação em y 207 de 1384 × 58 e busca em y 283 de 1003,22 × 50. Colunas de 932,72 e 433,28 separadas por 18 px. A 1920 px, terceira coluna de 337,39 para suplementos. Em 1024 px foi usada a grade de 1280 ajustada à largura. Posições e dimensões dos controles principais conferidas nos dois temas. A coluna de lista mantém abas e filtros adicionais, sua altura e o desenho das linhas pertencem ao RV-17.
- **Interações.** Larguras 320, 360, 390, 396, 768, 1023, 1024, 1280, 1440 e 1920. Conferidos contagens com cinco dígitos, retorno da busca, troca de aba por teclado, acesso ao último filtro, abertura do editor, entrada pelo código e vazio. Os atalhos laterais encaminham ao formulário existente, sem enviar dados automaticamente. Corrigidos o título quebrado a 320 px com fonte ampliada, o deslocamento de 1 px no desktop e os 8 px excedentes das ações. Evidências locais em RV-16/index.html, results.json e D3.json. A coluna principal tem registro de posição e largura pelo início das abas. As alturas de lista e abas não são comparáveis.

### [RV-17] - Alimentos · Lista e favoritos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Recuperar densidade e separar consulta de edição destrutiva.
- **O que se planeja fazer:** Densidade, estrela, macros, expansão, porção, estado vazio e separação das ações destrutivas. Validar o registro e a opção de desfazer, com comparação no Chromium móvel e desktop nos temas claro e escuro.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs dos dois temas e D3 desktop.
- **Prova de saída:** Favoritar, abrir, alterar porção e cancelar sem mudar o cadastro. Conferir antes e depois com lista preenchida.
- **Implementação local.** Lista com uma expansão por vez, favoritos, origem, porção temporária e macros. Fechar descarta a porção. Exclusão confirmada com opção de desfazer. Registro no dia exibido pelo serviço do Diário, com desfazer por ID. O aviso mantém os 8 s do Diário para permitir a ação. A ordenação considera apenas dias em memória e desempata pelo nome. Cadastros sem porção usam 100 g, 100 ml ou 1 unidade.
- **Decisões de adaptação.** Refeição sugerida pela hora local, com café a partir das 5h, almoço às 11h, café da tarde às 15h, jantar às 18h e ceia das 22h às 5h. Ícones desktop aproximados por categoria e macros. Nutrientes adicionais ficam em detalhes. No desktop as abas e os filtros de RV-16 deslocam a lista 112 px abaixo do D3.
- **Chromium local.** Componentes reais com dados isolados dos 14 alimentos do protótipo, 360, 396, 412, 1024, 1280, 1440 e 1920 px, claro e escuro, 70 capturas. Em 396 px o cartão começa em (14, 280,1), mede 368 × 60 px recolhido e 368 × 299 px aberto. Porção 56 px, comandos 36 px, ações 38 px, registro 48 px e aviso 364 × 52 px. D3 com linha de 72 px, ícone de 44 px e edição de 40 px, diferença de largura até 0,04 px nas medidas arredondadas. Persistem variações visuais de peso da fonte no escuro. Evidência local em RV-17/index.html, measurements.json e D3.json na pasta de visualizações da frente.
- **Verificação.** Preflight sem avisos, 1.690/1.690 unitários, build Vite com 852 módulos e 16 arquivos permitidos. Testes isolados de falha de gravação, duplo clique, desfazer preservando entradas posteriores, confirmação, cancelamento e favoritos. Persistência autenticada e reabertura em dispositivo ainda sem contraprova nesta rodada. Sem PR, CI ou publicação deste bloco. AAB 35 e Galaxy após RV-21.

### [RV-18] - Alimentos · Busca

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir dados próprios, externos e falha de consulta.
- **O que se planeja fazer:** Busca local imediata de alimentos e refeições, base externa, expansão, salvar, limpar, distinguir espera, vazio e falha. Comparar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, open-food-facts.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 11–13 e D3.
- **Prova de saída:** Comparar resultado local e externo, zero real e erro de rede. Não confundir indisponibilidade com lista vazia.
- **O que foi feito:** Busca imediata em alimentos e refeições, sem distinção de acentos, priorizando nome exato, prefixo e trecho. Consulta separada ao Open Food Facts após 250 ms e a partir de dois caracteres. Respostas antigas são descartadas. Limpar mantém a aba e o filtro. Expansão da base com porção, registro e cópia única por ID externo, sem editar ou excluir a origem. A estrela de um resultado externo ainda não salvo vale para a consulta e passa à biblioteca ao salvar. Falha de rede ou resposta inválida permite nova consulta manual e não informa zero resultados.
- **Comparação local:** FoodsScreen 11–13 a 396 px, campo 368 × 50 px, primeira linha local em y 176,1 e externa em y 346,1 após corrigir margem excedente de 2 px. Cartão externo aberto 368 × 299 px. Entre 2,45% e 3,74% dos pixels do recorte de 368 × 640 px diferiram mais de 16 níveis em algum canal RGB, com diferenças visíveis na renderização de texto e bordas. D3 define a tela base, sem estado de busca aberta. Adaptação com biblioteca à esquerda e base à direita. Campo de 50 px, raio de 18 px e diferença de largura inferior a 0,05 px nas quatro larguras desktop em ambos os temas.
- **Validação:** Chromium isolado com os componentes do app e dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, claro e escuro, 70 capturas em RV-18/index.html na pasta de visualizações da frente. Prova adicional com o cliente real e HTTP simulado em 390 e 1280 px nos dois temas, passando por 503, nova consulta vazia e produto válido. Contrato i8-pantry-shell.visual.spec.js atualizado para distinguir 503 de lista vazia. Preflight sem avisos, 1.694/1.694 unitários e build Vite com 852 módulos e 16 arquivos permitidos. Sem teste autenticado, gravação em conta, consulta ao serviço ao vivo, PR ou publicação. Contraprova física programada no planejamento após RV-21.

### [RV-19] - Alimentos · Refeições salvas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Recalcular múltiplas porções sem modificar a receita salva.
- **O que se planeja fazer:** Resumo, selo de quantidade, expansão, multiplicador, ingredientes, edição, registro e cancelamento. Validar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, saved-meal-card.js, nutrition-tracker-controller.js, food-entry.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 05–06 e D3.
- **Prova de saída:** Duplicar porção, cancelar e conferir valores originais. Testar nome longo e comandos de edição.
- **O que foi feito:** Cartões na aba e na busca, selo de itens, favorito preservado na edição, multiplicador inteiro e recálculo antes do arredondamento. Fechar descarta o multiplicador. Registro pelos ingredientes com desfazer por ID e exclusão confirmada com restauração. O editor trabalha com a receita de uma porção, bloqueia quantidade inválida e recalcula valores antigos sem fotografia nutricional usando a quantidade original.
- **Comparação visual:** FoodsScreen 05 e 06 nos dois temas a 396 px. Cartão de 368 × 60 px em x 14 e y 234,1, contra y 234 no desenho. Aberto mede 368 × 299 px. Porção 56 px e botão 48 px. Entre 2,06% e 3,94% dos pixels do recorte de 368 × 578 px diferiram mais de 16 níveis em algum canal RGB, incluindo texto e contornos. O D3 traz uma prévia lateral. A aba completa adapta os estados móveis à largura do painel com resumo dos ingredientes, mesma posição horizontal inicial e altura de linha de 72 px da lista principal do D3. Editor adaptado sem desenho específico.
- **Validação local:** Chromium com os componentes do app e dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, ambos os temas. 98 capturas em RV-19/index.html na pasta de visualizações da frente. Duplicar 642 kcal exibiu 1.284 kcal e reabrir restaurou 642 kcal. Conferidos nome longo, lista vazia, favorito, seleção de ingrediente, quantidade inválida e cancelamento. Busca e troca para um resultado externo também exercitadas em 390 e 1280 px. Preflight sem avisos, 1.700/1.700 unitários e build Vite com 852 módulos e 16 arquivos permitidos. Persistência simulada em memória, sem prova autenticada, PR, CI ou publicação. AAB 35 e validação no Galaxy previstas depois do RV-21.

### [RV-20] - Alimentos · Suplementos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir dose prevista de dose tomada.
- **O que se planeja fazer:** Cartão por item, dose, unidade, última tomada e acesso ao detalhe e registro pelo fluxo do Diário. Validar no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 07–08 e D3.
- **Prova de saída:** Conferir nunca tomado, hoje e ontem. Cruzar com a informação de registro do bloco 08.
- **PRs/commits relacionados:** sem PR desta etapa. Base de comparação b15eee0.
- **O que foi feito:** Cartões com dose padrão, unidade localizada, último registro e detalhe. Multiplicador de doses inteiras, total no botão e registro de hoje pelo mesmo logSupp do Diário (RV-08), inclusive com indicação de hoje se o Diário estiver em outra data. Favoritar, editar sem duplicar o item e excluir com confirmação e desfazer. O log diário não guarda ID de catálogo. Nome e unidade repetidos exibem histórico ambíguo. A consulta cobre hoje e até sete datas anteriores indexadas, com leitura compatível e indicação de histórico parcial se faltarem dados ou houver erro. Nunca tomado só aparece sem correspondência após cobrir o índice disponível.
- **Comparação visual:** FoodsScreen 07 e 08, claro e escuro, a 396 px. Cartão de 368 × 60 px em x 14 e y 234,1 contra y 234 no modelo. Aberto mede 368 × 299 px. Seletor de 56 px e botão de 48 px. No recorte 368 × 578 px a partir de (14,142), diferença acima de 16 níveis em algum canal RGB em 4,08% e 2,44% dos pixels no claro e 1,90% e 2,59% no escuro (lista e detalhe). Preservados cadastro abaixo da lista e ajuda e ajustes no cabeçalho. D3 tem prévia, sem desenho específico da aba completa. Adaptação com linha de 72 px, ícone de 44 px e detalhe no painel principal.
- **Validação local:** Chromium com dados controlados em 360, 396, 412, 1024, 1280, 1440 e 1920 px, ambos os temas. 98 capturas em RV-20/index.html na pasta de visualizações da frente. Hoje, ontem, quinta-feira, nunca tomado, nome longo, lista vazia, favorito, edição, troca de unidade, cancelamento e 5 g para 10 g com atualização do horário em memória. Unidades UI e IU equivalentes na consulta. Preflight sem avisos, 1.706/1.706 unitários, build Vite com 852 módulos e 16 arquivos permitidos. Sem prova autenticada, PR, CI ou publicação. AAB 35 e validação no Galaxy previstas depois do RV-21.

### [RV-21] - Alimentos · Categorias

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Organizar famílias sem ocultar nomes e quantidades.
- **O que se planeja fazer:** Grade, cores por família, retorno com foco e rolagem, total, lista por uso, cadastro e edição de categoria. Conferir no Chromium móvel e desktop nos dois temas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs 09–10 e D3.
- **Prova de saída:** Conferir uma, duas e sete categorias. Verificar alinhamento e restauração da rolagem.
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
- **Propósito:** Explicitar a base de dias usados no saldo.
- **O que se planeja fazer:** Completar o saldo e o selo identificados no bloco 02, médias, cumprimento e acesso diário.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Comparar semana vazia, parcial e completa. Conferir dias sem dado e dias com zero. Não presumir regra de saldo.
- **Registro local (20/12/2026):** Decisão do usuário para RV-22 a RV-24. Mostrar sete dias anteriores e hoje parcial em oito colunas. Saldo, médias e cumprimento usam apenas os sete anteriores com registro. Hoje entra após a mudança de data. Manter as barras, com 45% de opacidade para hoje. Validar também a virada de dia.
- **O que foi feito:** Semana móvel e desktop nos temas claro e escuro. Saldo e metas verificados na troca de data por dados simulados. Acesso a ontem pelo gráfico e persistência de refeição conferidos no Vite autenticado.

### [RV-23] - Semana · Gráficos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir falta de registro, zero e progresso parcial.
- **O que se planeja fazer:** Barras, metas, cores, iniciais, médias e espaço para o quadro seguinte.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir sete dias, um vazio e um zero real. Ver uma e duas séries e o acesso ao detalhe.
- **Registro local (20/12/2026):** Oito colunas conforme decisão do usuário. Leitura de água junto ao histórico da semana e preferência local por usuário, sem mudança das regras remotas.
- **O que foi feito:** Barras, seletor, metas, água, detalhe diário, seleção vazia e parcial. Testes UMD e ESM distinguem ausência e zero. A preferência de gráficos é local por conta neste navegador.

### [RV-24] - Semana · Comparações e refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Permitir comparar tipos de dia e contribuição das refeições.
- **O que se planeja fazer:** Treino e descanso, participação por refeição e ação de análise no fim da rolagem.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar apenas treino, apenas descanso e semana mista. Conferir o último cartão sem duplicar a ação existente.
- **Registro local (20/12/2026):** Treino e descanso somente em dias fechados, médias de refeições de 30 dias e análise conjunta. Gráficos validados em Chromium nas larguras 360, 384, 396 e 1280 nos dois temas.
- **O que foi feito:** Comparação de treino, descanso e semana mista. Médias de refeições e nota combinada com respostas simuladas, inclusive falha ao atualizar. Revisão em Chromium a 360, 384, 396 e 1280 px em ambos os temas. Prova física e análise externa não realizadas nesta etapa.

### [RV-25] - Métricas · Progresso

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Exibir evolução e entrada de peso sem competir com o resumo diário.
- **O que se planeja fazer:** Completar o topo do bloco 02, peso, progresso, ação de pesagem, indicadores e períodos do gráfico.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar ganho, perda e tendência insuficiente. Alternar períodos sem mudar a última medição.
- **Registro local (20/12/2026):** Início do ajuste do Progresso e dos gráficos conforme FLOW, protótipo e telas 01, 02 e 13–16 nos dois temas, após a prova autenticada da refeição.
- **O que foi feito:** Cartão do plano, peso, barra e marcador, manutenção, meta atingida ou ausente, previsão conforme tendência, ação de pesagem e indicadores. Gráficos de peso, TMB, gordura, cintura e músculo, seleção ao vivo, redefinição, consulta por toque ou teclado e preferências locais por conta. Intervalos em meses civis até a última medição, em vez de assumir uma pesagem por semana. Tutorial da TMB direcionado ao seletor. A composição, o histórico e a nova folha de pesagem continuam nos blocos seguintes.
- **Verificação local (20/12/2026):** 1.721/1.721 unitários. Chromium Vite autenticado, 5 aprovações na rodada final (preparação e dois cenários em cada projeto), com retorno após recarga, período e seleção de gráficos preservados, lock e portas livres. Sem somar a execução anterior. Corrigidos o botão branco sobre branco, moldura dos indicadores, datas contíguas da TMB e concordância do contador.
- **Evidência visual:** 168 PNGs locais em RV-25, dados sintéticos, claro e escuro, 320, 360, 384, 396, 768, 1024 e 1280 px. Referências 01, 02 e 13–16 de trofia-metrics-journey. A 396 px, abas 368 × 44, cartão 368 × 283, botão 332 × 50, indicadores de 88, gráficos 368 × 194 e seletor de 419 px. Desktop adaptado em duas colunas, sem original específico para comparação pixel a pixel. Capturas isoladas sem navegação global. Contraprova física, integração e publicação pendentes.

### [RV-26] - Métricas · Composição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Relacionar composição e alvo corporal sem inventar medidas.
- **O que se planeja fazer:** Ordem dos blocos, grade de composição, alvo e meta de gordura.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Comparar com e sem dados e histórico longo. Obter evidência própria da composição expandida no escuro.
- **O que foi feito:** Gráficos, composição, previsão e histórico em sequência. Grade de quatro medidas, contagem de registros de gordura, barra desde a primeira medição, estimativa com e sem tendência, entrada direta de gordura na pesagem e teclado de meta de 3 a 60%. O título expande os detalhes anteriores. No desktop a composição ocupa a coluna do peso. O modelo conserva o peso da última medição de gordura mesmo após uma entrada apenas de cintura. A interface avisa quando reduzir a meta muda o objetivo nutricional.
- **Validação local (20/12/2026):** 1.725 unitários aprovados, zero falhas ou pulos. Chromium isolado com dados sintéticos e callback de gravação simulado, 84 capturas em RV-26 para 320, 360, 384, 396, 768, 1024 e 1280 px em claro e escuro. Verificados valores de 2 e 61 bloqueados, envio de 14,5, cancelamento e abertura da pesagem sem medida. Referências 02 e 24 de trofia-metrics-journey. A 396 px nos dois temas, cartão 368 × 313, células 164 × 54, meta 102 × 32, barra 336 × 8 e teclado 396 × 466. Corrigidas a altura herdada de 50 px na meta e a ausência de fundo escurecido. Desktop adaptado sem PNG próprio. Sem prova autenticada da nova meta, contraprova física, CI ou publicação nesta etapa.
- **Persistência autenticada (20/12/2026):** Gravação pelo desktop e releitura independente confirmaram a meta de gordura e a perda de peso vinculada. A primeira execução falhou na espera e na limpeza por erro de inicialização. Recuperados os seis campos alterados na conta de testes a partir do estado anterior. Nova leitura autenticada no Chromium móvel confirmou o valor histórico gravado e zero diferenças residuais nos campos monitorados. Lock e portas livres. Sem nova escrita pela interface móvel.

### [RV-27] - Métricas · Previsão

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir tendência, aderência e explicação.
- **O que se planeja fazer:** Entrada, quatro indicadores, aderência, escala e texto de ajuda.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Capturar previsão separada da composição. Conferir ajuda aberta e fechada, 0%, dentro e acima da faixa.
- **O que foi feito:** Cartão de previsão em PT, EN e ES com meta semanal assinada, déficit, superávit, tendência, aderência e ajuda expansível. Estimativa pelo peso restante, sem prazo inventado se não houver tendência compatível. Manutenção sem meta semanal nem aderência. Sem dias completos, orientação para registrar. Escala limitada visualmente a 150% com valor real preservado. A faixa de 80–120% segue FLOW.md e começa a 53,33% da largura, corrigindo o início a 66,7% do protótipo.
- **Validação local (20/12/2026):** Preflight sem avisos e 1.727 unitários aprovados, zero falhas ou pulos. Referências 03 e 04 de trofia-metrics-journey. Chromium isolado com dados sintéticos, 126 capturas em RV-27 nos temas claro e escuro, 320, 360, 384, 396, 768, 1024 e 1280 px. Ajuda fechada e aberta, 0%, 84%, 175%, manutenção, sem dias, pesagem única, ganho e meta atingida. A 396 px, cartão 368 × 295 ou 368 × 521, botão 32, células 164 × 53 e barra 336 × 8. Ajuda começa 1 px acima do PNG. Corrigida quebra da unidade a 320 px. Desktop adaptado sem PNG próprio, cartão de 992 px a 1280. Sem prova física, CI ou publicação desta etapa.

### [RV-28] - Métricas · Histórico e relatórios

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Dar acesso cronológico a medidas e identificar indisponibilidade.
- **O que se planeja fazer:** Sequência, lista completa, datas, variações, expansão e indisponibilidade dos relatórios.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Abrir lista longa e voltar. Conferir linhas com e sem medidas. Relatório indisponível não pode parecer acionável.
- **O que foi feito:** Cartão com cinco registros recentes, comparação com o anterior por direção da meta, medidas ou IMC, lista expansível e lotes de 30 acima de 60. A linha abre edição. Relatórios desativados ficam indisponíveis e os ativos usam o callback existente.
- **Validação local (20/12/2026):** 1.730 unitários aprovados. Referências 05 e 06, 84 capturas sintéticas no Chromium, 320 a 1280 px em sete larguras, PT/EN/ES e dois temas. Conferidas listas de 0, 1, 26 e 95 registros, expansão, retorno, abertura do registro e relatórios. Ajustados divisores curvos, tipografia e margem desktop. A 396 px, histórico de 368 × 366, linhas de 56, botão de 48 e relatórios em inglês de 368 × 90. Desktop de 1280 px com cartão de 992. Edição em painel e exclusão protegida no RV-30.

### [RV-29] - Pesagem · Inclusão e erro

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Preservar rascunho e validar o campo certo antes de salvar.
- **O que se planeja fazer:** Data, rascunho, peso, teclado, unidade, valor anterior e ação de salvar. Reutilizar somente a grade validada em 12.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Distinguir vazio, válido e inválido. Testar peso zero e gordura em 75% separadamente. Confirmar campo não deve gravar o registro.
- **O que foi feito:** Painel de pesagem com seletor de data, quatro campos e grade numérica compartilhada em modo de rascunho. A seleção de campo não grava. O peso válido é obrigatório. A inclusão usa apenas o registro da mesma data para preservar medidas, evitando copiar valores de outro dia.
- **Validação local (20/12/2026):** 168 capturas em Chromium nos dois temas, sete larguras e PT/EN/ES, referências 07–10. A 396 px, quatro campos de 58, teclado e ação de 50. Corrigidos o reinício do buffer a cada dígito e a cor transitória da ação desabilitada. Testados zero, 77,8, troca de campo, gordura 75%, fechamento e confirmação sem envio. Callback simulado, sem dados reais.

### [RV-30] - Pesagem · Medidas e edição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar sobrescrever medidas ou excluir o registro errado.
- **O que se planeja fazer:** Medidas opcionais, altura existente, edição histórica, cancelar, salvar e exclusão protegida.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir valores parciais e data antiga. Cancelar edição e exclusão. Verificar que nenhum dado estranho à edição foi sobrescrito.
- **O que foi feito:** A edição abre o painel com valores do registro e preserva a altura. A última pesagem não pode ser excluída. O desfazer se limita à alteração indicada e preserva mudanças posteriores. A troca para outra data já ocupada é bloqueada para evitar perda de dados.
- **Validação local (20/12/2026):** Referência 12 e FLOW. 84 capturas de edição e último registro nas mesmas sete larguras, dois temas e três idiomas. Conferidos preenchimento real, cancelamento, data ocupada, data futura, mudança parcial e bloqueio da última exclusão. O protótipo ilustra edição vazia e a especificação exige preenchimento com os dados gravados. O teste autenticado de abertura em PT/EN/ES passou. A primeira verificação de geometria detectou transformação residual da aba. A correção incluiu o painel na regra que suspende a animação de fundo. Revalidação focada verde nos dois temas, celular e desktop. Teste unitário de desfazer com inclusão, troca de data, edição, exclusão e alteração posterior.
- **Persistência autenticada (20/12/2026):** Inserção em data livre, leitura após recarregar, exclusão pelo painel e comparação do histórico com o original aprovadas. Lock e portas liberados. 1.731 unitários aprovados, zero falhas ou pulos. Sem CI remota.

### [RV-31] - Metas · Perfil

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Mostrar efeitos do perfil nos dois tipos de dia.
- **O que se planeja fazer:** Separar metas de treino e descanso e resumir campos de perfil, mantendo regras condicionais.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir ganho, manutenção e perda, comparando os totais com o Diário do mesmo perfil.
- **Execução aprovada:** rodada isolada em codex/rv31-perfil sobre 401b01f. Conferir os dois temas no Chromium com dados locais, preservando a faixa autenticada da auditoria 37.
- **Implementação local:** cartões de treino e descanso com valores personalizados do Diário. Perfil com atividade e objetivo, campos condicionais, confirmação e cancelamento. Memória do dia em Ajuste calórico e tutorial em PT, EN e ES. Grade responsiva para evitar sobreposição no desktop.
- **Evidência:** 1.737/1.737 unitários, incluindo 30 de Métricas e comparação com o modelo do Diário nos três objetivos com e sem metas personalizadas. Build Vite de 852 módulos, 16 arquivos permitidos e CSP aprovado. Dependência local do Worker vinculada com lockfile idêntico após ausência de jose.
- **Chromium local:** 42 capturas em 320, 384, 396, 768, 1024, 1280 e 1440 px, dois temas, perda em inglês, manutenção em português e ganho em espanhol. Conferidos também fonte a 125%, troca de objetivo, altura inválida e válida, cancelamento e ajuste negativo. Em 396 px nos dois temas, cartão em x14 y136 de 368 × 168, colunas de 164 × 107, lista em y353 e linhas de 56 px como em 18-goals-top. Duas pranchas em UI_visuals/auditoria-device/2026-12-20-RV31-Chromium.
- **Limites:** desktop adaptado em duas colunas a partir de 900 px sem PNG desktop correspondente. Cabeçalho mantém acesso a configurações e tipografia compartilhada. Seletores, nutrientes e teclado seguem em RV-32 a RV-34. Sem acesso ao Galaxy, persistência autenticada ou CI do bloco nesta rodada. Manter a prova da auditoria 37 separada.

### [RV-32] - Metas · Seletores

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Tornar a escolha única visível e acessível.
- **O que se planeja fazer:** Atividade e objetivo em folhas inferiores, rádio, recuos e fechamento.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, choice-field.js, nutrition-tracker-controller.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Testar todas as opções e a última linha com fonte maior. Confirmar seleção única, retorno e posição do fundo.
- **Validação prevista:** Chromium local interativo em claro e escuro, celular e desktop. Capturar menu aberto, foco, seleção e rolagem antes de fechar, pois o fechamento remove a evidência do DOM. Comparar com as telas 20 e 21 sem usar a conta autenticada.
- **Entrega local:** painéis de atividade e objetivo com seleção única, confirmação localizada da mudança e fechamento sem gravação ao repetir o valor. A alça fecha o painel, com Escape, toque externo e retorno ao controle de origem. O modo de rádio é exclusivo destes dois seletores.
- **Verificação:** 34/34 testes focados e 1.737/1.737 unitários. Preflight sem avisos, build Vite de 852 módulos, 16 arquivos permitidos e CSP aprovado. Chromium interativo com dados locais em 320, 384, 396, 768, 1024, 1280 e 1440 px, temas claro e escuro, cinco atividades e três objetivos. PT com fonte a 150% e altura de 370 px para a última opção, EN nas comparações e ES por teclado. Verificados foco, posição da página e chamadas locais de gravação. Evidência em UI_visuals/auditoria-device/2026-12-20-RV32-Chromium com 42 capturas e quatro comparações.
- **Referências 20 e 21:** em 396 × 812 px, topo em y419 e y547, alturas 393 e 265 px, linhas de 60 px, anel de 22 px e miolo de 10 px. Cores amostradas do painel, seleção e centro coincidem nos dois temas. Fundo escuro sob a máscara com diferença de um nível em vermelho e verde. Mantidos os textos reais dos níveis de atividade conforme FLOW §5.4. No desktop o painel fica centralizado na base com até 520 px, adaptação sem arte própria. Pendentes prova autenticada, CI e Galaxy no RV-35.

### [RV-33] - Metas · Nutrientes

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Tornar explícita a origem de cada meta.
- **O que se planeja fazer:** Sete linhas com unidade, estado automático ou personalizado, ajuda e semântica de salvar.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, nutrition-tracker-controller.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Conferir valores ausentes, zero e manual. Checar quando cada alteração é persistida.
- **Execução autorizada:** validar localmente a referência 19, nos dois temas e em larguras de telefone e desktop, com dados isolados. A prova interativa deve capturar estado anterior, confirmação, cancelamento e retorno ao automático antes de mudar de linha. Teclado definitivo no RV-34.
- **O que foi feito:** sete metas com unidade, marcador, origem e ajuda. Valores automáticos do perfil de hoje, incluindo água do modelo diário, independentes de datas congeladas. Teclado reutilizado com rascunho local. Salvar atualiza só a chave escolhida, sem substituir outras metas. Cancelar descarta a edição. Usar automático remove só essa chave. Valores vazios ou zero não geram uma nova meta.
- **Correções durante a validação:** eliminados os cantos individuais das linhas e a altura global de 36/44 px. Ajustado o cinza do sal nos dois temas. O teste estrutural esperava 168 estados no controlador. Agora verifica 167 porque o rascunho saiu do controlador. Teste adicional em UMD e ESM cobre alteração isolada, valor inválido e preservação de mudanças concorrentes.
- **Evidência local:** 144/144 testes focados e 1.741/1.741 unitários. Build Vite de 852 módulos com 16 arquivos permitidos e CSP aprovado. Chromium em 320, 384, 396, 768, 1024, 1280 e 1440 px, claro e escuro, PT, EN e ES. Edição e retorno ao automático para as sete chaves em memória, cancelamento e fonte a 150%. Em 396 px, cartão de 368 × 378 px com sete linhas de 54 px e 14/14 cores centrais iguais à referência 19. Em espaço reduzido a etiqueta passa para baixo do nome. Desktop adaptado sem PNG próprio.
- **Limites:** 56 capturas e duas comparações da seção em UI_visuals/auditoria-device/2026-12-20-RV33-Chromium. Sem prova autenticada de reabertura ou CI desta etapa. Revisão final do teclado no RV-34 e Galaxy no RV-35.

### [RV-34] - Metas · Entrada numérica

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar troca de unidades e teclados simultâneos.
- **O que se planeja fazer:** Multiplicador e meta individual, unidade, teclado e retorno ao automático.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, nutrition-tracker-controller.js, NumericKeypad de temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **Prova de saída:** Alternar proteína por kg, proteína diária, energia e água. Validar decimal e cancelamento sem teclado duplicado.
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

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Detectar regressões entre fluxos e temas antes de qualquer recomendação.
- **O que se planeja fazer:** Repassar as 90 comparações e os percursos completos no dispositivo. Reabrir divergências na origem.
- **Recursos/arquivos principais envolvidos:** Inventario.csv, Matriz-blocos.csv, Trofia-auditoria-integral.pdf, Git e Android.
- **Prova de saída:** Conferir os 308 apontamentos, as adaptações aprovadas e as lacunas de captura separadamente antes de recomendar versão de teste.

**Plano de correções de 21/12/2026.** Validar cada ajuste nos dois temas no Chromium, em viewport móvel e desktop, antes de avançar. A publicação da 38 permanece registrada. AAB 39 condicionada à validação do conjunto integrado. Não instalar antes da liberação.

**Conferência documental de 21/12/2026 · Trofia-UIUX.** A matriz conserva as páginas da auditoria original na coluna Página PDF. A última coluna indica a página da auditoria física da 38, anterior às correções. Correspondência única para 308 itens por bloco, estado, tema e conferência. Os 102 registros do índice inicial incluem 90 comparações e 12 extras de Métricas. Conferidos por SHA-256 os 102 originais, as 92 capturas disponíveis e os 308 arquivos complementares. As 10 comparações sem imagem não foram aprovadas por inferência. A situação em andamento identifica o bloco, não uma aprovação de cada item.

### [RV-35.01] - Pesagem após exclusão

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar reaparecimento de registros.
- **O que se planeja fazer:** Reproduzir a reabertura e verificar sincronização antes de corrigir. Usar só entrada temporária autorizada e comparar os originais.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js e nutrition-tracker-controller.js.
- **O que foi feito em 21/12/2026:** Pesagem passa a aguardar a gravação ao excluir. Antes, reabrir após 120 ms recuperava a linha nas quatro combinações. Com armazenamento simulado foram conferidas falha, exclusão e reabertura com 9 de 10 registros.
- **Validação complementar:** Recorte Vite autenticado aprovado em desktop e móvel. Inclusão, recarga, exclusão e comparação do histórico original aprovadas na conta de testes. A primeira exclusão física continua como caso para rechecagem.

### [RV-35.02] - Erros de reconhecimento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Separar comandos concorrentes.
- **O que se planeja fazer:** Retirar Cancelar residual em seis erros, unificar fechamento e testar foco e toque, preservando cancelamento durante o processamento.
- **Recursos/arquivos principais envolvidos:** image-meal-analysis-screen.js e image-meal-screen.js.
- **O que foi feito em 21/12/2026:** Removidos controles concorrentes nos erros de foto. Verificados seis erros simulados e processamento por combinação, com destinos de clique distintos. Sem envio de imagem.

### [RV-35.03] - Verificação de e-mail

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Garantir leitura da saudação.
- **O que se planeja fazer:** Confirmar contraste na montagem integrada e garantir que texto e fundo tenham cores distintas.
- **Recursos/arquivos principais envolvidos:** verify-email-screen.js.
- **O que foi feito em 21/12/2026:** Corrigidas as cores do aviso de e-mail e a quebra de texto. Conferidos texto #1C1C1A sobre #FFFFFF e #F1EFE8 sobre #1C1C1A.

### [RV-35.04] - Abertura (verificação preventiva)

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Verificar se o T permanece estável após 401b01f, integrado à AAB 38.
- **O que se planeja fazer:** O usuário não observa mais a tremida. Manter a abertura e conferir a frio nos dois temas. Só reabrir a correção mediante reprodução. Preservar a evidência histórica.
- **Recursos/arquivos principais envolvidos:** Android, WebView e identidade I4/H2.
- **O que foi feito em 21/12/2026:** Verificação preventiva, sem mudança na animação. Dez quadros por combinação com recuos simulados e deslocamento vertical máximo de 0,008 px CSS. Falta partida física.

### [RV-35.05] - Registros de água

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Editar ou remover cada registro de água no Diário sem aumentar a linha.
- **O que se planeja fazer:** Manter o registro compacto com lápis para hora e/ou volume e × para exclusão confirmada. Conferir total, cronologia e reabertura com volumes repetidos.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css e nutrition-tracker-controller.js.
- **O que foi feito em 21/12/2026:** Lápis e × no fim da linha de hoje, na linha do tempo móvel e na área de água desktop. Sem painel adicional. Lápis abre a edição de hora e volume, × exige confirmação com hora e volume. Testadas alterações separadas e conjuntas, cancelamento e remoção seletiva entre dois registros de mesmo volume. Histórico somente leitura.
- **Validação complementar:** Recorte Vite autenticado aprovado nos dois projetos. Registro temporário de 150 ml alterado para 173 ml às 08h23, recarregado, preservado ao cancelar e excluído após confirmação. Nova leitura após recarga idêntica ao conjunto original.
- **Diagnóstico inicial:** diagnóstico pela captura AguaDetalhe/Claro.png e pelo código. O painel recolhido omite os registros. O × de 14 px sem preenchimento próprio chama removeWater pelo identificador.

### [RV-35.06] - Seleção dos gráficos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Manter a leitura depois do gesto.
- **O que se planeja fazer:** Fixar ponto, data e valor após toque ou arraste. Separar passagem do mouse de seleção. Preservar rolagem vertical, teclado e independência das cinco séries. Reavaliar a seleção ao mudar período ou dados.
- **Recursos/arquivos principais envolvidos:** body-metrics-charts.js e metrics-screen.js.
- **O que foi feito em 21/12/2026:** Seleção por data separada da passagem do ponteiro. Testados arraste, soltura, saída e teclado no gráfico de peso. Pendente conferir todas as séries no Galaxy.
- **Validação complementar:** Cinco séries com toque ou mouse e teclado em quatro combinações de tela e tema. Com o gráfico centralizado antes do gesto, todos preservaram a seleção.
- **Diagnóstico inicial:** Chromium local, largura 384, cinco valores de exemplo no componente real. Índices 4 → 2 → 1 → 4 ao soltar. pointerleave limpa cursor após pointerup e apaga a leitura. Mouse também volta ao último índice ao sair. Sem alteração funcional.

### [RV-35.07] - Sugestão de refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Destacar os ingredientes antes dos indicadores.
- **O que se planeja fazer:** Adotar Lista com porções. Alternar opções com nomes e quantidades primeiro, proteína e kcal menores por item, totais, impacto e saldo após a refeição visíveis. Manter avaliação e percentuais em detalhes e adicionar a opção escolhida ao Diário sem mudar o algoritmo.
- **Recursos/arquivos principais envolvidos:** ga-result-card.js e diary-screen.js.
- **O que foi feito em 21/12/2026:** Proposta 1 aplicada. Lista com porções antes do impacto e do saldo. Cenário local de uma sugestão com alimentos de exemplo, detalhes e inclusão.
- **Validação complementar:** Cenário sintético com limites de 800 kcal e 40 g de proteína produziu cinco opções no algoritmo real. Alternância para a segunda opção, detalhes e adição simulada passaram nas quatro combinações.

### [RV-35.08] - Temas e idioma

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Uniformizar superfícies e comandos.
- **O que se planeja fazer:** Revisar configurações, privacidade, senha, exclusão, IA, avisos e 36 passos de ajuda. Conferir realce dos alvos, textos e decimais em PT, EN e ES, sem mudar o código de confirmação.
- **Recursos/arquivos principais envolvidos:** settings-panel.js, privacy-panel.js, tutorial-overlay.js, meal-review-modal.js e one-ui.css.
- **O que foi feito em 21/12/2026:** Painéis usam as cores do tema. Corrigidos comandos em espanhol e notas localizadas. Conferidas configurações, privacidade, avisos e início do tutorial em PT, EN e ES. DELETE preservado em espanhol.
- **Validação complementar:** Corrigidos os destinos de ajuda para controles visíveis de Adicionar, Alimentos e Metas. Na Semana e em Composição, destaque limitado ao alvo específico. Percorridos 36 passos em português × 4 configurações no Chromium. Os quatro passos sem alvo por desenho permaneceram sem destaque. Não houve sobreposição medida nos demais.

### [RV-35.09] - Formulários e refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar campos difíceis de ler e ações encobertas.
- **O que se planeja fazer:** Corrigir contraste dos nutrientes, alinhamento e edição de dose, teclado, revisão de porção, ingredientes expandidos e controles da câmera. Verificar nomes extensos e última ação acessível.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, diary-screen.js, add-screen.js e one-ui.css.
- **O que foi feito em 21/12/2026:** Rótulos de nutrientes, dose e unidade alinhadas a 50 px, registro junto à dose, composição explícita na expansão e ação primária em linha inteira na revisão. Conferidas expansão e dose, inclusive altura móvel reduzida a 470 px.
- **Validação complementar:** Revisão de porção simulada nos quatro cenários, com registro ocupando a linha antes da avaliação. Teclado nativo e câmera física pendentes.

### [RV-35.10] - Busca e estados da IA

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir indisponibilidade, ausência de resultados e estado da sessão.
- **O que se planeja fazer:** Reproduzir a busca intermitente, separar configuração de IA de verificação da sessão e corrigir somente causas confirmadas.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js e settings-panel.js.
- **O que foi feito em 21/12/2026:** Configuração da IA diferenciada da verificação da sessão. Simulações de HTTP 503 e resposta vazia mostraram mensagens distintas. Causa da intermitência externa ainda não comprovada.
- **Validação complementar:** A consulta real por avena recebeu HTTP 503. Sem prova de que a causa no aparelho foi a mesma. O serviço desaconselha busca por digitação (https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/). Filtro local imediato, envio externo explícito via botão ou Enter na Despensa e na bandeja. Simulações de 503, 429 e vazio passaram nas quatro combinações por tela, sem consulta ao digitar. Disponibilidade externa não garantida.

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
- **Propósito:** Unificar a identidade aprovada da web e do Android sem alterar a navegação.
- **O que se planeja fazer:** Aplicar o I4 aos ícones, ao lançamento e à abertura, usar a H2 em claro e escuro, verificar os recursos Android e a apresentação em Chromium móvel e desktop.
- **Recursos/arquivos principais envolvidos:** Rodada J, assets/brand, gerador de ícones, HTML, one-ui.css, telas de entrada e cabeçalho, manifest.json e recursos nativos Android.
- **O que foi feito:** O ícone I4 passou a identificar o launcher Android, a abertura, o favicon e a instalação web. As camadas adaptativas preservam o ajuste aprovado de 1,6%. A assinatura H2 em curvas usa as variantes clara e escura da biblioteca I8 na abertura, na entrada e onde o cabeçalho exibe Trofia. Os títulos das seções permanecem intactos. A abertura fica acima do login e o formulário permite rolagem em telas baixas.
- **Validação local (20/12/2026):** 1.728 unitários aprovados, Vite com 852 módulos e 16 arquivos na allowlist, CSP aprovada no navegador e recursos Android compilados com processDebugResources. O setup global exigiu App Check antes de iniciar os testes. A execução pública isolada do mesmo spec em Chromium passou em 6/6 cenários Vite e 6/6 legados, em desktop e celular. Abertura e login conferidos em 320, 396 e 1280 px nos dois temas, com troca de tema e cabeçalho desktop verificado isoladamente.
- **Pendências:** Conferência física do launcher e da transição nativa, integração e publicação. Sem alteração na ficha da loja.

### [MARCA-J-MOV] - Abertura animada e entrada no Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Reproduzir a simulação aprovada da assinatura H2 na abertura da web e do Android.
- **O que se planeja fazer:** Pulsar o T durante a espera, revelar a, i, f, o, r e o pingo âmbar após o sinal de prontidão, dissolver a assinatura e mostrar a tela real com deslocamento curto. Conferir os dois temas, movimento reduzido, falha e remoção. Revisar a sequência de UI/UX para a próxima AAB.
- **Recursos/arquivos principais envolvidos:** Curvas H2, vídeos aprovados, index.html, fixture legada, CSS, Chromium e Capacitor.
- **O que foi feito:** As curvas da H2 compõem um SVG na camada inicial. A pulsação aguarda o sinal real de prontidão. O recorte libera as letras da direita para a esquerda, seguido do pingo e da dissolução sobre a tela carregada. Movimento reduzido mostra a assinatura estática. Uma falha cancela a saída e mantém o erro disponível.
- **Validação local (20/12/2026):** 1.728 unitários, 8 cenários públicos no Vite e 8 no legado, sem falhas. Build de 852 módulos, allowlist 16, CSP no Chromium, cópia Capacitor e processDebugResources aprovados. Revisão a 320, 396 e 1280 px em claro e escuro revelou contato transitório do f com a folha, removido ao retardar o crescimento do f. Abertura pública conferida quadro a quadro. A sessão autenticada foi restaurada nos testes de pesagens. A transição visual até o Diário no aparelho aguarda auditoria.

### [RV-30 Android] - AAB 37 de revisão visual

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Reunir a nova abertura e as revisões visuais até as pesagens para conferência física.
- **O que se planeja fazer:** Validar o pacote web e a persistência na conta de testes, preparar versionCode 37 em árvore de release separada, compilar o bundle e verificar assinatura e recursos. Após aprovação, publicar somente no teste interno do Google Play e conferir a disponibilidade da versão 37.
- **Recursos/arquivos principais envolvidos:** Vite, Chromium, Capacitor, Gradle, android/app/build.gradle e verificador de segurança Android.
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

### [RV-39.01] - Suplementos sem sobreposição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Manter notas e ações acessíveis com teclado aberto e preservar a navegação ao sair da edição.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **O que foi feito:** A barra fixa sai apenas com foco em input do cadastro em largura móvel e reaparece ao perder foco. Sobreposição em 24 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. Tempo decorrido: 16 h 35 min 24 s. Minutos de CI: 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s). Totais únicos do #412 para ambas as etapas. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.
- **Evidência local:** Chromium com painéis da Despensa em estrutura isolada, altura móvel reduzida para simular teclado, larguras 320/360/384/412/1366, PT/EN/ES e dois temas. O conjunto passou em 60/60 após correção. Unitários de Despensa, cabeçalho e layout desktop passaram em 72/72. Preflight sem avisos. Busca por fr-supp-form, pantry-category-grid, data-pantry-category-tile, pantry-supplement-unit e data-app-nav encontrou pantry-screen.test.js, i8-pantry-shell, pantry-choice-field e desktop-shell. Sem alteração de DOM ou seletores. Web e Android compartilham CSS. Os recortes isolado e unitário usaram a base 9f65bbc. Após sincronização e instalação isolada das dependências ausentes, build Vite de 852 módulos e recorte autenticado em 13e36e9 com i8-pantry-shell e pantry-choice-field em desktop e mobile, quatro casos por projeto e preparação em série (196,67 s). A prova de layout com teclado reduzido é simulada. Sem prova física nova ou validação iOS. A primeira execução na main perdeu o executor durante o legado. A segunda passou no mesmo SHA.

### [RV-39.02] - Nomes das categorias

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Adaptar a grade à largura útil para evitar a última letra isolada sem cortar o nome.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **O que foi feito:** A grade usa até três colunas com mínimo responsivo de 8,5 rem por cartão. Quebra de rótulo em 16 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. Tempo decorrido: 16 h 35 min 24 s. Minutos de CI: 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s). Totais únicos do #412 para ambas as etapas. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.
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

### [RV-39.04] - Nota provisória

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Agrupar nutrientes com a mesma lacuna, origem e contagem.
- **O que se planeja fazer:** Conferir o contrato de nota provisória no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** ga-result-card.js e testes de sugestão.
- **O que foi feito:** No cartão de sugestões, agrupar apenas motivos com mesma origem, numerador e denominador. Os testes preservam o caso unitário e distinguem refeição de registros anteriores. Em Chromium, três nutrientes geraram uma justificativa.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.

### [RV-39.05] - Legibilidade

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar cortes nos exemplos de nome e ampliar a leitura da fórmula calórica.
- **O que se planeja fazer:** Conferir o contrato de legibilidade no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** i18n.js, one-ui.css, body-metrics-charts.js.
- **O que foi feito:** A linha expandida mostra o nome inteiro, a fórmula usa 15 px, e o gráfico identifica o último valor quando o ponto selecionado é outro. Verificados 75 kg selecionados e 74 kg no último ponto. Busca por foodNamePh identificou pantry-screen.js. Exemplos de 75/74/71 px em PT/EN/ES na medição isolada a 14 px, sem corte do nome da auditoria em uma linha flexível de 220 px.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.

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

### [RV-39.07] - Seletores do Diário e peso

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Usar os controles locais de hora e data nos fluxos auditados, preservando teclado, limites e cancelamento.
- **O que se planeja fazer:** Conferir o contrato de seletores do diário e peso no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, metrics-screen.js, temporal-field.js, controlador, entradas Web e legado, CSS e I4-B.
- **O que foi feito:** Horários do menu, refeição, água e suplemento e calendário de pesagem usam o idioma do app. Busca por time, date, showPicker, createDiaryScreen e createMetricsScreen cobriu entradas, testes, fixtures e scripts. Migrados mocks, espelho JSX e o preenchimento do I4-B mantendo 12:35 e a asserção de persistência. Escape e Voltar simulado preservaram a janela pai, dia futuro desabilitado. Nenhum título de cenário mudou.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.

### [RV-39.08] - Peso atípico

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Avaliar uma confirmação contextual reversível sem bloquear pesos válidos.
- **O que se planeja fazer:** Conferir o contrato de peso atípico no Chromium em ambos os temas e revisar consumidores.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js e testes de pesagem.
- **O que foi feito:** Proteção de digitação experimental para diferença de um fator de dez ou mais frente ao último peso ou ao original em edição. A primeira ação pede revisão, a segunda aceita. Alterar o rascunho invalida a confirmação. Sem novo limite clínico ou mudança de persistência. Verificados 75 para 1 kg, revisão após editar e gravação normal de 74,5 kg em simulação.
- **Alinhamento:** implementação local. Persistência do horário e destino confirmada no I4-B. Faltam CI integrada e conferência física. Impacto potencial na navegação em Android.

**Evidência compartilhada RV-39.03 a RV-39.08, 29/12/2026.** Na base 30d706e com alterações locais, preflight sem avisos e 475/475 testes unitários selecionados. Corrigidos os consumidores de rótulos da câmera e a contagem de scripts da fixture antes do resultado final. Chromium isolado com componentes reais e dados simulados em Pixel 5 e desktop 1366 px, temas claro e escuro, 64 capturas locais em rv39-local. Comparação visual com 6a-camera-idle, 04-log-supplement-dose, 05-add-sheet e 08-log-sheet-weight. Não comprova igualdade integral de telas, câmera física ou dados remotos. Web e Android compartilham os componentes. Sem alvo iOS específico neste recorte. Naquela etapa, sem uso da conta compartilhada ou CI.

**Validação de RV-39.03 a RV-39.08 em 30/12/2026.** Pacote isolado sobre 2d8e834, sem C26-B. Preflight sem avisos, 300/300 unitários em oito arquivos e build Vite aprovado. No recorte autenticado de i4b-add-sheet.visual.spec.js:219, a preparação e as provas em desktop e celular passaram (3/3 em 130,345 s, sem saltos nem instabilidade). A nova sessão manteve o destino e o horário 12:35. Reserva 52774576205 encerrada. A contagem da fixture legada passou a 77 scripts, 75 externos, preservando o tutorial e a proteção inicial do Android. A prova de peso em aparelho e a CI integral continuam pendentes.

### [RV-40.01] - Menu do Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Garantir ícones legíveis e uma saída identificável.
- **O que se planeja fazer:** Aplicar o esboço aprovado, SVGs próprios, idioma, chave de tema e grupos.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, one-ui.css, nutrition-tracker-controller.js.
- **O que foi feito:** Aplicados os dez ícones SVG do esboço, subtítulo do idioma e chave acessível. Corrigidos separadores e visibilidade da saída em 320 × 640. Componente real em app-header-navigation.js.

### [RV-40.02] - Origem dos alimentos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Explicitar a origem de cada busca.
- **O que se planeja fazer:** Identificar busca na despensa, leitura de código de barras, descrição de refeição e filtros Minha despensa, Refeições salvas e Base online.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, add-screen.js, meal-result-sheet.js.
- **O que foi feito:** Atualizados os três atalhos em diary-screen.js, filtros, busca contextual e identificação da origem no painel de porção. Consulta externa continua explícita. A tradução é local aos componentes.

### [RV-40.03] - Quantidade antes de incluir

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar adições acidentais e incrementos de dez unidades.
- **O que se planeja fazer:** Abrir pelo +, tornar o nome informativo, confirmar, editar ou retirar a seleção e variar unidades de uma em uma.
- **Recursos/arquivos principais envolvidos:** add-screen.js, meal-result-sheet.js, nutrition-tracker-controller.js, testes I4-B.
- **O que foi feito:** O nome é informativo. O botão abre a porção, confirma ou edita por ID, permite retirar e preserva a busca. Unidades variam em 1, g e ml em 10. Ajustados NumericField e fluxo autenticado. I4-B preserva 12:35 e usa o contexto original para restaurar, com verificação independente e bloqueio em erro de leitura.

### [RV-40.04] - Refeição pelo horário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 31/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar o café da manhã como padrão fixo.
- **O que se planeja fazer:** Sugerir pelo horário local ou escolhido até escolha manual. Preservar edição, origem e rascunho. Sem horários personalizáveis.
- **Recursos/arquivos principais envolvidos:** nutrition-tracker-controller.js, add-screen.js.
- **O que foi feito:** Definidos os inícios locais 05h00, 11h30, 16h00, 19h00 e 22h30 para café, almoço, café da tarde, jantar e ceia. Antes das 05h00 vale ceia. Escolha manual prevalece inclusive na descrição e na revisão.

**Validação local RV-40 em 31/12/2026.** Trabalho separado sobre 014dd43 (#421), main 9999819. Busca em testes, auxiliares e scripts por tray-name, tray-toggle, placeholder, openStagedMeal, data-create-menu-option, onMealChange e menu-settings. Consumidores atualizados em i4-create-menu, numeric-field, authenticated-flows, manual-meal-result e i4b-add-sheet, sem alterar títulos, limites ou legacyDish. 317 testes unitários selecionados aprovados. Chromium com componentes reais e dados simulados em 320, 390 e 1366 px, claro e escuro, menu PT, busca e registro PT/EN/ES. Após ajuste da altura, seis conferências do menu. Sincronização com a main d1d5295, de árvore idêntica à 014dd43. Build Vite e preparação do mínimo legado com verificação dos digests aprovados. Recorte Vite autenticado no Chromium desktop e móvel com 22/23 em 571,491 s. I4-B passou nos quatro casos, incluindo repetição e persistência de Almoço às 12:35 em nova sessão nas duas larguras. A leitura inicial falha de forma explícita se indisponível. A sessão de restauração fica pronta antes de escrever e a conferência independente confirmou a reposição dos dados iniciais.

O único erro foi a ambiguidade de Cancelar no teclado móvel e no fechamento da porção em numeric-field.visual.spec.js. O teste agora busca a ação dentro do teclado e confirma que ele fechou. Nova preparação e cenário PT/EN/ES nas duas larguras aprovados, 3/3 em 93,062 s, sem pulos nem instabilidade. Reservas encerradas e portas livres. Web e Android compartilham a interface, sem alteração nativa iOS. Pendentes CI integral, integração e conferência física do candidato conjunto com C26-B.
