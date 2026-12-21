# Padrão obrigatório de documentação do Trofia

Este documento define o gate documental permanente do projeto. Documentação não é acabamento posterior: é parte da entrega. Uma fatia, correção, rollout ou incidente só está concluído quando código, validação e registros documentais contam a mesma história.

## Registros obrigatórios

Toda frente deve manter simultaneamente:

1. `documentation/estado-atual/RESUMO-STATUS.md`: retrato breve do planejamento e estado atual.
2. `documentation/historico/<arquivo-da-frente>.md`: cronologia técnica detalhada e comprovável.
3. Documento específico afetado: contrato, rollout, política, inventário, roadmap, pendência, operação ou compliance relacionado à mudança.
4. Cópia em `documentation/estado-atual/` quando um original da raiz já possuir cópia controlada ali.

Snapshots são históricos imutáveis. Nunca atualizar um snapshot antigo para fazê-lo parecer atual.

## Ao aprovar um fatiamento

Antes do primeiro código:

- registrar imediatamente a sequência completa no `RESUMO-STATUS.md`;
- incluir também as fatias ainda não iniciadas;
- marcar cada estado como `não iniciado`, `em andamento` ou `concluído`;
- registrar `O que se planeja fazer` com o escopo realmente aprovado;
- nunca remover etapas futuras quando uma etapa anterior terminar.

## Formato no RESUMO-STATUS

```markdown
### [CÓDIGO] - Título

- **Status:** não iniciado / em andamento / concluído — **Chat:** Nome-da-frente.
- **Data de início:** data comprovada ou `não determinado` / `não iniciado`.
- **Data de conclusão:** data comprovada ou `não concluído` / `não iniciado`.
- **Propósito:** uma frase sobre o problema ou objetivo.
- **O que se planeja fazer:** uma frase com o escopo aprovado.
- **Recursos/arquivos principais envolvidos:** arquivos, módulos, serviços e tecnologias reais.
- **O que foi feito:** uma frase factual, somente quando houver progresso real.
- **Alinhamento:** percentual ou qualificação, somente quando concluído.
```

Se o alinhamento for menor que 100%, explicar o desvio real e classificar o impacto final como positivo, negativo ou neutro.

## Formato no histórico da frente

```markdown
### [CÓDIGO] - Título

- **Status:** não iniciado / em andamento / concluído.
- **Data de início:** data comprovada ou `não determinado` / `não iniciado`.
- **Data de conclusão:** data comprovada ou `não concluído` / `não iniciado`.
- **Tempo decorrido:** `pendente de merge` até o merge; depois, valor exato do primeiro commit ao merge.
- **Minutos de CI:** total real, com divisão leve/pesado; `0 min; não iniciado` quando aplicável.
- **Propósito:** razão técnica e impacto pretendido.
- **O que se planeja fazer:** escopo aprovado antes da implementação.
- **Recursos/arquivos principais envolvidos:** arquivos, módulos, serviços, plataformas e ferramentas reais.
- **O que foi feito:** implementação, validação, incidentes e achados, com profundidade técnica e evidência.
- **Alinhamento:** comparação entre planejado e entregue; abaixo de 100%, justificar e classificar o impacto.
- **PRs/commits relacionados:** números, hashes e runs relevantes.
```

Não duplicar uma sequência em versões agregada e detalhada. Quando houver sub-fatias aprovadas, cada uma recebe entrada própria. Um resumo da tarefa-mãe pode existir apenas se não repetir nem substituir o estado individual.

## Métricas e rastreamento

- `Tempo decorrido` só pode ser calculado depois do merge, usando o primeiro commit da fatia e o timestamp do merge. Antes disso, escrever literalmente `pendente de merge`.
- `Minutos de CI` usa duração real dos runs concluídos e informa a divisão leve/pesado. Não aproximar silenciosamente.
- Depois do merge, copiar os mesmos valores para a descrição do PR:

```text
---
Tempo decorrido: <valor exato>
Minutos de CI: <total e divisão leve/pesado>
-----------------------------------------------
```

- Toda mensagem de commit e descrição de PR termina com `Chat-Origin: <nome do chat>`.
- Toda entrada do `RESUMO-STATUS.md` identifica `Chat: <nome da frente>`.

### Evidência sem segunda execução integral no mesmo PR técnico

Na [CI incremental](estado-atual/CI_INCREMENTAL.md), identificar modo, SHA, escopo, skips e resultado por execução. Não somar aprovações parciais como prova integral. Contabilizar tentativas e distinguir tempo de fila, duração dos runs e tempo dos jobs; checks em paralelo não representam tempo corrido somado. Para código, exigir a execução integral vigente antes do merge e registrar separadamente a da main.

1. O PR técnico já deve conter o plano, escopo, estado e documentação conhecidos antes da validação. Execute os gates aplicáveis no SHA técnico final e confira também os checks exigidos pelo PR.
2. Quando todos estiverem verdes, acrescente ao **corpo do PR** os links/IDs, contagens, skips e resultado real do CI. Não crie no mesmo PR um commit exclusivamente documental para copiar essa evidência: como o diff do PR ainda contém código, o CI integral roda de novo. Se código, configuração, infraestrutura, base relevante ou contrato mudarem, revalide proporcionalmente e exija os checks aplicáveis no novo SHA.
3. Depois do merge, calcule o tempo exato desde o primeiro commit e o total real de CI do PR (leve/pesado). Registre esses valores, o resultado do CI da `main` quando aplicável e as evidências finais no resumo, histórico e documento específico por PR **exclusivamente documental**. Copie os mesmos valores para a descrição do PR técnico original, mantendo `Chat-Origin` na última linha.
4. Não declare a fatia concluída antes do merge documental e de seus checks aplicáveis. Se houver uma exigência de documentação versionada antes do merge técnico, inclua-a antes do gate final ou aceite repetir o CI; nunca contorne um check pendente/falho nem use esta regra para pular testes.

Este procedimento reduz apenas a duplicação causada pela ordem dos commits; não remove testes, não altera a matriz autenticada nem suprime o CI da `main`.

## Gate antes de declarar conclusão

Confirmar todos os itens:

- [ ] sequência completa e status atualizados no `RESUMO-STATUS.md`;
- [ ] entrada detalhada atualizada no histórico da frente;
- [ ] contrato/rollout/política/inventário/roadmap/pendência/guia operacional afetado atualizado;
- [ ] cópias controladas sincronizadas, quando existirem;
- [ ] planejamento, entrega e alinhamento presentes;
- [ ] datas, PRs, commits, runs e métricas baseados em evidência;
- [ ] `Tempo decorrido` pendente antes do merge e preenchido depois dele;
- [ ] descrição do PR atualizada pós-merge com as mesmas métricas;
- [ ] `Chat-Origin` presente no commit e no PR;
- [ ] nenhuma credencial, token, UID, dado pessoal, prompt, foto ou resposta sensível registrada.
- [ ] para contratos alterados, consumidores de teste/helper/fixture/mock/script identificados, atualizados e validados conforme o gate de compatibilidade abaixo.

Se qualquer item aplicável estiver ausente, a fatia permanece aberta documentalmente, mesmo com testes verdes e código mesclado.

## Gate de compatibilidade dos consumidores

Uma alteração de design, navegação, função, background ou contrato de DOM, seletor, API, evento ou dados afeta também quem usa esse contrato. Antes do commit final, do fechamento documental e do merge, a frente responsável deve:

1. **Inventariar:** procurar referências ao contrato antigo e ao novo nos testes unitários, smoke/Playwright, helpers, fixtures, mocks, scripts de validação e documentação operacional. Registrar no PR o método de busca e os consumidores relevantes encontrados; declarar explicitamente quando nenhum for encontrado.
2. **Migrar:** atualizar os consumidores afetados para a interface/comportamento atual. Remover seletores e expectativas obsoletos sem reduzir a cobertura ou transformar uma regressão real em teste verde artificial. Não aumentar timeout ou retry como substituto da correção.
3. **Comprovar:** validar os recortes antigos afetados e os novos. Guardar contagens, skips justificados, links de CI e evidências sanitizadas. Teste novo verde não substitui teste antigo quebrado.
4. **Fechar:** descrever no histórico da fatia e no PR quais consumidores mudaram, quais não precisaram mudar e por quê. Corrigir regressões próprias e repetir as verificações aplicáveis ao SHA final. Não marcar como validado um fluxo bloqueado.

### Como dimensionar a validação

- **Proporcionalidade:** registrar o alcance e o risco, sem impor relatório separado. Para texto editorial sem contrato alterado, bastam revisão do diff, referências afetadas e preflight documental. Para mudança localizada, buscar os pontos de uso e testar o fluxo afetado. Para autenticação, persistência, contratos compartilhados ou impacto incerto, ampliar a busca aos caminhos indiretos e testar integração e regressão.
- **Falhas preexistentes:** comparar a mesma assinatura na base sem a mudança, por execução equivalente ou evidência anterior reproduzível. Registrar SHA, ambiente, execução, responsável, encaminhamento e próxima ação. Sem prova, manter a causa em investigação. Com prova, acompanhar o incidente separadamente e avançar no trabalho independente. Se a mudança agravar o problema, tratar a regressão própria. Nenhum desses casos permite ignorar check obrigatório, alterar código alheio sem coordenação ou declarar o fluxo afetado concluído.
- **Compatibilidade multiplataforma:** indicar impacto em Web e Android, incluindo diferenças do navegador, WebView e integrações nativas quando relevantes. Registrar por plataforma o recorte executado, resultado e eventuais provas pendentes ou motivo de não aplicação. Emulação não substitui prova física exigida. Incluir iOS apenas quando houver implementação afetada.
- **CI incremental:** durante o desenvolvimento, executar testes direcionados e respeitar a seleção automática do workflow em vigor, inclusive se exigir execução completa. Não repetir manualmente toda a suíte a cada edição. Antes do merge técnico, exigir validação integral verde no SHA vigente e na base integrada. Não combinar resultados parciais, pulados ou de outros SHAs como aprovação. Para documentação pura, confirmar que os caminhos não disparam CI autenticada e que não há interferência; a mera ocupação da conta compartilhada não bloqueia o preflight independente. Estas regras não ativam o #367 nem mudam permissões de merge.

Esta regra é transversal às frentes Principal, UI/UX, Bugs e futuras. Ela não autoriza editar o código de outra frente sem coordenação; o responsável pela alteração do contrato deve coordenar o consumidor afetado e manter a fatia aberta até a validação integrada.

## Monitoramento de validações demoradas

Testes, gates, builds, deploys, CI e etapas automáticas de validação física devem usar monitoramento passivo:

1. iniciar a operação e registrar o identificador necessário para consultá-la;
2. estimar a primeira verificação pela duração média real daquele processo; sem histórico confiável, usar uma janela conservadora;
3. criar automação/heartbeat silenciosa, sem polling frequente nem sleep longo;
4. se ainda estiver saudável e em execução, estimar o restante e reagendar;
5. notificar somente em conclusão, falha, mudança material ou intervenção necessária;
6. preservar logs/artefatos e parar ações dependentes diante de falha;
7. excluir a automação depois que o resultado terminal for processado.

Monitoramento ativo exige motivo técnico concreto — operação interativa, risco de perder evidência ou pedido explícito — documentado antes da espera. A automação não substitui as métricas reais de CI nem autoriza declarar uma fatia concluída antes dos gates aplicáveis.

## Limites entre frentes

- Cada chat mantém seu próprio arquivo em `documentation/historico/`.
- O `RESUMO-STATUS.md` é compartilhado; preservar as entradas das outras frentes.
- Não reconstruir título, data, escopo ou estado de outra frente por semelhança. Usar evidência versionada ou pedir confirmação ao chat responsável.
- Atualização documental não autoriza alterar código, configuração, infraestrutura ou estado de produção fora do escopo aprovado.
