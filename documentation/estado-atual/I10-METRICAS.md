# I10 — Redesenho da aba Métricas

A revisão posterior de gráficos, pesagens e metas está em [RV-25 a RV-35](UI-VISUALS-FATIAMENTO.md). O encerramento da I10-A não atesta as alterações posteriores do #368.

## Fonte aprovada

O contrato visual e comportamental vem de `UI_visuals/trofia-metrics-journey/FLOW.md` e de seus 46 PNGs claro/escuro. A referência é especificação, não código a copiar. A implementação reutiliza os componentes, tokens, modelos e serviços do Trofia.

## Sequência aprovada

### I10-A — Jornada e estado atual

- **Status:** concluído.
- **Escopo:** frame da tela, cabeçalho, Progresso/Metas, jornada, plano/previsão, CTA de pesagem, tiles de Peso/IMC/TMB e estados skeleton/sem pesagens/uma pesagem/altura ausente.
- **Preservar:** `bodyMetrics`, `bodyComposition`, `normalizedWeightEntries`, `weeklyProgress`, `weightTrend`, persistência e hooks `data-tutorial` equivalentes.
- **Fora desta subfatia:** gráficos detalhados, composição corporal, sheets, histórico editável e listas completas de metas.

### I10-B — Gráficos e composição corporal

- **Status:** não iniciado.
- **Escopo:** seleção/range persistentes, gráficos de peso/TMB/gordura/cintura/músculo, alvos, estados insuficientes, composição corporal e previsão.

### I10-C — Pesagens e histórico

- **Status:** não iniciado.
- **Escopo:** registrar/editar pesagem em sheet, keypad, validações existentes, histórico compacto, exclusão e Undo.

### I10-D — Metas, perfil e nutrientes

- **Status:** não iniciado.
- **Escopo:** alvos diários, lista de perfil, seletores, editores numéricos e metas Auto/Personalizado sobre a matemática atual.

## Compatibilidade com trabalho paralelo

I10-A é compatível com a I4-A porque trabalha em `metrics-screen.js`, modelos/estilos com namespace de Métricas e testes próprios. Ela consome a navegação e o botão central existentes, mas não modifica os arquivos do menu de criação da I4-A. Qualquer suíte autenticada permanece serializada pelo coordenador compartilhado.

## Gate

Preflight, unitários focados e completos, recortes Playwright legado/Vite, `npm test` integral, CI autenticado real e documentação conforme `documentation/PADRAO-DOCUMENTACAO.md`. Os testes devem refletir a interface entregue antes do commit final.

## Evidência local atual da I10-A

- Em 01/11/2026, o gate autenticado encontrou apenas arredondamento subpixel do Chromium na altura da aba (`43.999969px` para o contrato de 44px); a asserção passou a arredondar a medição de CSS para pixel inteiro, sem reduzir o limite visual. A revalidação proporcional e o gate integral seguem pendentes.
- preflight com 0 avisos;
- 16/16 contratos focados da tela de Métricas;
- 1.565/1.565 testes unitários completos na base dos recortes autenticados `7f218c7`;
- build Vite com 848 módulos e allowlist de 14 arquivos;
- recorte Playwright dedicado verde no legado 5/5 e no Vite 5/5 para claro/escuro, Progresso/Metas, jornada, tiles e geometria;
- helpers preexistentes reconciliados com a interface entregue e comprovados por 18/18 casos no legado e 18/18 no Vite;
- o CTA novo revela e abre o formulário de pesagem existente como transição até a I10-C, mantendo peso, gordura corporal, cintura, massa muscular e salvamento acessíveis sem alterar persistência.
- `main` incorporada até `63b7bbd` sem conflito de runtime; o tutorial foi alinhado aos nomes entregues Progresso/Progress/Progreso e protegido por contrato UMD/ESM; nessa base passaram novamente sintaxe, `git diff --check`, preflight com 0 avisos, 16/16 focados de Métricas, 11/11 do tutorial, 1.567/1.567 unitários e build Vite com 848 módulos/allowlist de 14 arquivos;
- gate integral autenticado verde com smoke legado em 185 aprovações e 10 skips estruturais esperados, smoke Vite 195/195, CSP verde e cutover 60/60.
- Em 30/10/2026, a reconciliação `453d9a2` incorporou `origin/main` em `04a77bc` sem conflitos; os dois diffs de merge passaram em `git diff --check`. Em 01/11/2026, a reconciliação `3c1784c` incorporou `origin/main` em `f025e47`, incluindo validações C08 e documentação correlata sem conflito; `git diff --check` passou. O gate autenticado permanece pendente.
- Em 04/11/2026, o PR técnico #348 foi mesclado em `b23b4c4` depois de CI verde: preflight sem avisos, 1.592 unitários, Worker 48/48, Functions 77/77, smoke legado 195 aprovados + 10 skips estruturais e smoke Vite 205/205 com CSP verde. Do primeiro commit ao merge transcorreram 22 dias 4 h 31 min 26 s. O SHA técnico final consumiu 2 h 10 min 52 s de CI (30 s leve + 2 h 10 min 22 s pesada) nos runs `41793919985`/`41793919976`; a `main` confirmou o merge nos runs `41818531209`/`41818531281` em 31 s leve e 1 h 59 min 3 s pesada. O #356 passou no preflight 41869767451 e foi mesclado em d087019 em 04/11/2026 às 16:42:13 UTC.

Uma tentativa anterior havia passado 184 casos e mantido 10 skips estruturais no legado antes de parar por `auth-refresh-timeout` no bootstrap isolado do GenericDialog mobile. Os artefatos foram preservados e nenhum retry automático foi feito; a execução final acima comprovou a fatia integralmente na base integrada.

Os `npm ci` da raiz e do Worker instalaram exatamente os lockfiles na worktree isolada; nenhum manifesto ou lockfile foi alterado. Lock, lease remoto e portas foram liberados após a execução.
