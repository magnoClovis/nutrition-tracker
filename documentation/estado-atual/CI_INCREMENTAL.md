# CI incremental do Trofia

**CI-INCREMENTAL · Trofia-Principal · 20/12/2026 · em andamento.** Válida para Principal, UIUX e demais frentes quando integrada. Não altera aplicativo, conta de teste, permissões nem publicação.

## Procedimento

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
- CI-OPT-E: apenas o recorte inteiramente público de initial-loading e/ou registration-progressive usa dois workers e dispensa a preparação autenticada. Seleções mistas e suítes integrais conservam as dependências, a serialização e os limites anteriores.
- quick: alteração apenas de unitários ou documentação em draft misto. Preflight e unitários sem segredos.
- public: exclusivamente initial-loading e registration-progressive. Acrescenta build e Playwright legado/Vite em runner sem conta, sem dependência auth-setup.
- focused: preflight e unitários, build e arquivos Playwright afetados em legado e Vite. Mapa exato em scripts/ci-incremental.js: cadastro, perfil, despensa, Diário, metas, métricas, backup e seletores. Combina e deduplica arquivos. Um spec editado roda inteiro em ambos os projetos; não há reaproveitamento de resultado de outro SHA. Componentes centrais, notificações nativas sem mapeamento, Android, regras, Worker, Functions, dependências e infraestrutura não reconhecida usam integral.
- full: matriz original incluindo Worker, Functions, legado, Vite e CSP. Um erro bloqueia a continuação dependente. Ações com falhas conservam diagnósticos; nunca divulgar conteúdo sensível.

## Concorrência, limites e manutenção

O grupo nutrition-authenticated-suite é compartilhado por cada job que usa conta e pelo lease local. Fila max, sem cancelar execução em andamento. Entre legado e Vite outro titular pode adquirir o grupo; não assumir continuidade de dados. O coordenador local ainda recusa CI remota ativa de forma conservadora. Coordenar antes de iniciar. Testes públicos rodam fora do grupo, com portas locais e relatórios exclusivos da worktree; não iniciar duas suítes no mesmo diretório.

A main estava sem proteção de branch na inspeção. O workflow sinaliza resultado integral, mas não impede administradores de ignorarem a política. Proteção remota exige decisão separada, inclusive tratamento do fluxo documental sem CI pesada. Não configurar o check como obrigatório global sem resolver esse caso. Não há mudança no gatilho de Pages.

Para ampliar o mapa, revisar as dependências e adicionar contrato unitário, verificar a seleção com --list e executar em draft. Novos specs públicos exigem revisão de ausência de autenticação e escrita remota. Em dúvida, remover o mapeamento para voltar ao modo integral. Para reverter toda a política, restaurar workflows e scripts por PR técnico revisado, preservando a exclusão mútua com o lease.

## Evidências e medição

No [run integral do #367](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50649977225), o mesmo cenário ChoiceField falhou em desktop e mobile antes de Vite/CSP. Para abrir a sugestão de refeições, instale a fixture de tests/smoke/meal-suggestion-pantry.js antes da primeira navegação. Ela intercepta get/set de pantry_v2 no documento e é reinstalada a cada recarga. Não pressupor que outro teste deixou alimentos na conta. Validar o cenário e selection-controls nos dois projetos, depois a matriz integral. O recorte não substitui a matriz.

Na validação local isolada, 3 casos de carregamento desktop legado e 1 de cadastro móvel Vite passaram sem usar a conta. O filtro do backup selecionou o setup e somente o cenário desktop solicitado em --list, sem executar esse teste autenticado. Ainda faltam validação remota do workflow e adoção. Comparar por modo duração de fila, duração dos jobs e total por PR incluindo falhas; não extrapolar economia a partir dos testes locais.
