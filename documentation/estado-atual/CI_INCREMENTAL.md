# CI incremental do Trofia

27/12/2026 — CI-OPT-PROVAS, complemento local ao #394. B5: no quick público, só no primeiro disparo e saída 1, repetir diagnóstico mantendo specs originais, sem login, um worker por ambiente e saída original inalterada. Descoberta e conferência por ID; nunca aprovar por soma. C8: registrar apenas a fase da recusa (inclusive qual dimensão de equivalência divergiu), sem dados do ambiente; manter integral. Sem mudar o workflow, a regra para título ou Pages. Se houver falhas públicas e privadas juntas, executar somente o recorte público com as demais pendentes (deferred); falha de setup impede o recorte. Para a integração curta conferir os caminhos no head e no merge e exigir zero explícito de ausentes e erros globais. Draft R2 misto exige igualdade entre mapas; Vite completo no recorte e legado nas specs fora da lista segura ou com condicionais próprias. R3 ou incerteza: manter ambos.

### 27/12/2026 — candidato consolidado posterior ao #392, não publicado

- Revisão técnica: ambos os jobs completos e agregador continuam obrigatórios. Mudança estrutural, segurança, dados ou infraestrutura nunca toma a rota curta pós-merge. Em rascunho focado, somente impacto cumulativo R1/R2 com seleção idêntica entre os dois mapas, lista explícita e sem indícios específicos do legado admite Vite sozinho. Em dúvida executar ambos. Não transportar aprovações entre SHAs.
- F2: antes do Playwright focado, consultar o PR no mesmo repositório, número e branches. Pular apenas se já fechado ou head substituído. Se a consulta falhar, manter o teste. Nenhum cancelamento, limpeza de outro job ou liberação forçada de conta.
- C8: push main não forçado, primeira tentativa e alteração literal do título HTML como única mudança técnica (pode acompanhar README.md e Markdown diretamente em documentation/estado-atual ou documentation/historico; sem remoções ou mudanças de modo). Exigir base ancestral atual, pais e árvore iguais à integração comprovada, PR interno mesclado, CI integral de primeira tentativa iniciada nas últimas 24 h, jobs Windows, passos completos, inventários, exceções, imagem, dependências e entradas conferidos, cadência recente e main ainda no SHA. A prova vem da API mais conferência dos logs, não de flags do PR. Executar job Main - verified title integration com preflight, unitários, build e CSP. Ele não é uma integral nem renova a data. Pages mantém exigência do push verde. Sem prova, repetir integral. Reversão: TROFIA_FORCE_FULL=1 nas variáveis do workflow ou repetir o run inteiro. Não ativar exceção para incidente ou release.
- Contraprova automática pública: 1–4 falhas inesperadas, arquivos initial-loading ou registration-progressive, 1ª tentativa, descoberta e filtro por identidade, sem dependências autenticadas ou credenciais. A falha segue vermelha. Exclusões de legado no custo de PR exigem IDs revisados iguais em ambas as tentativas e evidência da exceção, nunca viram tempo economizado.
- Auditoria programada preserva a referência anterior quando há integração curta ou repetição parcial verde identificada. Se faltar referência, revisão manual. Não há alteração no gatilho de Pages.

27/12/2026 — Trofia-Principal. #392 integrado em 39cd01a. Main 52082268171 verde: legado 211 limpos em 221, dez exceções; Vite 221/221 e CSP; nenhum ausente ou erro global. Preflight 52082268240, Pages 52092594390 e relatório 52092594423 verdes. A comparação consultiva retornou full, sem reutilização. Cadência: 17 mudanças técnicas, janela de 15 dias, referência 11/01/2027 10:07:49 UTC se nada mudar. Nova leitura local dos registros da API após a execução original indicou matched entre 52071559435 e 52082268171. Causa da diferença não isolada. Nenhuma dispensa automática. B4 seleciona falhas e consumidores; B5 ainda não substitui nova aprovação integral.

27/12/2026 — #389 e #390 integrados até e07c564, revisão 51980806258, main 52014559035 e Pages 52026021612 verdes. O recorte após correção é diagnóstico local, o relatório de cadência é consultivo, o gate integral segue obrigatório. Evidências e métricas nos registros da frente Principal.

### Candidato local após #390 — 27/12/2026

- Para artefato de PR use TROFIA_RETRY_SOURCE=pr no processo de node scripts/ci-retry-local.cjs vite ID TENTATIVA --preview. Omitir para main. --run e --run-after-fix SHA_ORIGINAL somente com fila livre e coordenador; --cost também aceita PR com tentativa seguinte do mesmo run, SHA, branch, árvore, ambiente e inventário, logs de ambos os jobs e snapshots íntegros. Exigir árvore limpa, job e JSON correspondentes, mesmo repositório, commit de integração com segundo pai igual ao head e árvore igual à origem. Recusar combinação de bases, relatório adulterado ou ausência de evidência. Não importar resultado do recorte como aprovação.
- Vite vem primeiro nos drafts focados autenticados para expor falhas do ambiente distribuído mais cedo. Se falhar, o draft falha. Ordem da integral inalterada.
- ci-duration.yml consulta PR e jobs em leitura. ci-integrated-review.cjs RUN_MAIN distingue full, divergent e matched, sem reutilizar nem publicar. Só primeira tentativa, repositório interno, duas árvores e pais correspondentes, checkout dos dois jobs, versão da suíte, inventário, ambiente, dependências, build, workflow e exceções verificadas. A saída é consultiva; a prova independente de integridade ainda é necessária.
- O evento schedule de ci.yml consulta às 03:17 UTC; não é publicação Pages. A partir da última integral verde de main confirmada: 30 dias ou 15 com pelo menos dez alterações técnicas na janela anterior de 15 dias. Consulta leve não reinicia a data. Sem evidência segura, revisar manualmente; com fila ocupada, adiar. Os jobs pesados mantêm o grupo exclusivo. Reversão: remover evento e etapa periodic juntos, reverter modo de plan; para comparação remover só a etapa consultiva e leitura de PRs.

### Consolidação no #390 — 26/12/2026, validação pendente

- Ordem: coletar preflight, unitários, Worker e Functions. Instalar Chromium no job legado somente com os quatro verdes. Na falta de sucesso explícito de qualquer verificação obrigatória, o job falha; o agregador ainda exige os dois jobs completos. Em ci-run-timing.cjs, ausência por falha anterior comprovada significa blockedBeforeBrowser e durações nulas, não zero. Não usar esse caso para calcular economia.
- Público: conferir o relatório independente de cada processo (arquivos com identificador único), dois projetos por spec, runtime, workers, casos limpos e mesmos IDs nas duas configurações. Apenas os dois arquivos públicos revisados. A configuração autenticada continua em série. Não ampliar simultaneidade com uma conta única.
- Contraprova local após correção: node scripts/ci-retry-local.cjs vite ID_ARTEFATO TENTATIVA --run-after-fix SHA_ORIGINAL. Somente checkout confiável limpo, com credenciais locais e conta coordenada, nunca no Actions. O SHA original deve ser o push falho da main correspondente ao artefato e ancestral do HEAD. A seleção reconcilia a descoberta com falhas, ausências, dependências e o impacto cumulativo R1–R3. Ambiguidade, exclusão, caso extra, erro global, grupo serial ou seleção excessiva recusam a execução. --run sem alteração exige a revisão original. Não usar aprovação local como resultado remoto. Reverter removendo a opção, preservando a prévia.
- Manutenção e tempos: CI_OPT_MAINTENANCE e CI_OPT_TEMPORAL são diagnósticos agregados. ci-duration.yml consulta em modo de leitura a cadência em push verde da main, sem disparar workflows nem publicar; comparações de histórico continuam restritas à primeira tentativa. Para reverter, restaurar a ordem anterior, remover a etapa consultiva e retornar ao modo público serial. Não mudar o fluxo de Pages.

26/12/2026 — Lotes locais em avaliação. Exclusivamente index.html com troca textual simples do título no head: comparar os blobs do diff acumulado no Git, sem confundir o título SVG. Rascunho seleciona app-orchestration e initial-loading.visual com preparação, e a identidade unitária confere Trofia no head. Outra edição no arquivo ou escopo misto conserva integral. Reversão: retirar o caso especial.

No quick público com TROFIA_PUBLIC_WORKERS=2, ci-focused executa duas configurações em paralelo com um worker cada, servidores e saídas distintas, reporters list e JSON, sem credenciais de teste ou dependência autenticada. Aguarda ambas e exige os mesmos IDs da descoberta por ambiente e entre ambientes, sem falhas, omissões ou repetições. TROFIA_PUBLIC_SERIAL=1 restaura a ordem anterior. Focado autenticado segue serial. O ensaio 2+2 passou uma vez mas falhou na repetição no primeiro quadro de initial-loading móvel em ambos (0 ms, mínimo de 70 ms). Sem atribuição de causa; descartado 2+2, sem mudar asserção, tempo ou produto.

26/12/2026 — Piloto local sobre 1092d81, não ativo na main. Alteração isolada de tests/smoke/ci-preparation.cjs em draft cobre backup-preview-diagnostic, desktop-diary.visual e temporal-field.visual com preparação autenticada. Para telas, unir o mapa incremental ao de impacto: Despensa 6, Métricas 4, Diário 11 (integral por ultrapassar oito). Outros riscos continuam acumulados e revisão permanece integral. Testes confrontam os consumidores reais do helper. Se houver divergência, manter integral; reverter os dois mapas em conjunto para desfazer o piloto.

**CI-INCREMENTAL · Trofia-Principal · 20/12/2026 · em andamento.** Válida para Principal, UIUX e demais frentes quando integrada. Não altera aplicativo, conta de teste, permissões nem publicação.

## Procedimento

Proposta local de 26/12/2026: CI_OPT_COUNTERCHECK relata uma contraprova automática no job Vite para um 503 externo isolado na geometria, sem mascarar a falha original. Ver CI_OPT_POLITICAS.md para critérios. Não é autorização de reaproveitamento ou de merge.

Piloto local consultivo de 25/12/2026 (B4/B5/J2): na raiz de uma worktree limpa do SHA de um push falho da main, com gh autenticado, Python 3 e dependências instaladas, usar `node scripts/ci-retry-local.cjs vite ID_ARTEFATO_FALHA N_TENTATIVA --preview` (ou legacy). Omitir o modo também só calcula a seleção. O script pode ser chamado por caminho absoluto de outra worktree para análise histórica, não para executar.

- `--compare caminho.json`: comparar os IDs da contraprova local; não comprova a origem do JSON.
- `--cost`: só após terminar a tentativa seguinte do mesmo run, comparar durações de casos nas duas matrizes completas equivalentes. Não mede economia de relógio.
- `--run`: somente no próprio checkout, após liberação da conta e em worktree de testes com dist descartável. Reconstrói e verifica dist para Vite, usa o globalSetup autenticado e saída exclusiva. Não substitui validação do navegador CSP, demais jobs ou aprovação. Sem artefato íntegro, seleção inequívoca ou resultados completos, manter a validação integral.

1. Trabalhar em draft isolado. Se houver erro, registrar SHA, job, projeto, caso e diagnóstico sanitizado. Reproduzir primeiro o caso afetado; não aumentar tempos, suprimir asserções nem repetir até passar.
2. Corrigir e verificar o caso e os vizinhos. Executar preflight, unitários e diff. O push normal do draft seleciona o recorte remoto. Consultar o resumo do job plan. Não interpretar um job dispensado como cobertura.
3. Antes de tirar do draft, obter a autorização necessária e combinar a fila. O evento ready_for_review executa a matriz completa. Novos commits fora do draft também. Conferir base, SHA, diff e os jobs completos “Preflight, unit and legacy Playwright”, “Vite Playwright and CSP” e “Trofia - integral”. Exigir sucesso efetivo, não skipped. Sem aprovação integral vigente não mesclar.
4. Após merge de código, CI completa da main permanece obrigatória. Registrar evidência e tempos conforme PADRAO-DOCUMENTACAO, sem novo commit no PR técnico apenas para copiar resultados. Documentação pura mantém o fluxo leve.

## Reproduzir um único caso

Na worktree correta com dependências instaladas, localizar a linha atual com Playwright --list. Para Vite, gerar dist atualizado antes da execução. Exemplo histórico do #366:

```powershell
npm.cmd run build:vite
npm.cmd run test:focus -- vite tests/smoke/app.smoke.spec.js:225 desktop-chromium
```

Trocar vite por legacy para o cliente legado. Sem sufixo de linha, roda o arquivo; sem projeto, ambos os navegadores. Uma linha gerada em loop pode representar vários casos. A preparação de autenticação também roda quando necessária. Só usar conta descartável aprovada com o coordenador de lease; jamais copiar credenciais em comandos ou relatórios. Se faltar configuração ou a fila estiver ocupada, parar a etapa autenticada. O recorte não substitui CSP nem emuladores.

## Seleção automática

- GitHub separa documentação por caminhos: documentation/**, *.md e *.txt na raiz. O #367 usava o delta do push em synchronize. Na revisão CI-OPT-C todos os eventos de draft usam a diferença acumulada desde a base comum, para não ocultar mudanças anteriores. Em synchronize também se exige ancestralidade do head anterior. Execução sobre o checkout de integração do GitHub. Histórico ausente, rebase não ancestral, remoção, diff vazio, escopo desconhecido, mais de oito arquivos de teste ou mudança estrutural: integral.
- CI-OPT-E: em main (#379) o recorte inteiramente público de initial-loading e/ou registration-progressive usa dois workers e dispensa a preparação autenticada. No #390, orçamento total de dois distribuído entre os ambientes conforme descrito acima. Seleções mistas e suítes integrais conservam as dependências, a serialização e os limites anteriores.
- quick: alteração apenas de unitários ou documentação em draft misto. Preflight e unitários sem segredos.
- Piloto local 23/12: o resumo de PR mostra também o risco R0–R5 e a diferença de quantidade de specs entre dois recortes. Quando algum plano é integral não se comparam listas. O diagnóstico não altera o modo nem a lista efetivamente executada.
- public: exclusivamente initial-loading e registration-progressive. Acrescenta build e Playwright legado/Vite em runner sem conta, sem dependência auth-setup.
- focused: preflight e unitários, build e arquivos Playwright afetados em legado e Vite. Mapa exato em scripts/ci-incremental.js: cadastro, perfil, despensa, Diário, metas, métricas, backup e seletores. Combina e deduplica arquivos. Um spec editado roda inteiro em ambos os projetos; não há reaproveitamento de resultado de outro SHA. Componentes centrais, notificações nativas sem mapeamento, Android, regras, Worker, Functions, dependências e infraestrutura não reconhecida usam integral.
- full: matriz original incluindo Worker, Functions, legado, Vite e CSP. Um erro bloqueia a continuação dependente. Ações com falhas conservam diagnósticos; nunca divulgar conteúdo sensível.

## Concorrência, limites e manutenção

O grupo nutrition-authenticated-suite é compartilhado por cada job que usa conta e pelo lease local. Fila max, sem cancelar execução em andamento. Entre legado e Vite outro titular pode adquirir o grupo; não assumir continuidade de dados. O coordenador local ainda recusa CI remota ativa de forma conservadora. Coordenar antes de iniciar. Testes públicos rodam fora do grupo, com portas locais e relatórios exclusivos da worktree; não iniciar duas suítes no mesmo diretório.

A main estava sem proteção de branch na inspeção. O workflow sinaliza resultado integral, mas não impede administradores de ignorarem a política. Proteção remota exige decisão separada, inclusive tratamento do fluxo documental sem CI pesada. Não configurar o check como obrigatório global sem resolver esse caso. Não há mudança no gatilho de Pages.

Para ampliar o mapa, revisar as dependências e adicionar contrato unitário, verificar a seleção com --list e executar em draft. Novos specs públicos exigem revisão de ausência de autenticação e escrita remota. Em dúvida, remover o mapeamento para voltar ao modo integral. Para reverter toda a política, restaurar workflows e scripts por PR técnico revisado, preservando a exclusão mútua com o lease.

## Evidências e medição

No [run integral do #367](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50649977225), o mesmo cenário ChoiceField falhou em desktop e mobile antes de Vite/CSP. Para abrir a sugestão de refeições, instale a fixture de tests/smoke/meal-suggestion-pantry.js antes da primeira navegação. Ela intercepta get/set de pantry_v2 no documento e é reinstalada a cada recarga. Não pressupor que outro teste deixou alimentos na conta. Validar o cenário e selection-controls nos dois projetos, depois a matriz integral. O recorte não substitui a matriz.

Na validação local isolada, 3 casos de carregamento desktop legado e 1 de cadastro móvel Vite passaram sem usar a conta. O filtro do backup selecionou o setup e somente o cenário desktop solicitado em --list, sem executar esse teste autenticado. Validação remota e adoção confirmadas em 35c2d29. Comparar por modo duração de fila, duração dos jobs e total por PR incluindo falhas; não extrapolar economia a partir dos testes locais.

## Resultado integrado do #367 — 22/12/2026
- #367: 7e577dd (20/12 15:46:16 UTC) → 35c2d29 (22/12 06:21:46 UTC). CI leve: 50649977242, 50892827816 e 50973578094 (24 + 29 + 22 s). Pesada: 50649977225 (1535 s, ChoiceField), 50892827732 (4170 + 2415 s, sem intervalo entre tentativas), 50973489241 (32 s, cancelada por base obsoleta) e 50973578206 (6059 s). Soma de durações por execução, não tempo de relógio nem faturamento. Main separada.
- Consumidores: diff dos workflows CI/lease e referências em scripts, credenciais e testes unitários. Preparação isolada de refeição e espera do botão habilitado preservadas. Plano integral em 0e98220; parciais de draft não aplicáveis. Checkout 8d8442e idêntico em conteúdo ao merge 35c2d29 (árvore 1b98f1d5).
- PR e main: 1772 unitários, Worker e 77 Functions aprovados; 211 aprovados e 10 pulados no legado, 221 aprovados no Vite e CSP verde. Na main, 50989503112 falhou inicialmente em dois casos móveis (artefato 17524412219): espera de dados de 12 s antes da saída da abertura em Métricas e limite de 30 s na busca em NumericField. Recorte local 3/3 em 86,755 s incluindo preparação; sem causa única comprovada. Tentativa 2 repetiu Vite/CSP e agregador. Pages 51005769063 ignorado na falha; nova execução 51017555113 aprovada.
