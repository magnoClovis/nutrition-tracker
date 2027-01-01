# Central de documentação do Trofia

Esta pasta reúne as fontes internas e as versões completas de três documentos de referência: uma apresentação do Trofia para público leigo, uma visão técnica completa e um histórico cronológico detalhado do desenvolvimento.

Os arquivos em `estado-atual/` e `historico/` oferecem fontes classificadas, um resumo confiável do estado corrente e registros históricos rastreáveis. As rodadas completas dos documentos finais ficam preservadas separadamente em `snapshots/`, sem sobrescrever rodadas anteriores.

## Estrutura

- [`estado-atual/`](estado-atual/) contém documentos sobre capacidades, contratos, compliance, operação, riscos e planejamento conhecidos na data da captura.
- [`historico/`](historico/) contém cronologias de uma frente ou chat específico, sustentadas por commits e pull requests.
- [`snapshots/`](snapshots/) contém as versões completas dos documentos finais, agrupadas pela data de geração no formato `AAAA-MM-DD`.
- [`PADRAO-DOCUMENTACAO.md`](PADRAO-DOCUMENTACAO.md) define a Definition of Done documental obrigatória para todas as frentes.
- [Wear OS](estado-atual/WEAR_OS_ROADMAP.md) é o roteiro próprio do relógio para Principal, Nativo, UIUX, QA, Segurança e Docs. Os cinco guias WEAR_OS são fontes originais de `estado-atual/`, sem cópias na raiz. Consulte o [painel](estado-atual/WEAR_OS_STATUS.md) para distinguir plano de execução.
- [`estado-atual/ORG_PLANO_REORGANIZACAO_REPOSITORIO.md`](estado-atual/ORG_PLANO_REORGANIZACAO_REPOSITORIO.md) detalha a sequência ORG aprovada, os destinos propostos e os gates de preservação; ainda não há migração estrutural autorizada por esse plano.

Cada subpasta de destino possui um README de responsabilidade. Quando uma fatia ORG mover um documento, o mesmo PR deverá registrar no README do destino sua finalidade, origem, leitores e relação com eventuais cópias controladas. Os documentos já existentes serão inventariados na ORG-0, sem atribuição retrospectiva presumida nesta preparação.

Os arquivos originais continuam na raiz porque podem ser consumidos por scripts, testes, CI ou processos de publicação. As cópias desta pasta têm cabeçalho de proveniência e não devem ser editadas no lugar do original.

## Snapshots dos documentos finais

O [índice de leitura](snapshots/README.md) reúne os links diretos para PDF, Word e Markdown. A rodada de [01/09/2026](snapshots/2026-09-01/) inclui apresentação, arquitetura e histórico. A de [01/11/2026](snapshots/2026-11-01/) também inclui os comparativos para leigos e para o público técnico.

Cada rodada completa ocupa uma nova pasta `documentation/snapshots/AAAA-MM-DD/`. Use o mesmo nome de arquivo para os três formatos de cada documento, mudando apenas a extensão. Mantenha as rodadas anteriores intactas. A revisão editorial 1.2 de setembro e novembro foi autorizada especificamente para a apresentação dos relatórios, com preservação das fontes Markdown e das datas de corte.

## Como interpretar os estados

- **Concluído / implementado:** existe código, configuração ou publicação comprovada pelas fontes citadas.
- **Em andamento / parcial:** existe entrega parcial, PR aberto ou trabalho residual conhecido. “Parcial” não significa necessariamente que alguém esteja trabalhando nele neste instante.
- **Planejado / não iniciado:** decisão ou intenção registrada, sem garantia de código disponível hoje.
- **Não determinado:** as fontes consultadas não permitem afirmar o fato com segurança.

O [`estado-atual/RESUMO-STATUS.md`](estado-atual/RESUMO-STATUS.md) é a entrada recomendada. O `ROADMAP.md` mistura os três estados deliberadamente e deve ser interpretado pelos marcadores da coluna “Estado atual”, não apenas pela posição do item.

## Convenção para `historico/`

Cada frente escreve em um arquivo próprio:

`AAAA-MM-DD-nome-curto-do-chat-ou-frente.md`

- A data é a data real do commit ou PR mais recente daquela frente.
- Quando a data não puder ser confirmada, usa-se `sem-data`.
- O nome curto deve remeter à tarefa ou chat de origem, por exemplo `auditoria-arquitetura-ia`.
- Dois chats não devem compartilhar o mesmo arquivo; uma continuação comprovadamente pertencente à mesma frente pode atualizar seu arquivo e sua data.
- Toda afirmação histórica material deve citar PR, commit ou documento. O que não for comprovável deve aparecer como **não determinado**, nunca como inferência silenciosa.

## Inventário das cópias

### Estado e planejamento

- `ROADMAP.md`: sequência consolidada; mistura concluído, parcial e planejado.
- `VERSIONING.md`: releases existentes e checkpoints futuros.
- `PENDENCIAS.md`: decisões adiadas e entradas resolvidas.
- `BUG-INVENTORY.md`: conversão Markdown do inventário original em texto.
- `STABILITY_TODO.md`: checklist histórico com itens abertos e concluídos.
- `CHANGELOG_DESIGN.md`: mudanças de UX já registradas.

### Contratos e rollouts

- `AI_NUTRITION_POLICY.md`: política canônica das superfícies de IA.
- `NUTRITION_SCORE.md`: contrato do `meal-score-v2`.
- `C22_ROLLOUT.md`: matriz usada no rollout da exclusão administrativa.
- `C24_FATIA_7_VALIDACAO.md`: validação do reconhecimento por imagem.
- `C14_B2_FIRESTORE_SCHEMA_INVENTORY.md`: evidência sanitizada do inventário read-only que fundamenta as allowlists das rules.
- `C14_C_APP_CHECK_WORKER_ROLLOUT.md`: estado, gates, evidências e rollback do rollout progressivo de App Check no Worker de IA.
- `C14_F2_PRE_INVENTARIO_IAM_DEPENDENCIAS.md`: baseline e reconfirmação somente leitura de IAM, invocadores, Functions/Tasks, segredos por nome/tipo, retenção de artefatos e dependências da C14-F2 em andamento.

### Compliance e operação

- `compliance/`: políticas PT/EN/ES e referência do Google Play Data Safety.
- `operacao/`: guias históricos de smoke test convertidos para Markdown.
- `operacao/REFERENCIAS-TECNICAS.md`: índice de fontes técnicas que permanecem na raiz ou nas pastas de testes.
- `operacao/MONITORAMENTO-PASSIVO.md`: regra para acompanhar testes, CI, builds e deploys por heartbeat silencioso, sem polling contínuo.
- `operacao/TESTE-FISICO-GALAXY.md`: checklist obrigatório de preparação, proteção de conta, restauração do aparelho e encerramento de ADB em validações físicas.
- `estado-atual/C14_F1_WORKER_TIERS_OBSERVABILITY.md`: contrato de pseudonimização, tiers em observação, limites do Gemini e métricas sanitizadas do Worker.

## Base desta captura

- Repositório: `magnoClovis/nutrition-tracker`.
- Branch-base: `main`.
- Commit-base: `5c51fa530b4d88b1d34a56f5648a1b3895f1ede6` (merge do PR #152).
- Data de captura: 31/08/2026.
- Limitação: `versionCode` de artefatos Android é historicamente ajustado fora dos commits; seu valor distribuído não deve ser inferido apenas de `android/app/build.gradle`.
