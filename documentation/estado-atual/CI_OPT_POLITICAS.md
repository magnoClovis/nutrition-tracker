# CI-OPT — políticas em avaliação, 21/12/2026

Branch local codex/ci-opt-1221 sobre a0d15f7. Não substitui #367, AGENTS ou o gate integral. Não há integração com a fila, escrita em serviços, leitura de credenciais ou mudança no aplicativo. Os protótipos não são uma autoridade para aprovar PRs.

## Preparação, reutilização e segurança (A–D)

- No diagnóstico de backup, sem TROFIA_BACKUP_PREPARATION mantém-se abertura e recarga. Com normal, só se pula a recarga quando appLang, idioma da conta e aba Diário visível concordam em PT. Com reduced aplica-se a mesma regra mais movimento reduzido antes da abertura. Erros de leitura não são ocultados. Medir preparationMs e preparationReloads separadamente do tempo de prévia. Conservar storageState isolado por contexto, IndexedDB da preparação já existente e o gate de erros. Não compartilhar contexto gravável, não copiar sessões entre contas ou ambientes. Não usar em troca de idioma, restauração, transições, inicialização real ou provas de movimento. A/B autenticado pendente, em série, mesma árvore, conta de teste e dispositivo, exportação sem importar.
- Repetição: ver ci-smoke-report.cjs. Requer inventário independente completo, vínculo ao relatório, ambiente e dependências. Nunca aceitar trusted ou verified de código do PR. Falhas, ausências, skips e repetições permanecem pendentes. Mudanças de SHA exigem nova análise; não há reaproveitamento automático de um resultado vermelho.
- Simulação: node scripts/ci-impact.cjs BASE_SHA HEAD_SHA (40 caracteres). Diff acumulado do ancestral comum. R0 Markdown documental reconhecido; R1 título isolado de index.html em formato estrito; R2 spec conhecida; R3 módulo mapeado; R4 componente compartilhado, com expansão transitiva e validação integral conservadora; R5 desconhecido, caminho novo, removido ou renomeado, contrato crítico ou erro de leitura. As sugestões não cobrem todos os consumidores. Antes de ativar R1, comprovar título, acessibilidade e tradução nas três línguas. Avaliar também mudanças de permissões e dependências, comparar seleção com gates integrais em modo sombra.
- postMerge compara origem, PR, árvore, base, head, ambiente, dependências, workflow, suíte e entradas do build. Mesmo quando elegível, exige prova de integração; publish sempre falso. Faltam verificador independente, proteção contra reuso de atestado e separação explícita do gatilho de Pages em workflow_run. Nunca publicar por agendamento.
- review em ci-efficiency.cjs compara IDs opacos dos dois relatórios; ausência de correspondência exige inspeção, não exclusão. Ver [garantias exclusivas](CI_OPT_LEGADO.md). Reavaliar IDs por caminho, hierarquia e projeto antes de usar resultados de runs reais.

### Ensaio histórico local — 21/12/2026

`node scripts/ci-impact-replay.cjs a0d15f71e7cf4e8a9934351f3734c2ac6f974808` lê os últimos 30 commits pelo primeiro pai, sem checkout. Cada integração é comparada ao pai anterior. Não simula a fila nem o diff de cada push intermediário.

No protótipo edafa06: 11 R0, 19 R5. Após reconhecer adições Markdown, PDF/DOCX de snapshots datados e nomes documentais específicos: 17 R0, 13 R5. Mudaram ea993ca, 7ca8043, 5a2afd4, c721e3d, 499c7cd e 91858f6. Não são seis CIs economizadas: o workflow atual já exclui documentação. Nenhuma integração técnica da amostra foi rebaixada. A amostra inclui mudanças amplas; não extrapolar economia.

O caso isolado 8d42f4e (Diário + unitário correspondente) sugere R3 e inclui authenticated-flows. Já 5e4bdf5, integração ampla do #365, permanece integral. O plano não dispensa unitários. Alterar o teste isoladamente exige integral. O diff bruto exige arquivos regulares 100644: alterações de permissão, links, submódulos, exclusões, renomeações e base ambígua exigem integral. Mudanças na política documental não recebem R0.

### Amostra técnica e procedência — 21/12/2026

Em `git log --no-merges -24 a0d15f7 -- diary-screen.js metrics-screen.js pantry-screen.js choice-field.js searchable-choice-field.js`, avaliar cada pai e filho com fromGit, sem executar versões antigas. Resultado: 8d42f4e e a3c9c79 em R3; outros 22 em R5. A seleção por caminho não garante commits pequenos. A alta proporção de integrais limita a economia provável; não há prova de equivalência para reduzir os demais.

Busca pelos identificadores tab-diario, tab-despensa e tab-metricas nos specs: adicionados quatro vínculos no Diário, três na Despensa e um em Métricas. O novo teste detectou a omissão de app.smoke em Métricas antes da correção. Referências indiretas ou geradas dinamicamente exigem revisão adicional.

No #361 a árvore 4078072 coincide em 6918d99 e no merge 354981c, com primeiro pai 5a2afd4. O teste utiliza esses IDs reais, mas simula as demais provas. postMerge exige consulta por SHA de merge em adaptador independente; objeto JSON, erro de consulta, repositório, árvore ou merge incompatíveis exigem integral. Só há consumidor unitário. A função injetada não autentica por si: ainda é obrigatório estabelecer origem confiável fora da árvore do PR e obter evidências reais do provedor. Não altera Pages nem permite publicação.

## Operação (E–J)

- fullDue: milissegundos UTC desde a última integral verde aplicável, 30 dias ou 15 quando houver ao menos 10 merges técnicos nos 15 dias anteriores (limiar piloto). Incidente, release, risco crítico ou evidência ausente exigem integral. Não há agendamento ativo. Checar histórico confiável e não contar tentativas vermelhas.
- batch: apenas grupos prontos, membros seriais indivisíveis, primeiro afetados, depois mais falhas e maior duração. Até quatro grupos, no máximo um compartilhado por lote. Não substitui lock global. Testar inicialmente 1 e 2 workers independentes; 3 e 4 só após verificar colisões, consumo e duração. Nenhuma conta adicional provisionada.
- superseded: recomenda retirar apenas execução pública ainda na fila, em rascunho interno da mesma origem, PR, branch e workflow, coberta por execução posterior e sem lock ou limpeza pendente. Nunca cancela nada. Revalidar estados e identidade imediatamente antes de qualquer ação futura.
- cacheKey: npm já usa cache nos dois jobs Windows; Chromium é instalado em ambos. Avaliar downloads versus custo de restauração. Separar repositório, nível de confiança, OS, arquitetura, Node, npm, Playwright, revisão do browser e digests de locks e instalação. Não armazenar node_modules, .auth, perfis, tokens, relatórios ou artefatos executáveis de origem não confiável. Preservar npm ci e postinstall. Nunca promover cache de PR para publicação.
- node scripts/ci-efficiency.cjs atual.json anterior.json ... recebe envelopes locais com queuedAt, startedAt, endedAt em ms UTC, environment (digest de 64 hex do ambiente comparável) e report (JSON Playwright). Não versionar entradas. Duração de casos não é tempo de relógio nem faturamento. Sinal inicial: aumento de pelo menos 1 s e 50% sobre mediana de 5 ou mais amostras limpas distintas. Histórico comparável deve ser selecionado externamente, com versões de cenário equivalentes. Falhas, instabilidade e skips separados. savingsMs permanece nulo até haver comparação controlada; não atribuir tempo de fila à implementação.

## Validação e reversão

22 testes locais de ci-*.test.js, incluindo dados fictícios e navegador simulado. Não há prova de ganho real. Antes da promoção: integrar após estabilização, confrontar relatórios reais sanitizados, testar ausência de seleção indevida e preservar checks integrais, revisão do legado e isolamento. Para voltar à preparação original, não definir a variável. Nenhum módulo consultivo foi ligado ao GitHub Actions.
