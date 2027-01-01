# CI-OPT — políticas em avaliação, 21/12/2026

### CI-OPT-FAST2 — integrado em 01/01/2027 (#430)

No #430, 53193092038 passou em 1 h 31 min 53 s, sem repetição interna em nenhum dos ambientes. A aprovação de RV-36 não demonstra recuperação B5, causa do erro no #429 ou redução líquida de tempo.

C8 observado em 10c77383: CI 53205090348 em integration (179 s) sem repetir a matriz da revisão. O campo priorBrowserMs=5299000 refere-se às etapas de navegador da fonte, não a economia medida. O advisory 53205427156 terminou verde sem durações de legado ou Vite na main; main-legacy-job-check impediu a comparação e a publicação de coorte, como esperado sem segunda matriz. Não confundir o resultado consultivo com o gate da revisão ou com E8.

C8: a ampliação para ready exige os dois inventários completos na mesma integral, legado 211 + 10 pulos previstos e Vite 221, digest integral, origem dos jobs, checkout, base, árvore, ambiente, entradas, cadência, gate e validade de 24 h. Recibo de ready não substitui a fonte no merge. Sem prova a matriz permanece completa.

B5: no #429, run 53172948244, tentativa 1, RV-36 desktop não comprovou as duas entradas após recarregar. Os outros 220 passaram no Vite. A recusa no-transient-proof não determina a causa. Tentativa 2 do job Vite/CSP verde em 45 min 49 s, não repetição de um único teste. O #430 agrupa leituras de Diário e chaves da mesma sessão, sem paralelizar as restaurações; a espera de hidratação já usada pela Despensa vale para o modelo da mesma página antes do reload. Preserva a releitura de ambas as escritas e distingue a asserção anterior da posterior ao reload. Nenhum novo retry de asserção.

E8: rotina 53130604751 de 01/01/2027 verde, action=recent, phase=verify-jobs, exception=false. Não exercita o caminho por prazo vencido. E5: sem uso da conta secundária ou prova de isolamento simultâneo.

### CI-OPT-FAST — integrado em 01/01/2027 (#425)

Reuso observado no merge 0891e5a: a main 53160348196 validou em 183 s a integração baseada na integral 53149098320. Os dois workers públicos não autorizam duas sessões autenticadas simultâneas.

- 01/01/2027 — Proteção integrada após 53044533500. Antes da primeira escrita explícita da fixture, abrir o escritor em outro contexto com a sessão de preparação, checar as identidades e comparar as cópias nos dois contextos. Sem correspondência, abortar. Na saída, tentar fechar a página do cenário e restaurar pelo escritor já aberto, ainda que o fechamento falhe. Verificar de forma independente em novo contexto antes da anotação de recuperação do backup. Erros de identidade ou verificação impedem reuso. Não há recuperação garantida se o processo morrer, se a sessão expirar ou se a escrita remota falhar. Prova da conta anterior permanece indisponível.

- 31/12 — Validação da regra de identidade: 31/31 sintéticos de isolamento e limpeza, incluindo dica ausente, compatível, conflitante ou duplicada e ausência do registro de sessão. O recorte autenticado Vite passou 13/13 em série; não constitui prova de isolamento simultâneo de contas.

31/12 — Identidade no executor e no isolamento de refeições: o SDK modular mantém fb_email para verificação. No Vite esse campo é opcional, único se presente e precisa coincidir com a conta configurada sem distinção de caixa; nunca identifica a sessão por si só. Exigir registro de autenticação Firebase válido. Recusar origem adicional, UID ou refresh REST no Vite, dica divergente ou duplicada e conta trocada. O legado exige a tupla completa. A secundária continua inativa.

- 31/12 — simulação do #424 com o seletor candidato: integração curta admitida, sem alterar a execução iniciada na main. O #329 tem prioridade de validação; sua elegibilidade por `verifiedApp` não antecipa a decisão de reuso nem substitui a prova física.

- **31/12 — extensão pós-merge local.** `ci-full-reuse.cjs` limita o novo escopo a caminhos conhecidos de FAST ou interface com add-screen e app-header-navigation; exige arquivos regulares adicionados/modificados, blobs preservados dos seis controles de workflow e evidência, transições exatas de observação/revisão se alteradas, gate integral e inventário completo (211 + 10 no legado, 221 Vite). Não autoriza legado mínimo nessa extensão nem substitui a revisão técnica. `ci-attempt-chain.cjs` verifica tentativas do mesmo run; não flexibiliza restauração nem autoriza nova tentativa.

E8 — 31/12/2026 11:08:47 UTC: primeira consulta programada observada após #415, run 52953709263 concluído com sucesso, CI_OPT_PERIODIC action=recent, phase=verify-jobs, exception=false. Pages 52953756326 e advisory 52953756296 ignorados como esperado. Sem disparo manual, sem ensaio real de vencimento.

31/12 — E5 offline: recusar exportação com origem adicional e estado Vite com chaves REST fb_uid, fb_email ou fb_refresh; testes sintéticos sem credenciais. A referência independente anterior ao incidente e o emissor continuam obrigatórios. Não foi habilitada conta secundária. B5: o leitor inicial de D2 fica disponível para gravar a restauração sem depender de outro bootstrap. Nova sessão obrigatória para confirmar; o erro diary-restoration-unconfirmed jamais autoriza repetição. Proteção em memória não é backup durável.

C8: presentationScope aceita como dual o lote visual pareado com caminhos conhecidos e modo 100644 M. O consumidor ci-legacy-minimum exige minimum, portanto não compacta esse lote. Reuso continua condicionado a inventários, entradas, ambiente, jobs, base, árvore e cadência. Sem alteração em permissões ou ativação da conta secundária.

Candidato local: dois workers públicos no total. Quatro descartados após falhas no primeiro quadro móvel em ambos os ambientes. Para CSS e título, consultar CI_INCREMENTAL. Para o Diário e seus ramos distintos de transporte, consultar CI_OPT_LEGADO. Não confundir testes públicos simultâneos com E5 autenticado; a conta secundária permanece inativa.

Com dois workers o conjunto CSS também detectou a primeira pintura antecipada no clássico (57/58; Vite 58/58). Não atribuir a falha exclusivamente à concorrência. Com a correção de estabilização do #421 em 014dd43 e FAST, o conjunto público passou 116/116 sem pulos ou repetições instáveis. Evidência local, sem promoção da conta secundária ou conclusão da CI remota.

### CI-OPT-1230 — integrado em 30/12/2026

30/12/2026 — #422 integrado em 3e55858. Main 52810104030 verde em 93 min 24 s (legado 211 aprovados e 10 pulos, Vite 221/221, CSP, sem repetições internas), preflight 52810104077, Pages 52826300600 e advisory 52826300636 verdes. Reuso recusado por escopo de infraestrutura. PR/main sem divergências detectadas: 198 coincidências e 22 sem prova no clássico, 220 coincidências no Vite. Entre ambientes: 188 diretas, 12 adicionais no controle de espera, 10 divergentes e 10 sem prova. Não autoriza retirar todo o legado nem ativar a secundária.

E5: limpeza e executor compartilham leitura sem mutação do IndexedDB bruto ou valueEncoded. Projeção só de chave, UID e e-mail no banco e store Firebase; chaves ambíguas, identidades conflitantes ou formatos simultâneos impedem prosseguir. Os filhos focados não recebem variáveis TROFIA_E5_ nem credenciais da outra conta. Provas sintéticas não permitem usar a secundária: faltam referência independente anterior a 52347965376 e emissor confiável. Mantida a fila autenticada única. C8 e D4/D5 detalhados em CI_INCREMENTAL e CI_OPT_LEGADO. Nenhuma promoção por simulação.

### [CI-OPT-PARALELO] - Verificações em paralelo fora da conta

- **30/12/2026 — #415:** integrado em 1486913, árvore b557411 idêntica ao candidato e58f183. Preflight 52724899319 e integral 52724899359 verdes: legado 211 aprovados e 10 pulos, Vite 221/221 e CSP; sem repetição interna. Functions e unitários/Worker simultâneos por 82 s, sem prova de economia líquida. Métricas do pacote único desde d38cf78 (quatro execuções pesadas e três leves, não somar entre subfatias). O PR de infraestrutura não exerceu a matriz mínima nem a segunda conta.
- **Pós-merge:** main 52741085420 (211 + 10 pulos no clássico, 221/221 no Vite e CSP, sem repetições internas), preflight 52741085542 e Pages 52756327305 aprovados. Fora das métricas do PR. A análise 52756327310 confirmou a mesma coorte entre PR e main: 188 coincidências diretas, 12 adicionais no controle de espera, 10 divergências e 10 sem prova entre ambientes. Nenhum caso mudou de grupo. Não autoriza retirar todo o legado nem comprova reuso, recuperação B5 ou paralelismo entre contas.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** 31 h 17 min 10 s
- **Minutos de CI:** 320 min 12 s (leve: 1 min 21 s; pesado: 318 min 51 s)
- **Propósito:** liberar o recurso autenticado durante testes independentes.
- **O que se planeja fazer:** separação e contratos preparados localmente; validar no GitHub e comparar tempo de fila, duração e minutos de execução antes de concluir. E5 autenticada em frente QA distinta, sem ativação neste pacote.
- **Recursos/arquivos principais envolvidos:** CI, Playwright, comparador de integração, calendário, governança e documentação.
- **O que foi feito:** checks (preflight, unitários e Worker) e emulators (Functions) dependem apenas do plano no modo integral. Executores distintos sem segredos de conta nem fila autenticada; ambos obrigatórios antes do legado e Vite/CSP. O nome histórico do job legado foi preservado para compatibilidade. Busca por nomes, outcomes, needs e gates em scripts, workflows e testes identificou e atualizou resumo, evidência de merge, reuso pós-merge, cadência, CI incremental e testes de contrato. Orçamento de navegador continua baseado nas etapas Playwright. Duas expectativas antigas corrigidas para exigir os novos pré-requisitos. 1.961 unitários aprovados, zero pulos; preflight sem avisos. Não mede economia remota nem habilita duas contas. Sem alteração em Web, Android, iOS ou serviços.

### [CI-OPT-LEGADO-MIN] - Vite integral e legado por risco

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** 31 h 17 min 10 s
- **Minutos de CI:** 320 min 12 s (leve: 1 min 21 s; pesado: 318 min 51 s)
- **Propósito:** evitar duplicação sem perder os contratos do carregador clássico.
- **O que se planeja fazer:** seleção, cadência, evidência de integração e regressões preparadas localmente; sincronizar após #415 e janela UIUX, validar no GitHub e medir antes de fechar D4/D5.
- **Recursos/arquivos principais envolvidos:** CI, Playwright, comparador de integração, calendário, governança e documentação.
- **O que foi feito:** candidato local sobre d38cf78 (#415), sem alterar o PR. Descoberta real de 15 entradas clássicas e 221 Vite, verificador exercitado com resultados simulados, 1.960 unitários verdes, preflight sem avisos. Sem ensaio autenticado deste pacote ou economia medida.
- **Revisão de 29/12/2026 após contraprova QA:** o primeiro mínimo de 15 não cobria a saída. Agora são 17 entradas (inclui logout desktop e mobile) e 221 Vite. Descoberta dos dois inventários completos e do recorte antes da reserva, sem credenciais. A validação de B5 exige causa permitida e consumo do comprovante no mesmo job, até quatro recuperações; nenhuma recuperação conta como resultado limpo para reuso. Conferidos consumidores em ci-integrated-review, ci-main-integration, ci-smoke-observation, cadência, workflow e controles de sessão. 33 testes focados verdes após ajustar o prefixo do título no teste; Chromium sintético confirmou 219 sem repetição e duas recuperações, recusando 403, limpeza e asserção, e mantendo reincidência vermelha. Sem prova de ganho remoto.
- **Contrato candidato:** título R1, Métricas e Despensa delimitadas ou CSS no contrato revisado, primeira tentativa e ambos os diffs elegíveis. Diário, I4-B e TemporalField mantêm validação dupla por diferenças de transporte de IA (legacyDish versus HTTP). Ambos os jobs continuam obrigatórios; o mínimo não substitui Vite integral e CSP. Regenerar IDs e amostras de asserção na mesma árvore após alterações de linhas. Recortes de draft não aprovam merge.

### [CI-OPT-COORTE] - Conferência das asserções por cenário

29/12/2026 — Candidato local 593e5af reuniu o diagnóstico de logout e as proteções do QA. Inventários conferidos, 208/208 testes de CI/workflows e preflight sem avisos. Complemento offline em ci-session-logout.cjs: Chromium com login inicial, formulário oculto, login durante interrupção simulada e preservação do erro original sem login (4/4). Controles de sessão e mínimo clássico: 9/9, incluindo duração do backup, rejeição de projeto indevido e falta de restauração. O workflow seleciona a prova junto com a matriz de sessão. Sem autenticação real, sem alegar causa da falha de restauração e sem alteração do aplicativo.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** distinguir divergências estáveis entre ambientes de mudanças de cenário entre PR e main, sem dispensar gates.
- **O que se planeja fazer:** comparação por identidade e validação sintética/histórica concluídas localmente; conferência no advisory remoto não iniciada.
- **Recursos/arquivos principais envolvidos:** ci-assertion-parity, ci-integrated-review e testes unitários.
- **O que foi feito:** o advisory 52442295147 classificou 188/10/22; o controle separado chegou a 200/10/10. Contagens iguais não demonstram que os mesmos casos mudaram.

29/12/2026 — Complemento em andamento: identificar divergências D4/D5 e registrar a decisão B5 por cenário sem revelar dados, mantendo as condições de permissão. Conferir com controles locais; validação remota ainda não iniciada.

29/12/2026 — #415 em 6174138 sobre 30d706e: CI 52461629059 verde (legado 211 + 10 pulos, Vite 221 e CSP). Na revisão 52475530000, legado 210 + 10 pulos + 1 falha, Vite não executado. O artefato 18128710007 mostra o formulário público antes da ação de sair, na busca de Configurações (app.smoke.spec.js:317). Apenas ci-authenticated-scope na tentativa inicial, sem prova de falha transitória; repetição bloqueada. Não comprova defeito no logout, nem a origem da perda ou ausência da sessão. Diagnóstico local restrito à entrada do logout: distinguir login público antes/durante a abertura de Configurações, sem relogar, ler valores, ampliar retry ou alterar limites. Três simulações Chromium isoladas passaram (login inicial, formulário oculto com menu válido, login durante espera). Pendente recorte autenticado coordenado e gate remoto.

29/12/2026 — Cruzamento local dos 220 IDs de asserção da main 52429556964 com descoberta sem login (sem delta em tests/smoke desde 2871493): ChoiceField:35 (2), ProfileChoiceField:127 (4) e TemporalFieldDate:121 (4). São ramos explícitos de carregador e perfil, não os dez pulos do inventário ci-auth-parity. B5: códigos de decisão por ID opaco, sem texto da falha, sem mudar os critérios de retry ou o limite de quatro. Conferidos auth-retry, ci-session-resume, ci-retry-controls e ci-session-controls; preservado o marcador de permissão. Primeira validação sem dependências não encontrou playwright-core; com NODE_PATH local de mesmo lockfile, 184/184 unitários ci-* verdes. E8: o único agendamento visível continua 52287715894; jobs pulados salvo plan, sem causa comprovada para review.

29/12/2026 — Etapa em andamento: reduzir duplicação de Jornada e ChoiceField de Métricas apenas em draft com ambas as fontes revisadas, manter Vite completo e restaurar legado em qualquer divergência. Conferir seletores, descoberta e validação integral antes de promover.

29/12/2026 — Nos logs #413 e main, oito casos de Jornada e ChoiceField de Métricas têm posições de asserção coincidentes em ambos os ambientes. Revisão das chamadas de tema, idioma, navegação e seletores sem ramificação de runtime nessas specs. Busca por legacySubset e mixed: ci-incremental, ci-focused, ci-auth-lanes e testes. Recorte local de metrics-screen.js em draft, descoberta com preparação: legado 61 → 53; Vite 65 preservados. Sem economia em tempo medida. Somente fontes com digest revisado (CRLF normalizado); mudanças exigem reavaliação. Desktop Diário preservado por contexto e escritas próprias. B5: Chromium sintético com 219 casos limpos sem repetição e dois recuperados; bloqueios por 403, limpeza e asserção sem permissão, reincidência permanece vermelha. Códigos conferidos nos cinco controles. Corrigido ambiente local de descoberta com CLI da própria instalação e dependência Worker instalada offline após ERR_MODULE_NOT_FOUND. 1.957/1.957 unitários, preflight sem avisos. Falta CI remota; sem alterar gate integral.

29/12/2026 — Busca de integrationAssertions, assertionCohort e pollControl em scripts, testes e workflows: saída consultiva e testes, sem consumidor de publicação. 13/13 unitários focados em base 9b6b293. Reanálise local dos logs de #413 (52417621442) e main (52429556964): mesmos 188 casos com posições coincidentes, 10 divergentes, 12 coincidentes apenas no controle de tentativas internas e 10 sem prova. Zero mudanças de classe entre PR e main. Nos dois runs, os marcadores de lacuna identificam 12 poll-attempt com controle e 10 skipped sem controle. A classificação não prova igualdade de valores nem justifica remover a suíte. Sem alteração em runtime, gates ou permissões.

### [CI-OPT-SESSAO] - Sessão do Diário e integração do CSS da Despensa

29/12/2026 — Integrado em 2871493 às 02:00:04 UTC, árvore 5bda124 idêntica ao candidato. #413 em 9a02b22 sobre 13e36e9. Preflight 52417621454 aprovado em 31 s e CI 52417621442 verde na primeira tentativa em 87 min 04 s. Legado 211 aprovados e 10 pulos (36,4 min), Vite 221/221 (45,4 min), CSP e integral verdes. Sem repetição de cenário nos dois ambientes. Não comprova recuperação real B5, reuso C8 nem paralelismo E5. Preflight da main 52429556912 aprovado em 28 s.

29/12/2026 — Main 2871493: CI 52429556964 verde em 1 h 36 min 31 s, legado 211 aprovados (36,9 min), Vite 221/221 (54,7 min), CSP aprovado, sem repetições. Integração curta recusada por escopo (scope). Pages 52442295283 e advisory 52442295147 verdes. Comparação PR/main matched, sem reuso: Vite 220 coincidentes, legado 198 coincidentes e 22 sem prova. Entre ambientes: 188 coincidentes, 10 divergentes, 22 sem prova; retirada do legado não autorizada pelo diagnóstico. Encerrado somente o pacote #413; B5, C8, D4, D5, E5 e E8 permanecem abertos.

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** 29/12/2026.
- **Propósito:** evitar repetições sem aprovar falhas de login ou limpeza.
- **O que se planeja fazer:** validar B5, diagnóstico E5 e elegibilidade C8 em conjunto e conferir os gates remotos.
- **Recursos/arquivos principais envolvidos:** auth-retry, i4-create-menu, test-helpers, ci-session-resume, ci-main-integration e unitários.
- **O que foi feito:** 29/12/2026 — Base 13e36e9, candidato faed8d4. Sessão inicial verificada antes de mudar idioma no I4, índices aninhados sem dados da fixture e extensão restrita de integração CSS. Preflight sem avisos, 193/193 unitários CI e filtro, build Vite 852 módulos e 16 arquivos, recorte autenticado Vite via coordenador 5/5 em 1,8 min: preparação e dois casos desktop e mobile (temas e PT/EN/ES). Sem prova de recuperação de falha real, paralelismo integral ou economia pós-merge.

28/12/2026 — CI-OPT-E5, diagnóstico local após 52347965376. Retificação: o sufixo :2 representa a segunda ação externa (restauração de prepareMeal), não duas falhas. Não identifica se houve erro em armazenamento, diário, recarga, sessão ou comparação. A ação 1 de mealTemplates não lançou erro; a conferência posterior não foi alcançada. Em métricas, JourneyCharts omite períodos sem entradas ou fora da vista ativa; range inválido volta a 6M. Hipótese de pré-condição, não prova sobre a conta. Backup: a falta do aviso não permite inferir se a escrita ocorreu. Sem reuso da conta secundária. Piloto local preserva índices aninhados sem copiar mensagens; busca por authenticated-fixture-restore-failed em scripts, testes e workflows: consumidores README e unitário, sem parser de CI identificado. 10/10 unitários de smoke-console-filter, sem execução autenticada. Pendente validação integrada em lote; sem promoção.

28/12/2026 — B5/I4, piloto isolado fora do #410. O artefato 18081179731 mostra login no lugar do botão do Diário após setAppLanguage, não a causa. No SHA 55c03c4, Vite desktop original 2/2 com preparação (59,8 s; cenário 16,7 s). O piloto verifica sessão e storage antes da primeira gravação. Login visível, perda após reload, asserções e falhas de limpeza continuam bloqueantes. Apenas timeout isolado da sessão inicial admite repetição sob o contrato já existente. Consumidores localizados buscando initialSession, sessionFailure e o inventário de ci-session-resume. 7/7 unitários de retry e descoberta Vite de 4 casos mais preparação; validação autenticada posterior registrada acima.

29/12/2026 (Madrid) — C8 local, base 13e36e9. O #412 modificou one-ui.css, tests/unit/pantry-screen.test.js (leitor direto do CSS) e três Markdown. Simulação dessa lista com comprovante integral sintético: verified em ready e integration no merge. Arquivos adicionais não previstos, mudança de tipo, inclusão, exclusão, divergência dos testes, cadência vencida ou head diferente mantêm integral. Busca por styleOnly, one-ui.css e candidate em scripts e unitários; 193/193 verdes. Só M regular, sem ampliar a seleção parcial do draft. Não afeta o #412 em execução nem comprova economia em produção.

28/12/2026 — B5 após #411: a contraprova e o reporter usam a mesma lista fechada de specs em sessionFailure. Testes cobrem Diário, Métricas e fluxos autenticados; caminhos relativos externos, setup e specs fora do escopo são rejeitados. 193/193 unitários CI e filtro de console, preflight sem avisos na base 13e36e9. Sem equivalência entre runs ou autorização de retry de asserção.

28/12/2026 — Merge técnico 9098ee6 às 21:10:18 UTC, árvore 95945b1 idêntica ao candidato. #410, SHA 55c03c4 sobre 9f65bbc. Preflight 52358889371 verde em 26 s. CI 52358889420 tentativa 1 (92 min 05 s): legado 211 aprovados e 10 pulos revisados, Vite 220/221. I4 desktop, artefato 18081179731: tela de login após troca de idioma, sem prova de causa. Repetição seletiva recusada por asserção funcional. Recorte Vite desktop local pelo coordenador 2/2 em 59,8 s com preparação. Tentativa 2 (52 min 53 s) apenas job Vite/CSP 162006131839 e dependentes: 221/221 sem retries, CSP e integral aprovados. Não comprova recuperação automática B5. Retificação do ensaio E5 52347965376: :2 indica a segunda ação externa de restauração, não duas falhas.

Main 52386281154 verde na primeira tentativa em 85 min 33 s: 211 aprovados e 10 pulos no legado (34,9 min), Vite 221/221 (46,7 min), CSP e integral verdes, sem repetições. Preflight 52386281258 verde em 27 s. Pages 52400423144 aprovado. Infraestrutura fora do escopo de reuso (scope). Advisory 52400423108 verde com fallback pr-history: a segunda tentativa do PR impede comprovar paridade pelo comparador atual. Sem economia atribuída; 47/53, B5, C8, D4, D5, E5 e E8 em andamento.

28/12/2026 — CI-OPT-COBERTURA, iniciado sobre 9aabfff e integrado em 9098ee6. D4/D5: a descoberta Playwright sem execução encontrou 221 IDs comuns e zero diferenças de metadados. Draft limitado a diary-screen.js (raiz), seu unitário e registros permitidos: conferir diff acumulado, modo de arquivo e união exata dos 11 consumidores. Não elevar o teto geral de oito. 115 entradas Vite e 95 legadas com setup, contra 221 + 221; manter no legado app.smoke, authenticated-flows, choice-field, desktop-diary, i4b-add-sheet e temporal-field. Despensa 87 + 73 (antes 87 + 81); Métricas 65 + 61. Os recortes visuais do menu I4, shell I8 e unidades da Despensa diferem dos fluxos com persistência e não ativam legacyDish. Vite mantém todos os consumidores. A revisão integral mantém ambos os ambientes; descoberta não é prova de tempo ou equivalência.

28/12/2026 — C8 após #409 (9f65bbc). Advisory 52345709961 informou pr-legacy-log-read / unknown no #408, sem causa de transporte confirmada. Adicionada leitura alternativa do arquivo de logs do GitHub somente quando falha o transporte direto (timeout, 5xx ou desconhecido). Fixar repositório, run, tentativa, ID/nome do job e etapa; preservar controle de intervalo, unicidade e demais gates. Nunca substituir evidência recebida inválida ou recusa HTTP identificada. Busca por source, observation, logFailure, fromInterval e candidate em scripts e testes. Simulação local com leitura direta indisponível e arquivos reais do GitHub para 52313267359 e 52329404208: quatro jobs recuperados, matched, zero divergências PR/main, sem autorizar reuso ou publicação. Legado/Vite: 188 iguais, 10 diferentes e 22 sem prova. A próxima execução remota ainda precisa confirmar o transporte. 1.952 unitários aprovados, incluindo 181 focados. Preflight da main pós-#409 52346296976 verde em 28 s.

E5, 28/12/2026 — Piloto 52345764729 em 9aabfff verde (6 min 11 s de workflow). Quatro casos comuns por ambiente e variante, preparações e identidades distintas verificadas. Serial 183.442 ms (20.290 ms de preparação); paralelo 116.543 ms (15.587 ms). Diferença de 66.899 ms com preparação e 62.196 ms sem preparação (163.152 contra 100.956 ms). O tutorial inicial foi dispensado no legado serial. Uma amostra de Métricas não comprova ganho integral nem autoriza promoção. Ensaio integral 52347965376 em 9f65bbc solicitado separadamente. No lote local, ci-auth-lanes e ci-auth-benchmark exigem os mesmos IDs entre variantes e medem interseção dos intervalos dos casos aprovados, excluindo setup, intervalos ociosos e pulos. Nenhum ID no resumo. Consumidores conferidos por busca de CI_OPT_AB, CI_OPT_FULL_PAIR, CI_OPT_LANES e setupMs. 1.954 unitários verdes (183 focados), preflight sem avisos. Não atribuir o novo controle ao ensaio já iniciado.

E5 — 28/12/2026, ensaio 52347965376 (9f65bbc). Recorte de Métricas serial 181.627 ms, paralelo 111.756 ms. Par integral reprovado: Vite 220 casos aprovados além da preparação; legado secundário 205 aprovados, 10 pulos e 5 falhas. Desktop e mobile: app.smoke:226 não encontrou o período ativo e authenticated-flows:348 não confirmou a importação. Desktop RV-36: falha na restauração da segunda ação da fixture. CSP não executado nesse ensaio. Não repetir a escrita na conta secundária antes de conferir a restauração e as pré-condições de dados, sem atribuir causa à concorrência. Manter a CI integral serial na conta primária; nenhum ganho integral reconhecido.

No Chromium isolado, expect.poll intercalou Evaluate e matcher com duas tentativas intermediárias. O diagnóstico adicional pollControl só agrupa leituras idênticas sem erro, na mesma ordem e posição, e matcher final bem-sucedido. A assinatura estrita permanece sem prova. Não autoriza retirar testes nem reusar resultado. Reproduzir com node node_modules/@playwright/test/cli.js test --config tests/fixtures/ci-poll/playwright.config.cjs.

C8: integração curta também elegível para Diário isolado e modificação de one-ui.css existente (somente com registros Markdown modificados nos diretórios previstos). Usar toda a prova de CI anterior, sem pular revisão. Simulação com respostas do GitHub do #408, insumos do job e caminhos hipotéticos: Diário, CSS e Métricas selecionaram integração; cadência vencida e workflow exigiram integral. O diff real do #408 exige integral. Não houve reuso real nesta prova.

B5: CI_OPT_RETRY_COUNTS separa casos limpos, repetidos, recuperados e não resolvidos, sem títulos. Controle Chromium: 219 limpos + 2 recuperados, bloqueios 403, limpeza, asserção e segunda falha preservados. E5: CI_OPT_DELTA mede diferença serial menos paralela com e sem setup, sem ativar contas. E8: distinguir histórico sem referência, execução anterior não verde e exceção. Sem prova de cron, promoção de paralelismo ou de recuperação real. Reversão: restaurar seletores, comparadores e observadores do lote em conjunto.


28/12/2026 — #406 integrado em 1b174ef às 12:35:22 UTC. SHA 5dd5d43 sobre 4495c87: preflight 52281414193 verde em 29 s e CI 52281414168 verde na primeira tentativa em 1 h 25 min 50 s. Checkout 34fb068, árvore be5f178. Legado 211 aprovados e 10 pulos (36,1 min), Vite 221/221 (45,7 min), CSP e integral verdes. Sem prova de ganho por reuso ou recuperação autenticada. Árvore da main idêntica à testada. Main 52296159127 verde na primeira tentativa em 1 h 25 min 30 s: legado 211 aprovados e 10 pulos (35,6 min), Vite 221/221 (45,2 min), CSP e integral verdes. Preflight 52296159147 verde em 22 s e advisory 52310418556 verde. Sem dispensa de integral para alteração da própria CI. Pages 52310418616 verde. E8: o agendamento 52287715894 em 4495c87 disparou, mas o plano emitiu Review full CI history e não iniciou a integral; não comprova a decisão de cadência.

- 28/12/2026 — Complemento B5/E5 após #405 (4495c87, preflight main 52281030857 verde). Sessão Vite via SDK e legado via campos REST na origem própria, rejeitando identidade duplicada ou divergente antes da concorrência. Repetição limitada à primeira espera de sessão em RV-36 e dois fluxos de medições, antes das mutações. Prazo global esgotado ou timeout sem causa confirmada: repetir para diagnóstico, não aprovar automaticamente. Timeout específico do waitForFunction só recuperável com evidência exclusiva 502/503/504 do Firestore no bootstrap, sem erro crítico. Preservados limite de quatro, autorização única, restauração e bloqueio de falhas funcionais. Provas sintéticas não substituem recuperação remota ou comparação A/B. Reversão: remover chamadas initialSession e manter piloto desligado.

CI-OPT-UNICA (28/12): no run 52252729457, o segundo erro ENOENT apareceu ao tentar consumir permissão ausente. O candidato informa ci-retry-not-authorized sem expor o caminho. A recusa continua fatal; examinar o primeiro erro. Não classificar timeout genérico de sessão como transitório.

CI-OPT-UNICA: após preparar cada sessão selecionar explicitamente desktop-chromium e mobile-chromium com --no-deps. Descoberta em 28/12: 220 casos por ambiente em vez de 221 com setup duplicado. A conferência recompõe os 221 com a preparação original.

28/12/2026 — CI-OPT-UNICA, proposta local posterior ao #404: o único parâmetro manual full_pair é booleano, desligado por padrão. Se solicitado, só depois do A/B aprovado, testar as duas suítes completas no mesmo runner isolado, sob o mesmo bloqueio externo, com preparação serial e sessões distintas, comparando inventários independentes, exceções e CSP. Sem promoção a gate por simulação. CI_OPT_FULL_PAIR registra tempo sem o CSP posterior; comparar também o tempo do job. O ensaio não substitui os dois jobs da CI.

PR #404: 9be7808 sobre 4b20527. Preflight 52238777574 e CI integral 52238777680 verdes na primeira tentativa, checkout 80f4370, árvore 425eaf6. Legado 211 aprovados e 10 pulos revisados (35,4 min), Vite 221/221 (52,4 min), CSP e agregado verdes. Sem flaky, retry ou casos ausentes. Jobs parciais e integração curta inaplicáveis. 188 pares iguais, 10 diferenças, 22 sem comprovação (10 pulos e 12 poll-attempt). Sem retirada integral ou economia presumida. Merge 08c5cd3 em 28/12/2026 às 08:01:09 UTC. Preflight da main 52252729413 aprovado em 32 s. Main 52252729457: legado 211 aprovados e 10 pulos (36,8 min); Vite/CSP falhou na tentativa 1 (94 min 12 s de CI): 219/221 aprovados; desktop RV-36 authenticated-flows:355 e metrics-numeric-field:74 excederam o tempo aguardando sessão. No segundo, tela sem loading e ready em 923 ms. Ausência de permissão de retry gerou ENOENT posterior; não é a primeira falha. Sem atribuir causa. Job 161607492148, artefato 18038312046; Pages 52267409733 e advisory 52267409634 ignorados. Contraprova Vite desktop em 08c5cd3 pelo coordenador (lease 52268539499): preparação e os dois cenários aprovados, 3/3 em 1,5 min. Falha não reproduzida; sem alteração de timeouts, retries ou critérios. Solicitada apenas a repetição do job Vite/CSP, mantendo o legado verde. Tentativa 2 de 52252729457 verde em 47 min 22 s, somente Vite/CSP (161641638491: 221/221, 46,0 min) e agregado; legado preservado. Árvore 425eaf6 confirmada. Sem nova prova D5: a segunda tentativa não registrou amostras CI_OPT_ASSERTIONS do Vite. Pages 52276797019 e advisory 52276797015 verdes. Ensaio manual 52278025833 (08c5cd3): as duas preparações passaram, mas a comparação parou antes dos cenários em 84 s. Sem medida de ganho. O leitor esperava o formato SDK também no legado, que persiste a sessão REST em campos próprios. Diagnóstico estático, sem captura das sessões. E5 aberto.

28/12/2026 — E5: executar ci-auth-benchmark.yml manualmente na main pelo proprietário original, sem entradas, após conferir fila e UIUX. Mesmo job focused, grupo nutrition-authenticated-suite, build único, metrics-choice-field em dois dispositivos por runtime. Primeiro baseline, depois paralelo, com nova preparação serial e verificação de identidades em cada rodada. Exigir quatro IDs comuns limpos por rodada. Comparar wallMs e wallMs menos setupMs; primeira preparação pode criar perfil e aquecer caches. Uma amostra não prova ganho estável. Não publicar artefatos nem acionar Pages ou habilitar variável global.

28/12/2026 — CI-OPT-VAZAO, piloto desativado. TROFIA_AUTH_PARALLEL=baseline usa serialmente as duas contas; 1 executa as seleções em paralelo após preparação serial e confirmação de identidades. Qualquer outro valor mantém fluxo comum. Além do recorte anterior, somente o conjunto exato de Métricas mixed. Conferir contagem por arquivo e dispositivo e IDs comuns (60 no recorte atual); quatro casos adicionais no Vite. CI_OPT_LANES registra apenas modo, contagem comum, duração da preparação e tempo total em ms. Comparar mesmo SHA, seleção e estado inicial equivalentes. Medir tempo do job separadamente. Rejeitar falhas, pulos ou contaminação. Não ativar sem segunda conta descartável exclusiva e autorização. Sem ganho real medido.

28/12/2026 — PR #402: SHA a64a65b sobre 1e5961e. Preflight 52203418834 e CI integral 52203418987 verdes na primeira tentativa, checkout 6e37de3, árvore ad4051a. Legado 211 aprovados e 10 pulos revisados (35,1 min); Vite 221/221 (49,8 min) e CSP verde. Sem flaky, retry de cenário, ausência de casos ou erro global. Somente jobs de draft e integração curta inaplicáveis. 188 pares de posições iguais, dez diferenças previstas e 22 sem prova (dez pulos e doze poll-attempt); zero amostras adicionais CI_OPT_POLL_CONTROL. Sem retirada integral do legado ou ativação de contas. Merge d03ab4c. Main 52215116448 verde em 84 min 30 s; mesma árvore, 211 + 10 pulos no legado (34,8 min), Vite 221/221 (45,3 min), CSP aprovado, sem flaky ou retry. Mesma distribuição 188/10/22. Preflight 52215116436, Pages 52225466432 e advisory 52225466442 verdes.

E5 — 28/12: o piloto rejeita também totais coincidentes nos dois runtimes com um dispositivo ausente ou arquivo trocado. Conferência por arquivo e projeto inclusive na preparação, além do cruzamento dos IDs.

28/12/2026 — E5, piloto local sem ativação. Apenas focused em Windows hospedado, runtime both, seleção exclusiva de choice-field, metrics-choice-field e temporal-field. Pré-requisitos para ensaio real: duas contas descartáveis com dados equivalentes e UIDs distintos, a segunda exclusiva do piloto (NUTRITION_TEST_SECONDARY_EMAIL e NUTRITION_TEST_SECONDARY_PASSWORD), variável TROFIA_AUTH_PARALLEL=1. Não configurados nesta etapa. Manter a reserva externa nutrition-authenticated-suite. Preparação serial Vite/legado com um login por ambiente; conferir as origens 8766/8765 e os UIDs persistidos antes de sobrepor os projetos. Cada filho recebe somente o par necessário. Estados, mutex interno, resultados e relatórios separados. JSON privado em playwright/.auth, fora dos artefatos. Exigir ambos os relatórios limpos e mesmos IDs, dois casos por spec por dispositivo. Falha de isolamento ou resultado incompleto bloqueia o job. Sem flag ou fora da lista, fluxo serial. Desativar a variável para reverter.

Antes de promover: comparar serial e paralelo com a mesma seleção e SHA; conferir dados iniciais e finais das contas, contenção, custos, duração e falhas. Não extrapolar para 3/4 contas, nem concluir E5 pelo ensaio offline.

27/12/2026 — CI-OPT-PROVA-400: node scripts/ci-isolation-probe.cjs com 2/3/4 contextos, rota em memória e mesma chave de registro. Verificados recusa sem identificador, gravação e releitura sintéticas, exclusão sem contaminar vizinhos, serialização em colisão de conta e bloqueio integral sob reserva existente. Não valida regras ou contas Firebase reais. E8: decisão sobre histórico 52168977902 com relógio deslocado nos dias 1/14/15/30: recent/recent/full/full. Unitários nos limites de 15 e 30 dias, um milissegundo antes e depois. A execução pelo provedor é prova separada.

27/12/2026 — CI-OPT-PROVA-400, local separado do #400. B5: descoberta sem execução, 118/221 em 18 arquivos nos dois ambientes, não recuperação real. E5: Chromium em 2, 3 e 4 contextos sobre origem simulada, pico concorrente verificado, limpeza do primeiro sem afetar os demais. Sem atestar isolamento no servidor. E8: o relatório 52179905580 registra 20 mudanças técnicas; varredura local limitada a dez confirma intervalo de 15 dias, referência de 11/01/2027 22:16:54 UTC sobre a integral 52168977902. Próxima integral válida altera a referência. Não comprova evento agendado.

28/12/2026 — #400 integrado em f5c9c49 (00:56:14 Madrid). SHA a9871b8 sobre 28f94d8. Preflight 52181107326 e CI integral 52181107402 verdes na primeira tentativa, checkout 2b4818d, árvore 28c34aa. Legado 211 aprovados e 10 pulos revisados; Vite 221/221 e CSP verde. Sem flaky, retry de cenário, ausência de casos ou erro global. Somente jobs de draft e integração curta inaplicáveis. Fora da preparação: 188 assinaturas iguais, 10 ramos distintos previstos e 22 sem prova no legado (10 pulos e 12 poll-attempt, tentativas internas de expect.poll). Nenhuma retirada de cobertura. Main 52191281343 verde em 94 min 35 s, mesma árvore, mesmos totais, pulos e distribuição 188/10/22; legado 37,6 min e Vite 52,4 min, sem flaky ou retry. Preflight 52191281406, Pages 52202757869 e advisory 52202757760 verdes.

27/12/2026 — CI-OPT-PARIDADE (integrado no #400). B5: separar logs simulados dos reais; recuperação autenticada real não observada no PR #398. C8: comparar sequências por ambiente sem autorizar reuso. D4/D5: diagnóstico no CI_OPT_LEGADO. E5: node scripts/ci-isolation-probe.cjs confirmou também a limpeza de cookies, IndexedDB, localStorage e Cache Storage no primeiro contexto com o segundo intacto; não comprova isolamento no servidor. E8: verificar origem, unicidade e estado dos jobs de agendamento adiado e recusar jobs desconhecidos na integração curta. Entrada do cron na main em 39cd01a, após a janela diária de 27/12; primeira janela elegível 28/12 às 03:17 UTC, sem afirmar disparo ou integral. Preservar execução autenticada serial e calendário conservador.

27/12/2026 — #398, SHA 17d322e, merge 6d67ecd. Preflight 52158168689 e integral 52158168686 verdes na primeira tentativa: legado 211 limpos + 10 exceções revisadas, Vite 221/221 e CSP. Sem retry real de smoke. Main 52168977902 verde na primeira tentativa (91 min 36 s), mesmas contagens e sem retry real. Preflight 52168977913 e Pages 52179905662 aprovados. Advisory 52179905580 verde, mas comparação em modo integral por pr-legacy-log-read, sem autorização de reuso. Os jobs completos usaram a árvore 0a3a007, igual à do merge. A mudança inclui infraestrutura e não se enquadra no atalho de apresentação. O calendário, o isolamento real e a retirada do legado continuam sem prova conclusiva.

### CI-OPT-LOTE — 27/12/2026, local

E8 e C8: ci-periodic e ci-cadence distinguem também jobs reutilizados com número de tentativa atualizado pelo provedor. Se um obrigatório terminou antes da nova tentativa, preservar a data integral anterior sem somar aprovações. Sem referência válida, manter revisão e impedir atalho. E5: node scripts/ci-isolation-probe.cjs exercita dois contextos Chromium com mesma origem sintética, chaves iguais e valores independentes; cookies, localStorage, IndexedDB e Cache Storage conferidos após reload. Não é teste de isolamento de contas no servidor. Manter jobs autenticados em série. H3 segue no registro pós-396, sem nova execução por cache.

27/12/2026 — Com a integração deste registro, 47/53 concluídas: H3 encerra a decisão de não adotar cache de binários. B5, C8, D4, D5, E5 e E8 continuam em andamento. Main 52145429724 verde após #396; Pages 52156914062 e auditoria 52156914337 aprovados.

### H3 — custo do cache de Chromium, 27/12/2026

A medição de scripts/ci-run-timing.cjs --steps separa instalação de execução. Durações em segundos para legado e Vite, respectivamente:

| Run | Legado | Vite | Total das instalações | Duração do run |
|---|---:|---:|---:|---:|
| 52071559435 | 8 | 8 | 16 | 5.199 |
| 52082268171 | 9 | 8 | 17 | 5.545 |
| 52094676531 | 7 | 8 | 15 | 5.163 |
| 52104412395 | 6 | 8 | 14 | 5.043 |

O teto teórico para essas etapas é 62 s em 20.950 s (0,30%), antes de pagar por busca, transferência, descompactação, verificação, misses e gravação. Não é redução observada. O cache de npm é independente e permanece ativo.

Ensaio Windows fora das worktrees, no mesmo equipamento, Playwright 1.61.1, Chromium Headless Shell 1228, FFmpeg 1011 e Winldd 1007. Em cada par: instalação fria com PLAYWRIGHT_BROWSERS_PATH exclusivo (playwright install chromium --only-shell), seguida da extração via tar de um arquivo zstd local em outra pasta vazia. Comparar a lista de pastas e o manifesto de caminhos e SHA-256 de todos os arquivos com a instalação de referência, recusando links; sem .links, que é específico da instalação. Conferir também as instalações seguintes. Não iniciar navegador nem usar conta. Empacotamento único de 118.099.247 bytes em 4.366 ms, separado dos hits. Não modela transferência remota nem autentica binários de terceiros.

| Par (ms) | Instalação | Extração | Verificação | Diferença local |
|---|---:|---:|---:|---:|
| 1 | 7.585 | 5.085 | 551 | 1.949 |
| 2 | 10.868 | 4.771 | 524 | 5.573 |
| 3 | 11.807 | 5.590 | 401 | 5.816 |

cacheTrial retornou trial=true, mediana 5.573 ms. Indica apenas elegibilidade para experimento, não ativação. Ordem fixa e cache de disco podem favorecer a restauração. Não subtrair tempos de Windows dos de Linux. Recomendação: manter --only-shell sem cache de binários. Para promover, exigir três ou mais pares no runner alvo com a mesma chave confiável e versão, incluindo transferência e verificação com referência independente, mediana líquida positiva inclusive custos de misses e gravação. Não criar uma integral extra para medir segundos; reavaliar em rodada de infraestrutura se o custo crescer. Nenhuma alteração em workflows.

### CI-OPT-PROVAS — 27/12/2026, integrado pelo #396 em 63130e3; sete pendências após #395, seis neste lote. H3 segue sem pares remotos de restauração e verificação.

E5: ensaio com dois grupos simulados. Conta, porta, diretório ou fixture em comum, individualmente, limitou o pico a um; todos independentes permitiram dois. Bloquear inventário duplicado ou isolamento autenticado declarado público. Não provisiona contas, não altera a concorrência real. Verificação complementar com acquireLocalLock/releaseLocalLock do coordenador em raiz temporária exclusiva, sem lease remoto. Duas reservas locais distintas; colisões e aquisição parcial não removem a reserva alheia. Após falha, os oito recursos puderam ser reservados novamente. Não comprova escrita concorrente com usuários reais.
E8: teste de ponta a ponta do decisor com executor simulado no 16º dia: nove mudanças devolvem recent, dez permitem full, fila ocupada, incompleta ou mudança de main devolve busy. Nenhum disparo. B5/C8 em CI_INCREMENTAL e D4/D5 em CI_OPT_LEGADO. Não altera o total formal de 41/53 anterior ao #394. Conferência adicional com jobs de 52082268171 e git rev-list limitado a dez mudanças: com relógio simulado, recent no dia 14 e full nos dias 15 e 30. O relatório agora usa a mesma referência temporal do agendador (fim da integral), inclusive no limite de 15 dias. Não confirma disparo real por cron.

27/12/2026 — #394 integrado em 1c143fe. CI 52094676531, primeira tentativa, ambos os jobs e agregador aprovados. Sem evidência de disparo de rota curta por título, de substituição de draft ou de repetição por falha nesta revisão integral. Main 52104412395 (84 min 03 s), preflight 52104412534, Pages 52114240460 e auditoria 52114240466 verdes. Auditoria conservadora em pr-legacy; comparação local coincidente, sem reuso ou publicação pelo comparador.

**Saldo pós-#394: 46/53 entregues por contrato, sete em andamento, zero não iniciadas.** D3 inventário das diferenças; J5 medida A/B do shell; I2 Vite primeiro nos recortes focados; C6 promoção restrita a mapas concordantes no rascunho; F2 proteção antes da execução focada, nunca cancelamento em curso. Estes três últimos têm implementação e testes de contrato, não comprovação de economia em uso remoto. Não confundir com reuso da aprovação.

Continuam B5 contraprova seletiva, C8 equivalência pós-merge, D4/D5 paridade e retirada, E5 isolamento autenticado, E8 periodicidade e H3 comparação de cache de binários. Abaixo, planejamento histórico.

### CI-OPT-CONSOLIDADO — proposta local de 27/12, 41/53 integradas, 12 em andamento

| IDs | Entrega e verificação pendente |
|---|---|
| A7/I2/J5 | Shell por tema: A/B 12/12, ativado no candidato. Vite prioritário nos rascunhos focados. |
| B4/B5/J2 | Contraprova automática pública nos dois ambientes sem ocultar falha; custo distingue pulos revisados. Nenhuma aprovação por soma de resultados. |
| C6/C8/F2 | Impacto cumulativo R1/R2, validação de integração após título isolado com registros Markdown restritos e proteção de rascunho obsoleto. Falta evidência remota. |
| D3/D4/D5 | Cinco specs com desvios específicos; redução só no recorte revisado de draft. Retirada total sem prova de efeitos não autorizada pelo diagnóstico. |
| E5/E8 | Sem paralelismo de escrita na mesma conta. Contraprova pública isolada. Cadência preserva última integral. Validar próximo evento real. |
| H3 | Cache npm distingue os três locks nos jobs que os instalam. Não adicionar cache de binários com mediana de instalação de 7 s sem ganho demonstrado. |

27/12/2026 — Trofia-Principal. #392 integrado em 39cd01a. Main 52082268171 verde: legado 211 limpos em 221, dez exceções; Vite 221/221 e CSP; nenhum ausente ou erro global. Preflight 52082268240, Pages 52092594390 e relatório 52092594423 verdes. A comparação consultiva retornou full, sem reutilização. Cadência: 17 mudanças técnicas, janela de 15 dias, referência 11/01/2027 10:07:49 UTC se nada mudar.

Após integração deste registro: 41/53 concluídas, 12 em andamento. A7: preparação das abas em três idiomas, quatro abas e duas larguras, restauração de movimento antes das interações. B4: seleção de falhas e consumidores afetados após correção com recusa em caso de dúvida. J2: custo observado das repetições em PR e main. Permanecem B5, C6, C8, D3–D5, E5, E8, F2, H3, I2 e J5. Os registros datados abaixo são históricos.

27/12/2026 — Trofia-Principal. #389 (067208f) e #390 (e07c564) integrados. Main 51919033430 e 52014559035, Pages 51947900451 e 52026021612 verdes. No escopo do #390: A4 agrupamento por tema, A6 preparação temporal, A8 medição por fase, C5 título e consumidores, E1 par público 1+1, E3 inventário de manutenção e E9 calendário consultivo. Com a integração deste registro: 38 feitas, 15 em progresso, zero não iniciadas. Os três lotes continuam em andamento. Não significa retirar o legado, publicar automaticamente por calendário ou aprovar resultados parciais. Registros anteriores são históricos.

### 27/12/2026 — lote integrado local, ainda sem gate remoto

- B4/B5/J2: validar artefato de PR do próprio repositório, job, tentativa, intervalo, checkout de integração e digest do JSON. Recorte local não equivale à integral. Registro de controle e limites no histórico Principal e CI_INCREMENTAL. PR #390, run 51958551254 em 1092d81, tentativas 1 e 2, artefato 17919707994: reprodução do filtro com inventário local equivalente por ID. Vite: preparação + falha 100.617 ms, demais 219 casos limpos 2.948.404 ms na repetição. Duração acumulada, não economia realizada; não dispensa o gate.
- C6/C8/F2: comparar PR/main após o sucesso, sem conceder dispensa ou cancelar jobs. #385 não registrava os IDs dos pulos revisados. Nenhuma autoaprovação baseada em logs do próprio PR. Não mudar Pages.
- A7/J5: navegação 3 idiomas × 4 abas × 2 larguras. Ensaio offline com HTML real, sem servidor ou sessão, uma abertura por medição: 390 px 3.537→1.405 ms, 1280 px 3.553→1.406 ms. Não é economia da CI. A/B autenticado serial em d2bbaf2: 100/100, quatro grupos de 25 incluindo preparação, zero falhas, pulos ou instabilidade. Mesmos 24 IDs por ambiente. Vite 154.645 → 104.053 ms; legado 135.567 → 91.555 ms (arredondados). Uma amostra por variante, sem extrapolar para a CI integral. D3/D4/D5: 221 IDs em comum, zero exclusivos ou alterados; não equivale a provar paridade de efeitos.
- H3: ci-run-timing.cjs --budget 51980806258 51593403670 51611306985: mediana 7 s, 41 s para seis instalações contra 16.768 s em etapas smoke. Manter --only-shell; não promover cache binário sem ganho líquido comprovado.
- I2/E5: Vite primeiro somente em recorte autenticado de draft. Execução serial; não criar contas ou elevar workers. E8: calendário local, sem disparo remoto até integração. Nenhum item adicional encerrado por simulação.

26/12/2026 — #390, lote consolidado localmente, sem aprovação remota transferida. Par público 1+1: legado 26/26 em 126.891,581 ms e Vite 26/26 em 126.116,414 ms, simultâneos, sem skips ou flaky, IDs conferidos com a descoberta. Sem ganho de tempo global demonstrado. TemporalField no Vite: controle autenticado 3/3, preparação desktop 14.464 → 5.504 ms e móvel 14.797 → 4.614 ms; casos 19.911 → 9.839 e 19.045 → 8.751 ms. Com a redução também no legado, usar reduced na preparação, restaurar movimento antes das interações. Reverter com TROFIA_TEMPORAL_PREPARATION=baseline. Alvos A4, A6, A8, C5, E1, E3 e E9. Manter 31/53 concluídas e 22 abertas até comprovação e integração; I2 e repetição após correção continuam parciais.

### 26/12/2026 — consolidação autorizada no próprio #390

E9: o relatório após sucesso da main só renova a referência de 15/30 dias com quatro jobs comprovados juntos. Uma repetição parcial, por exemplo somente Vite e agregador, deixa aviso consultivo sem renovar a data; não importa aprovação de outra tentativa. Não interfere em Pages.

E1: a primeira amostra 2+2 passou; na contraprova, 25/26 em cada ambiente. Em initial-loading.visual.spec.js:136 móvel, primeiro quadro visível em 0 ms contra mínimo de 70 ms. Não prova causa nem regressão do aplicativo. Descartado o orçamento de quatro processos simultâneos; preservar o contrato visual, medir 1+1 e separar tempo de parede de aprovação.

51958551254 verde na segunda tentativa em 1092d81, incluindo contraprova local separada 2/2 do Diário, após uma falha no Vite. A revisão 51976505001 foi cancelada intencionalmente para incorporar as mudanças locais antes do merge. Nenhuma aprovação transportada para o novo SHA. Apenas uma atualização remota planejada para este conjunto.

Escopo-alvo de seis entregas: A4, A6, C5, E1, E3, E9. Acrescentar A8 se a comparação válida por fase e dispositivo estiver disponível; a proteção contra falha precoce ajuda I2 sem encerrar por si só a ordem por risco. B4/B5: prévia após correção e execução local não são recibos independentes. E8 ainda não agenda CI pesada. C8 não dispensa a main. Sem remoção de legado ou ativação de cache de executáveis.

Teste de controle scripts/ci-retry-demo/run.cjs: três casos iniciais, uma falha induzida, um repetido, dois preservados, sem aprovar CI. O par público executado localmente com saída JSON isolada passou 26/26 em cada ambiente; verificador confirmou igualdade de IDs. Para comparar em duas larguras, node scripts/ci-temporal-timing.cjs BASELINE.json REDUCED.json; exige identidade do teste e quatro fases na ordem correta por dispositivo. Não divulgar relatórios brutos.

## Saldo consolidado em 29/12/2026 — base 9b6b293

47 concluídas, 6 em andamento e 0 não iniciadas entre as 53 entregas. As tabelas anteriores são retratos datados. A reorganização dos chats e os controles adicionais não criam itens extras. A validação do #415 não inclui o candidato local 3b217c1.

| Item aberto | Evidência disponível | O que falta comprovar |
|---|---|---|
| B5 — repetição seletiva | Controle sintético de 219 aprovados e 2 falhas. | Recuperação real elegível, sem repetir aprovados nem omitir falhos ou não executados. Não mascarar falhas funcionais. |
| C8 — reuso após merge | Árvore idêntica é necessária, mas o #413 voltou à integral por escopo. | Prova aceita na integração real, com base, ambiente, dependências, workflow e inventários equivalentes; preservar build, CSP e Pages. |
| D4 — redução do legado | Revisão local de 2ae11a7 após QA: 17 entradas clássicas com logout e 221 Vite no escopo elegível. | Confirmar em CI o recorte, retorno à matriz completa em caso de dúvida e duração. Não remover o carregador. |
| D5 — paridade | #413: 188 coincidências, 10 divergências e 22 sem prova. A análise posterior distingue 12 tentativas de espera e 10 pulos; divergências em ChoiceField e perfil. | Demonstrar equivalência de efeitos ou preservar a verificação específica; IDs iguais não bastam. |
| E5 — duas contas | No ensaio 52347965376, Métricas passou de 181.627 para 111.756 ms. A matriz integral falhou em cinco casos do legado secundário. Os runs anteriores 52345764729, 52310620107 e 52278025833 não tinham artefato de referência recuperável; o workflow guardava métricas. | Validar estado anterior, isolamento, restauração e ganho integral. Não adotar estado atual como referência. Piloto desligado. |
| E8 — periodicidade | Decisor ensaiado e execução agendada 52287715894 observada. | Comprovar disparo integral devido: 30 dias ou 15 com pelo menos dez mudanças técnicas no intervalo. O mínimo legado não deve renovar o prazo. |

### Limite de segurança do piloto E5

O erro RV-36 na segunda ação de restauração não prova perda de dados nem restauração completa. Os benchmarks anteriores 52278025833, 52310620107 e 52345764729 não forneceram artefatos na consulta de 29/12. Seus tempos não são referência do conteúdo das contas. Não adotar o estado posterior ao incidente como referência anterior.

O candidato QA exige referência independente e evidência assinada antes e depois do uso das contas. Sem referência ou emissor disponível antes da preparação, o draft comum segue em série na primária. Benchmark explícito recusa a ausência. Prova inválida ou falha depois do início interrompe a execução sem repetição automática em série. Não há emissor real provisionado por este trabalho.

Principal coordena a referência; Segurança deve revisar a procedência e o isolamento antes de eventual implantação autorizada; QA valida o contrato e mede. Até lá, manter fila autenticada única. A separação dos [jobs sem conta](CI_INCREMENTAL.md) não depende desse piloto.

## Três lotes — 26/12/2026, depois de 97d70eb

Classificação operacional das 22 pendências por próximo bloqueio, sem renumerar as 53 entregas. As categorias são mutuamente exclusivas: 31 no critério histórico de feito (não significa necessariamente ativado), 6 com implementação local à espera de validação, 6 em piloto/medição, 10 ainda com desenvolvimento ou decisão técnica. Sem item novo fora do denominador. A distribuição por ID explicita o critério usado nesta revisão.

| Lote | Local: validar e integrar | Piloto: medir e revisar | Desenvolvimento ou decisão |
|---|---|---|---|
| 1 — 9 | A4 agrupamento do Diário, A6 preparação temporal | A8 medições, D5 paridade, H3 cache | A7 demais preparações, D3 garantias exclusivas, D4 retirada do legado, I2 ordem por risco |
| 2 — 6 | C5 recorte título e consumidores | B4 prévia após correção | B5 execução e prova independente, C6 política de promoção, C8 reuso pós-merge, F2 substituição segura |
| 3 — 7 | E1 par público, E3 levantamento de manutenção, E9 calendário consultivo | J2 custo da repetição, J5 ganho observado | E5 isolamento autenticado, E8 disparo periódico |
| Total | 6 | 6 | 10 |

Os nomes são rótulos operacionais desta revisão, não prova de conclusões anteriores. Validar o conjunto uma vez por base técnica, não uma vez por linha. Não abrir PR concorrente ao #390. Rascunho e revisão seguem o contrato atual; não confundir descoberta, simulação e execução.

- Diário: by-theme padrão nesta cópia após os A/B da árvore 1a11440; seis larguras/tema combinados, dois estados cada; duas chamadas de setTheme em vez de seis. TROFIA_DIARY_LAYOUT_MODE=baseline restaura a ordem anterior. Temporal usa reduced por padrão após o A/B autenticado; TROFIA_TEMPORAL_PREPARATION=baseline reverte.
- Repetição: node scripts/ci-retry-preview.cjs vite --after-fix BASE HEAD recebe o relatório anterior por stdin, árvore limpa, base ancestral e SHA completo. Para impacto mapeado, inclui casos antes limpos de todas as specs afetadas, falhas, ausências e dependências. Sem execução, recibo ou promoção de resultado parcial. Fora do mapa, filtros incompatíveis ou risco amplo exigem integral. Não usar como recibo entre SHAs.
- Frequência: node scripts/ci-cadence.cjs 51919033430 comparou main remota, origin/main local, origem, quatro jobs e última tentativa verde. 15 alterações técnicas na primeira linha de pais em 15 dias: intervalo de 15 dias, não vencido. Data de referência 10/01/2027 12:29:51 UTC se nada mudar. Não é agendamento. Se a ponta divergir, revisar manualmente. Sem mudança de Pages, cancelamento ou reserva.
- Próxima prova: comparar execuções públicas com o modo serial, confirmar Diário e Temporal na janela autenticada, preservar o gate dos dois ambientes e o histórico de instabilidade.

### A6/A8 — comparação de preparação do TemporalField

26/12/2026 — node scripts/ci-temporal-probe.cjs: Chromium, HTML real, armazenamento simulado, sem autenticação. Quatro aberturas (inicial e PT/EN/ES) em ambos os modos. Segunda amostra a 390 px: 13.767 → 5.507 ms; 1280 px: 13.748 → 5.523 ms. Primeira amostra: 13.765 → 5.568 e 13.764 → 5.590 ms. Não mede hidratação ou duração de CI. Reverter pelo modo baseline. Lote local: após instalar jose pelo lock do Worker na cópia isolada, 1.873/1.873 unitários. Sem alteração de workflow. Ver CI_INCREMENTAL e CI_OPT_LEGADO para seleção e paridade.

Repetição: Vite 51919033430, árvore de 067208f. --cost nos artefatos 17904738275 (1→2) e 17908085326 (2→3): dois IDs necessários limpos em cada amostra (72.694 e 51.181 ms). Os 219 adicionais somaram 3.561.027 e 3.391.833 ms. Na primeira comparação um caso fora do recorte deixou de passar; na segunda nenhum. Não são tempos de parede economizados. ci-retry-local.cjs distingue new-non-clean, clean e not-applicable para outsideSelection. Diagnóstico apenas: não autoriza reuso nem substitui gates. Reversão: retirar campo e testes correspondentes, preservar contagens.

26/12/2026 — Piloto local TemporalField sobre 1092d81. Conserva as três gravações e recargas, asserções, limite de 60 s e movimento do campo; registra fase, modo e duração da preparação. 117/117 focados e preflight sem avisos. IDs 221/221 idênticos à base em cada configuração. A/B autenticado e gate remoto pendentes.

Incidentes 51767546094 e 51919033430/2: o limite total esgotou durante a troca de idioma no Vite móvel. Não se atribui a falha à animação nem ao Firestore. Busca por setAppLanguage, prepareBackup, ci-preparation e reducedMotion: não modificar o helper de persistência nem os outros consumidores. TROFIA_TEMPORAL_PREPARATION=reduced apenas no teste de rótulos, restauração antes da interação e preservação do erro inicial. Controle: variável ausente ou baseline. Comparar por ambiente, projeto e fase, sem enviar conteúdo de erros ou credenciais. Sem mudança Web/Android no produto.

Primeira descoberta paralela: 22 divergências de metadados. Não reapareceram no confronto sequencial de contratos nem na segunda descoberta paralela; causa não confirmada. Nenhuma lista é autorização para suprimir testes. Conferir novamente antes de promover.

### 26/12/2026 — lote de descoberta e procedência

26/12/2026 — A/B local 87c380f: 68/68 limpos (quatro rodadas de 17, IDs pareados). Legado 388901,964 → 334914,945 ms; Vite 395766,811 → 350320,354 ms. Uma amostra por variante, sem inferir ganho da CI inteira. Gate remoto pendente. Ver CI_OPT_UI_CAMPOS.md para tempos sem preparação.

26/12/2026 — CI-OPT A/C/D/E local em lote com B: 115/115 focados. Descoberta paralela sem sessão: 221 casos comuns, sem prova de equivalência; oito cenários × duas larguras + preparação por configuração. Mapa consultivo R4 dos 11 consumidores do helper preserva integral. #389: dois jobs corroborados na tentativa anterior, sem autorização de reuso. Ainda sem A/B autenticado ou economia medida neste lote; 31 feitas, 22 em progresso, zero não iniciadas.

No run 51812798599, checkout observado 44d9b682de35810134ae2279520df4e9205df993: ci-merge-evidence.cjs confirmou árvore e pais e comparou nome único, run, SHA, estado, resultado e horários com a tentativa imediatamente anterior. Não atesta insumos nem ambiente. Divergência ou paginação incompleta conserva validação integral. Reverter retirando o diagnóstico, nunca liberando o reuso.

ci-impact.cjs cobre alterações isoladas nas specs (R2) e o helper compartilhado (R4 integral). Inventário por busca de ui-field-preparation, classify, structuralProof, requireModular e consumidores em scripts, testes e workflows. A classificação não substitui ci-incremental. Em ci-field-batch.cjs, 118 marcações de skip na descoberta sem credenciais não são resultados de execução. authenticated-flows e choice-field distinguem capacidades modulares; não remover o legado por igualdade de nomes. Desativação: manter ambas as suítes e deixar de chamar o piloto local.

### 26/12/2026 — B4/B5, contraprova automática restrita (local sobre 067208f)

No próprio job Vite, apenas na primeira tentativa e após falha do passo de smoke. Usa o mesmo checkout, build e reserva; não transfere sessão ou credenciais por artefatos. Exige relatório integral sem erros globais, um único caso inesperado no arquivo de geometria desktop, GET externo 503 sanitizado durante cenário e dois IDs redescobertos incluindo preparação. Sem execução para erro de login, timeout, ausência, skip, instabilidade prévia ou alteração da árvore rastreada. Saída separada, trace desligado, somente agregados no log. O diagnóstico nunca converte o job falho em sucesso. Falha de CSP não é substituída por essa prova. O custo adicional do recorte só se justifica para diagnóstico; medir antes de ampliar.

Comparação local com relatório 17904738275: elegível, seleção de dois, 219 fora; não executou conta. Inventário de consumidores por busca de test:smoke:vite, ci-smoke-observation, retries, setTheme e setAppLanguage em workflows, scripts, fixtures e testes. Nomes de etapas, uploads e agregador preservados. 112 testes focados verdes. Reverter retirando o passo e seu script/testes. A preparação de oito cenários tem controle separado em CI_OPT_UI_CAMPOS.md. Ainda sem validação do novo workflow no GitHub; 31/22/0.

- 25/12/2026 — #387 integrado em 503a699: alertas consultivos de duração, medição por etapa e comparação de matrizes. Não altera aprovação, cobertura nem execução do produto. Revisão integral 51753426373 verde. Preflight 51767546086 aprovado em 27 s. [Main 51767546094, tentativa 1](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51767546094/job/160053814933): legado 211 aprovados e 10 pulados, Vite 220/221, zero skips e flaky. Artefato 17846622497: temporal-field.visual.spec.js:115, desktop 29,608 s aprovado, mobile 60,240 s, limite de 60 s durante language-reload. Abortos Firestore na recarga não comprovam causa. Pages 51780291915 e relatório 51780291537 ignorados. Causa não confirmada.
- 25/12/2026 — Contraprova local em 503a699, reserva 51782596779 encerrada: Vite 2/2 (preparação 9,397 s e temporal-field.visual.spec.js:115 móvel 18,662 s; total 64,489 s sem skips nem flaky). Sem mudar limites ou código. Falha remota não reproduzida; causa inconclusiva. Solicitada repetição apenas do [job Vite/CSP](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51767546094/job/160086343376), sem repetir legado.
- 25/12/2026 — Main 51767546094 aprovada na tentativa 2, apenas Vite/CSP repetido (221/221 limpos, job 160086343376). [Pages 51789917548](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51789917548) aprovado em 503a699. Relatório consultivo 51789917528 ignorado pela guarda de primeira tentativa; sua execução automática ainda não foi validada. Conferência local dos artefatos compactos das duas tentativas: na segunda, preparação e caso móvel somaram 37.595 ms; os outros 219 casos somaram 3.337.766 ms. Durações acumuladas, não economia comprovada. A CI repetiu o job inteiro, sem dispensar testes.

- 24/12/2026 — #385 integrado em f180767. Ranking de duração e leitura alternativa de logs consultivos; piloto by-theme do Diário opcional, sem alterar o padrão. Revisão integral 51593403670 verde. Na main, preflight 51611306974 aprovado em 30 s, CI 51611306985 aprovada em 98 min 05 s (legado 211 aprovados e 10 pulados, Vite 221 aprovados e CSP verde) e Pages 51627688084 aprovado em 1 min 50 s. Sem comprovação de ganho sustentado; CI-OPT segue em andamento.

- 24/12/2026 — Piloto do Diário em 1a11440, legado autenticado serial (reservas 51572755414 e 51573184896): baseline e by-theme 3/3 cada, incluindo preparação, sem pulos nem instabilidade observada. Desktop + mobile: 54,662 + 55,896 s contra 38,560 + 39,905 s; totais com preparação e coordenação 157,151 s contra 116,354 s. Primeiro par em ordem fixa, não comprova ganho sustentado nem autoriza ativação.
- 24/12/2026 — Vite: reserva 51573963539 interrompida no login (23,323 s), sem executar o Diário. Build local sem App ID Web e chave pública reCAPTCHA; recompilação com ambos confirmados no pacote (852 módulos, 16 arquivos permitidos). Reservas 51575351184 e 51575804388: baseline e by-theme 3/3 cada, sem pulos ou instabilidade; desktop + mobile 61,738 + 64,116 s contra 41,556 + 44,056 s (totais com preparação e coordenação 173,186 e 124,713 s). Restauração conferida em novo contexto nos dois ambientes. Manter baseline: repetir com ordem invertida antes de decidir, sem extrapolar para a CI integral.

- 24/12/2026 — #382 (9fe329a → b78306f): revisão 51455436224 e main 51555406919 integrais verdes (cada uma: legado 211 aprovados + 10 pulados; Vite 221 aprovados e CSP verde). Preflights 51455436216 e 51555407004 aprovados. Artefatos de duração por matriz, cache npm pelos três locks, Chromium headless shell e checagem de configuração antes da reserva. Prévia de repetição e históricos segregados são consultivos: não dispensam gates nem demonstram economia por si só. [Pages 51571180873](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51571180873) aprovado em b78306f.

- 23/12/2026 — #382 revisão [51401926403](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51401926403), artefato 17694053861: legado 210 aprovados, 10 pulados, 1 falha móvel em desktop-diary.visual.spec.js:314; Vite não executado. Prévia consultiva: 12 selecionados (1 falha, 10 pulados, preparação), sem aprovação. A leitura imediata retornou zero cartões após recarga. Em 5447062 o recorte legado original passou 2/2 com preparação; causa da ausência remota não comprovada. Base #383 incorporada em 69c3ad6. No cenário de composição, preparar PT antes da navegação e esperar a aba Diário, o resumo e três cartões visíveis; manter ordem, switch, ausência de ícones e erros críticos. Sem alterar limites, app ou testes de troca de idioma. 178 testes focados verdes, build Vite com 16 arquivos permitidos e preflight sem avisos. Recorte alterado (linha 306, setup + desktop + mobile) sobre 69c3ad6: legado 3/3 em 48,3 s (saída da sessão 25854; JSON não preservado após Vite) e Vite 3/3 em 49,8 s (JSON sem skips ou instabilidade). Reservas 51454849695 e 51454990502 encerradas. CI integral então pendente.

23/12/2026 — Segunda integração #381 (6b4d9f8 → 935d8bd): preparação reduzida no diagnóstico de backup Vite e verificações consultivas de cobertura e equivalência. Main 51355947751 verde (legado 211 aprovados, 10 pulados; Vite/CSP 221/221), preflight 51355947817 e Pages 51375640092 verdes. Não ativa repetição seletiva nem dispensa a integral. Plano A–J em andamento.

O resultado remoto supera os estados locais anteriores só para o recorte do #381. Draft 51293329131 aprovado após repetir Vite/CSP; revisão integral 51335034204 aprovada. Os dois workers adicionais são exclusivos do recorte público permitido. Manter a conta autenticada em série e a reversão da preparação por TROFIA_BACKUP_PREPARATION=baseline.

22/12/2026 — Primeira integração #379 em 35585cc sobre 0a33a84: diff acumulado no draft, dois workers públicos, preparação de temas e idiomas. Main 51100874336, preflight 51100874397 e Pages 51122376900 aprovados. Não ativa reaproveitamento, repetição seletiva nem remoção do legado. A tabela abaixo retrata o recorte integrado, não experimentos posteriores. Métricas do PR no histórico Principal.

Branch local codex/ci-opt-1221 iniciada sobre a0d15f7 e sincronizada com 35c2d29 (#367) e piloto UIUX 7f8bb4f. Não substitui AGENTS ou o gate integral. Os protótipos não são uma autoridade para aprovar PRs.

## Controle de 53 entregas — 24/12/2026

Base f180767. Duas entregas locais verificadas (G4 e medição integrada J6), sem promoção remota nem alegação de economia. H3 e D5 seguem parciais.

D5: comparação compacta de 51555406919 na árvore b78306f, descoberta independente sem sessão. 221 IDs pareados, 211 limpos nas duas matrizes, 10 exclusivos do Vite nas posições modulares previstas. A classe other não prova o motivo do skip. Manter as duas suítes.

G4 implementado e verificado localmente: fluxo consultivo separado após CI verde de push interno na main, sem credenciais de teste, publicação ou aprovação. Leitor de artefatos anônimos conferido no run 51555406919, ambas as matrizes sem histórico suficiente. Controles de alerta e rejeição de entradas inválidas; execução hospedada e cinco amostras limpas comparáveis por caso ainda pendentes.

H3: nas quatro integrais recentes com --only-shell, oito instalações entre 6 e 9 s. Manter instalação enxuta; não ativar cache de executáveis sem pares reais de restauração e verificação.

J6: medição integrada por etapa com node scripts/ci-run-timing.cjs --budget 51100874336 51355947751 51455436224 51555406919 51576553901 51593403670. Seis integrais de tentativa única: 124 s instalando Chromium (mediana 8,5 s), 33.221 s de etapas smoke incluindo build e CSP no Vite. #385: 14 s de instalação em cada integral; 5.463 e 5.679 s de smoke no mesmo SHA. Não é cobrança, economia causal nem autorização de reuso.

Executar com GITHUB_REPOSITORY definido: node scripts/ci-duration-history.cjs ID. Somente push verde de primeira tentativa da main no mesmo repositório, até dez anteriores entre os vinte recentes. Conferir SHA, digest e tamanho dos ZIPs, um JSON por matriz em memória, sem extrair arquivos. Alertas informativos com IDs opacos, sem misturar insumos, no máximo dez por matriz. Sem cinco amostras válidas não inferir estabilidade. Reverter removendo ci-duration.yml e leitores associados. Busca por ci-efficiency, rankSnapshots, ci-run-timing, ci-auth-parity, workflow_run e ci-duration nos scripts, workflows e testes. Sem mudança em Pages, limites ou produto.

### Continuação local após e0329dd — 23/12/2026

- B4/B5 e J2: node scripts/ci-retry-preview.cjs vite recebe o JSON do Playwright pela entrada padrão. A prévia usa dependências do config, recusa indícios de serialização e reconfere o filtro via --list. O relatório do #381 (51293329131, tentativa 1, artefato 17653733112) foi lido em memória sem executar testes: 221 esperados, 0 ausentes, 3 não limpos, 1 preparação, 217 fora do filtro (3.552.349 ms acumulados na tentativa inicial). Sem prova de equivalência do ambiente; não estima economia nem autoriza reaproveitamento. Na observação de falhas inesperadas, CI_OPT_PREVIEW exibe somente agregados. O executor continua exigindo evidências independentes.
- G4: ci-efficiency.diagnosticSnapshot e ci-smoke-observation produzem série sem relatório bruto, títulos ou anexos, somente com inventário completo, nenhuma falha global e tentativas presentes. Upload consultivo por matriz/run/tentativa por 30 dias, apenas após escrita exclusiva. Não confiar no artefato como recibo. Validar procedência e equivalência antes de consumir; faltam amostras e ativação automática dos alertas.
- H3 e J6: node scripts/ci-run-timing.cjs --steps sobre 51100874336, 51062742854 e 51023761227: oito instalações de 11 a 18 s, sem recontar jobs transportados. Vite inclui build e CSP. Playwright 1.61.1, comparação --dry-run com/sem --only-shell: remove Chrome for Testing, mantém Headless Shell, FFmpeg e Winldd. Página em memória com HeadlessChrome 149.0.7827.55. Sem medida de economia remota. Quick usa os três locks para cache npm. Sem alteração em Pages.
- Busca em workflows, scripts, configurações, specs e unitários: playwright install, channel, executablePath, headless, test:smoke, propose, preview, retrySelection, observe, snapshot, readRun e timing. Adaptados observador e testes de contrato. 92/92 focados, demo isolada 3 iniciais/1 repetido/2 preservados sem aprovação. Sem conta, produto Web/Android ou trabalho da UIUX; iOS não aplicável. Reverter removendo a prévia e uploads consultivos e restaurando a instalação anterior. Permanecem pendentes integração, CI integral e confirmação remota; sem reclassificar as 53 entregas.

Atualização: a tabela agora inclui o piloto local sobre 0a920e1, posterior ao #379. O fechamento documental #380 entrou em 8ef96de e o preflight 51199880241 passou.

Feito inclui implementação local verificada, não necessariamente ativada. C2 integrado na main; C4 e E4 validados localmente. Nenhum ganho de tempo extrapolado. Códigos conforme a tabela do Principal.

| Frente | Feito | Em progresso | Não iniciado |
|---|---|---|---|
| A | A1, A2, A3, A4, A5, A6, A7, A8 | — | — |
| B | B1, B2, B3, B4 | B5 | — |
| C | C1, C2, C3, C4, C5, C7, C9 | C6, C8 | — |
| D | D1, D2 | D3, D4, D5 | — |
| E | E1, E2, E3, E4, E6, E7, E9 | E5, E8 | — |
| F | F1 | F2 | — |
| G | G1, G2, G3, G4 | — | — |
| H | H1, H2 | H3 | — |
| I | I1 | I2 | — |
| J | J1, J2, J3, J4, J6 | J5 | — |
| Total | 41 | 12 | 0 |

### 25/12/2026 — B4/B5/J2, diagnóstico local sobre 503a699

Entrada: falha de push da main no mesmo HEAD limpo. Conferir repositório, workflow, SHA, tentativa, nome, tamanho e SHA-256 do ZIP. Leitura em memória, sem extrair anexos em disco. A prévia recebe um callback opcional após conferir dependências e redescobrir os IDs; o executor usa argumentos sem shell. O comparador exige conjunto idêntico por projeto e caso, sem erro global, retry, skip ou extra. Um JSON local não prova origem nem ambiente. O modo de custo verifica também os dois artefatos compactos, janelas, matriz, ambiente e inventário. Nenhum modo emite aprovação ou dispensa CSP.

51767546094/1 (17846622497): 221 descobertos, um não limpo, uma preparação, 219 fora (3.562.248 ms originais). Contraprova anterior de Temporal móvel: 2/2 IDs coincidentes, 28.059 ms acumulados. Controle Playwright isolado: 3 casos, uma falha, apenas um repetido. 100/100 unitários CI/workflows. Comparação também executada com --cost sobre artefatos remotos de 51767546094: na tentativa 2, dois necessários em 37.595 ms e 219 extras em 3.337.766 ms, todos limpos. Não são segundos de economia garantida. Faltam execução coordenada do novo comando e recibos independentes. Não houve uso da conta ou alteração de workflow, UIUX, produto ou publicação. Consumidores: prévia, observador, demo e unitários; callback opcional preserva chamadas anteriores. Reversão: remover executor, callback, controle adicional e teste; manter gate integral.

### Quatro ensaios locais — 23/12/2026, base 6b9ca96

- 23/12/2026 — comparativo de backup em 58aa096. Primeira preparação sem variáveis App Check (51203363417); com variáveis só no processo de testes, auth-sign-in-stalled (51205008574). O bundle não continha VITE_FIREBASE_WEB_APP_ID, exigido em src/firebase/firebase-app-client.js. Novo build:vite com as duas chaves públicas VITE_FIREBASE_WEB_APP_ID e VITE_RECAPTCHA_ENTERPRISE_SITE_KEY, presença de ambas confirmada em dist. Token de debug exclusivo do processo de testes. Sem mudança de runtime, credenciais ou serviços. Não computar falhas de preparação como tempos de backup; comparativo concluído.
- Preparação Vite em ms (baseline → normal → reduced): desktop 7197 → 4080 → 1625; móvel 7741 → 4137 → 1566. Recargas 1 → 0 → 0. Prévia em ms: desktop 2212 → 1913 → 2001; móvel 1937 → 2506 → 1954. Seis prévias visíveis sem importar. Uma amostra por combinação, sem inferir ganho na exportação ou na CI integral. Reservas 51268721053, 51269242626, 51269586288 e 51269812964 encerradas, conta devolvida.
- Padrão local reduced apenas no diagnóstico Vite; reverter com TROFIA_BACKUP_PREPARATION=baseline. Busca por prepareBackup e TROFIA_BACKUP_PREPARATION conferiu spec, helper, piloto e testes. 78/78 focados, descoberta Vite linha 23 preservada. Sem mudança no aplicativo. Sem promoção remota.

- Preparação do backup: ci-backup-probe.cjs usa Chromium, HTML real, duas abas Diário (oculta e visível), preferências simuladas e rede bloqueada. Em PT concordante não recarregou. Ensaio anterior ao comparativo autenticado.
- Movimento: normal → reduced apenas durante a abertura; preferência de mídia devolvida antes da prévia. Uma amostra por modo, 390 px 3423 → 1412 ms; 1280 px 3457 → 1364 ms. Não é medição de exportação ou da CI. Reverter com TROFIA_BACKUP_PREPARATION=baseline.
- Repetição: node scripts/ci-retry-demo/run.cjs, Playwright local com falha induzida, 3 iniciais, 1 repetido, 2 transportados. Não aprova o resultado. Perda de reserva durante a leitura da prova impede seleção. Falta integrar com artefatos confiáveis no Actions.
- Pós-merge: ci-merge-evidence.cjs, #379, run 51062742854 tentativa 2 e checkout b2bc8b2, mesma árvore 0f6b1d50 e pais 0a33a84 e 7c166a3. Não substitui prova confiável do ambiente e dos jobs. Sem suprimir CI nem acionar Pages.
- 75/75 focados em CI, workflows e App Check. Manter a bateria vigente fora dos pilotos. Nenhum resultado simulado habilita aprovação ou alteração no produto.

### Consolidação parcial — 23/12/2026

- ci-incremental.js compara o plano vigente com o impacto acumulado no resumo, sem promover recortes. Replay 0a33a84 → 7c166a3: R5 integral. Aguardando comparação remota.
- D5 iniciada: ci-public-parity.cjs exige descoberta e resultados pelos mesmos IDs. 26/26 em cada ambiente; escopo público não justifica desligar a suíte.
- J6 iniciada: ci-run-timing.cjs --summary consolidou quatro runs do #379 em seis tentativas. União de intervalos 18.470 s; 55 s sobrepostos. Economia não comprovada.

node scripts/ci-run-timing.cjs --summary 51023761152 51023761227 51062742885 51062742854: janela 22.086 s, soma 18.525 s, união 18.470 s, jobs novos 18.426 s, três jobs transportados, tentativas posteriores 9.636 s. União inclui tempo antes do primeiro job de cada tentativa, exclui intervalos ociosos. Não deduzir economia de uma repetição parcial nem somar duração de casos paralelos como relógio. J6 requer medição integrada posterior. Busca de retirementTrial, ci-legacy-review, ci-run-timing e ci-incremental nos scripts, workflows e testes; 72/72 focados. Sem mudança no produto, publicação ou conta. Reversão: omitir --summary, manter ambas as matrizes e remover apenas a mensagem consultiva.

### Verificação local de 22/12/2026 sobre 2a01bdb

- C9 local: Pages só aceita CI automática de push verde na main interna com SHA, preserva a opção manual e separa grupos inelegíveis. Conferida cadeia build → deploy → verify-deployment. Sem publicação.
- E7 local: duas specs públicas juntas, quatro workers. 26/26 por amostra em Vite e legado com três workers e duas vezes com quatro, zero skips e flaky. Padrão anterior mantido fora da seleção dupla do workflow local.
- F1 local: obsoleteDrafts identifica candidatos de mesma origem com prova externa de cobertura. Cenários simulados; F2 continua pendente, nenhum cancelamento.
- G4 parcial: CLI --alerts gera avisos sem títulos com histórico comparável e rejeita erro global. Ainda não consome histórico automaticamente no Actions.
- J3/J4 locais: extração real por tentativa do #379 e comparação de concorrência pública. Repetições somam 9.636 s de execução, não economia. Conferir metodologia em CI_OPT_POLITICAS.

E7/J4: initial-loading e registration-progressive, Chromium em desktop e móvel, sem credenciais, --no-deps, mesmo código de produto. Playwright stats.duration (segundos, arredondados):

| Configuração | 3 workers | 4 workers | 4 workers repetição |
|---|---:|---:|---:|
| Legado | 59,825 | 51,132 | 51,295 |
| Vite | 58,850 | 51,609 | 51,182 |

Contraprova adicional com argumentos produzidos por argumentsFor no candidato: Vite 26/26, config.workers=4, 51,369 s, zero erros, skips ou flaky. Preflight sem avisos e git diff --check limpo.

Ordem: legado 3 e 4 antes da marcação explícita do runtime, Vite 4 e 3, depois Vite e legado com 4. São seis execuções de 26, não 156 casos distintos. Não mede autenticação ou o runner Windows remoto. Apenas o job público pode pedir quatro, sem mudança do limite integral. Reverter removendo TROFIA_PUBLIC_WORKERS do job. Busca de workers=2, ci-focused, superseded, ci-efficiency, ci-run-timing e workflow_run.conclusion nos workflows, testes e scripts. 69/69 testes focados. Sem modificação de produto Web/Android.

J3: node scripts/ci-run-timing.cjs 51023761152 51023761227 51062742885 51062742854. Leitura de metadados concluídos do repositório corrente, sem logs. O created_at de uma repetição pode mudar; usa-se run_started_at dela e updated_at de cada tentativa. Sem contagem de jobs pulados ou transportados. Históricos truncados invalidam o total.

| Run | Tentativas (s) | Soma de jobs novos (s) | Espera entre tentativas (s) | Jobs reaproveitados |
|---|---:|---:|---:|---:|
| 51023761152 | 27 | 23 | 0 | 0 |
| 51023761227 | 6333 + 3683 | 9977 | 612 | 2 |
| 51062742885 | 28 | 24 | 0 | 0 |
| 51062742854 | 2501 + 5953 | 8402 | 1659 | 1 |

Não confundir tempo de tentativas com faturamento ou caminho crítico; houve sobreposição entre workflows. O run 51062742885 apresenta 27 s pelo registro global e 28 s pelo endpoint da tentativa. Dados para análise, não fechamento documental do PR. Reversão dos relatórios: manter a CLI sem --alerts e omitir o leitor de runs. Nenhum alerta de desempenho modifica o resultado do gate.

### Ensaios locais de 22/12/2026 — sem promoção

Base 531a689. Busca em scripts, configurações, testes e fixtures pelos consumidores de legacy runtime, usesFrozenLegacyLoader, test.skip, cacheKey, fullDue, waves, superseded e summarize. Sem alteração em código de produto Web/Android. O recorte de CI, workflows e App Check passou 67/67. Scripts consultivos sem integração ao Actions. Reversão: manter os controles de 7c166a3; retirar helper e seus consumidores juntos.

- D3/D4: prova estática de inicialização clássica e proteção de cinco desvios modulares e do ramo de imagem. retirementTrial só sugere revisão manual. Descoberta pública 221/221 comuns, 118 skips declarados sem credenciais. Sem retirada de suíte.
- E5/E7/E9: isolamento simulado por conta, porta, diretório e fixture. Legado público 26/26 com três processos (59,825 s) e quatro (51,132 s), sem skips ou instabilidade. Periodicidade de 15/30 dias simulada, sem agendamento novo.
- F2: dupla leitura de rascunhos públicos elegíveis. Mudança de estado ou reserva impede recomendação; não cancela execuções.
- G4: formatação de alertas sanitizados a partir da mediana comparável. Testes sintéticos, sem envio de mensagens.
- H3: ensaio de custo do Chromium inclui restauração e verificação. Sem restauração real; ainda faltam amostras confiáveis.
- I2: executor local por prioridade com travas simuladas. Aguarda todos os grupos do lote e exige liberação comprovada antes do próximo. Sem execução autenticada.

E7: stats.duration em ms 59824,977 e 51132,184 (arredondado); uma amostra sequencial por configuração com --no-deps e TROFIA_PUBLIC_SMOKE=1 em initial-loading e registration-progressive. Não comparar com outra árvore como prova de ganho causal. Repetir em Vite e medir estabilidade antes de alterar o padrão de dois workers públicos.

scripts/ci-pilot.cjs: adaptador de dispatch deve declarar autenticação, reservar atomicamente recursos opacos e confirmar limpeza. Não existe provisionamento nem acesso a contas. periodic requer histórico completo verificado; agenda simulada não publica. replacement é apenas revisão: a fila pode mudar após a leitura. alerts não imprime títulos. cacheTrial usa três ou mais pares de execuções distintas de origem confiável, mesma chave; não salva executáveis. Pendentes integração segura, validação real e reversão controlada.

22/12/2026 — Piloto local sobre 7c166a3, sem ativação. B5: retrySelection pede a um adaptador independente current (reserva e evidência), list (descoberta JSON), execute (argv sem shell) e receipt (prova da repetição). Divergência antes de executar exige integral; depois de iniciar fica pendente, sem segunda execução automática. Resultado review nunca aprova merge. Faltam adaptador confiável, persistência de evidência e prova remota.

C8/C9: ci-merge-evidence.cjs compara dois commits pelo GitHub, árvore e pais ordenados, além da prova externa de jobs e ambiente. Ausência ou divergência exige integral. Pages local aceita publicação automática apenas após CI verde de push na main do próprio repositório. Mantém acionamento manual e grupo por SHA para publicações; execuções inelegíveis usam o ID do run. Validar em CI antes de adotar. Nenhum job integral suprimido. Reversão: manter fluxo vigente e reverter a guarda de Pages juntamente com qualquer gatilho periódico dependente.

CI-OPT-C/E: 46 testes unitários de CI verdes no primeiro recorte. Piloto de campos: no Chromium simulado, 36 → 28 recargas. Para reverter a concorrência pública, retirar --workers=2 preservando --no-deps e a exclusão de credenciais.

### Primeira comparação local E4/J4 — 22/12/2026

Árvore 6abea3f, Chromium desktop e móvel, somente initial-loading e registration-progressive, sem credenciais, dependências de autenticação ou novo build entre amostras. Ordem: legado 1 e 2 workers, depois Vite 1 e 2. Cada execução passou 26/26, sem skips, erros ou instabilidade reportada.

| Configuração | 1 worker (ms) | 2 workers (ms) | Redução observada |
|---|---:|---:|---:|
| Legado | 110485,333 | 63594,605 | 42,44% |
| Vite | 111906,735 | 63720,223 | 43,06% |

Soma de stats.duration: 222392,068 → 127314,828 ms (95,077 s a menos, arredondado). Uma observação por configuração, ordem fixa, possível aquecimento. Não extrapolar para jobs remotos, suíte integral, conta compartilhada ou cobrança. J4 segue parcial.

B4/J2: repeatCost em ci-smoke-report.cjs separa casos obrigatórios (incluindo preparação e grupos seriais) dos extras observados em repetição. Soma duração dos casos, não tempo de relógio. Extras não limpos ficam visíveis. Ausência de caso obrigatório, divergência de projeto, erro global ou provas incompatíveis invalidam a medição. O consumidor reconcile continua rejeitando extras; nenhuma liberação de gate. Faltam fonte confiável e avaliação remota.

O comparativo autenticado dos campos em 074fe44 passou nas quatro execuções (56 casos e quatro preparações). Combined agora é padrão local para os quatro cenários de tema; ver [medição e reversão](CI_OPT_UI_CAMPOS.md). A8 parcial: faltam outros fluxos e medidas no GitHub.

## Preparação, reutilização e segurança (A–D)

- **23/12/2026 — C8 sobre b5af7e9:** structuralProof distingue jobs verdes terminados antes da tentativa atual mesmo com ID novo (carried); rejeita IDs duplicados, ausentes ou intervalos impossíveis. Revisados ci-run-timing e consumidores de structuralProof. Prova estrutural continua sem liberar reaproveitamento ou publicação. 84/84 focados, sem consulta remota. Reversão: manter integral e desconsiderar classificação.

- **23/12/2026 — consulta de evidência:** node scripts/ci-observation-summary.cjs ID_DO_JOB legacy ou vite após conclusão. Filtra nome do job e da etapa, recusa ambiguidade e não imprime logs. 2/2 controles locais e preflight sem avisos. Reversão: omitir consulta. Não autoriza reutilização.

- **23/12/2026 — paralelo ao #381:** sobre 6b4d9f8, ci-observation-summary.cjs extrai apenas contagens de uma etapa isolada CI_OPT_OBSERVATION. Contrato conferido em ci.yml e ci-smoke-observation.cjs; teste local cobre duplicidade, matriz incorreta, contagens inconsistentes e campos privados. Sem uso de conta, autorização de gate ou alteração no PR. Pendente conferir saída remota.

- **23/12/2026 — B4/B5 local sobre b5ddb50:** reviewAttempts liga observações, inventário, relatórios originais e repetidos e recibos do adaptador a reconcile. Controle Playwright isolado (node scripts/ci-retry-demo/run.cjs): três casos iniciais, um repetido, dois preservados. Rejeitados caso verde errado de mesma contagem, observação trocada e IDs adulterados. Procedência simulada, sem autorização de gate. Consumidores revisados: ci-smoke-observation, ci-smoke-report e ci-retry-demo. Reversão: remover a ponte e manter integral.

- **23/12/2026 — B4/B5 sobre e34208c:** compareAttempts cruza duas observações com contexto externo (repositório, run, tentativas consecutivas, job test ou vite-smoke, árvore e checkout), imagem, insumos, inventário e contagens. Compatibilidade só permite comparar relatórios completos; não prova os IDs repetidos nem autoriza reaproveitamento. Incompatibilidade exige integral. Revisados consumidores de CI_OPT_OBSERVATION em ci.yml, scripts e testes. Piloto local, sem uso de conta. Reverter removendo a comparação e seu teste.

- **23/12/2026 — B4/B5 local sobre f74ca69:** ci-smoke-observation versão 2 compara o relatório com descoberta separada por configuração (--list, sem login). Distingue ausentes de não aprovados, rejeita IDs externos e erros na descoberta. Legado e Vite listaram 221 IDs iguais; controle negativo com a própria lista como relatório deixa os 221 pendentes em cada matriz. Não equivale a execução nem prova de paridade funcional. Consumidores: etapas consultivas de ci.yml e teste unitário. 81/81 focados. Sem promoção de confiança, dispensa de gates ou alteração no app. Reversão: restaurar observador anterior e seu teste.

- 23/12/2026 — observação local em CI integral: ci-smoke-observation.cjs identifica checkout, árvore, execução, imagem, Node, três locks, workflow, parâmetros públicos e relatório. Só contagens e identificadores opacos; trusted=false. A lista observada não substitui descoberta independente nem prova de procedência. Se ausente ou inválida, mantém todos os gates. Sem armazenamento de sessão, publicação ou aprovação automática. Revisados ci.yml, reporters Playwright e consumidores de smoke e de artifacts. 80/80 focados. Reverter retirando as duas etapas consultivas. Falta execução remota.

- **23/12/2026 — local sobre 3169c26:** B4/B5 — Reconstituição explícita da cobertura por ID e projeto, sem aprovar por diferença de contagens. Rejeita aprovação com erro anexado ou retry isolado. Controle Playwright local: 3 iniciais, 1 repetido, 2 preservados, sem autorizar merge.
- **23/12/2026 — local sobre 3169c26:** C8 — Recibo por job exige identidade única, run, tentativa, origem, checkout e insumos compatíveis. Não inferir estes campos do GitHub sem atestação independente. Divergência mantém integral e impede publicação. 79/79 focados. Busca por assess, reconcile e retrySelection confirmou consumidores em scripts e testes. Sem mudança nos workflows. Reversão: manter validação integral e descartar candidatos locais.

### A5/A6 — navegação em três idiomas, 22/12/2026

A5 validada localmente nesta matriz: Vite móvel 13/13, Vite desktop 13/13 (saída do processo, 1,5 min arredondado; o JSON anterior não permaneceu no diretório compartilhado), legado desktop e móvel 25/25 em 133,231 s. São 48 casos e três preparações, sem somar a medição de referência. A6 continua parcial para outros fluxos. Não confundir recortes com o gate integral.

No #379, execução 51023761227, tentativa 2, 220/221 Vite: a aba Semana em português no móvel parou em splash-hide na recarga usada para preparar o idioma (artefato 17547305377). Não se comprovou causa exclusiva. A matriz de quatro abas × três idiomas agora define appLang no documento principal antes da navegação e confere a preferência, o texto exato de Diário e o nome acessível da aba. A sessão restaurada prioriza o idioma local (i18n.js e src/App.jsx). O contrato de app-header-navigation.js fornece o texto e o nome do botão. Não se alteraram a sessão compartilhada, os limites nem os fluxos dedicados de troca de idioma e persistência. Reversão: restaurar setAppLanguage após openApp apenas nessa matriz.

Vite móvel, mesma árvore de produto: em 69a727a e depois da alteração local, 12 casos + preparação passaram em cada execução, sem skips ou instabilidade reportada. Duração total 153533,057 → 98491,300 ms (−35,85%); soma dos 12 casos 110859 → 55378 ms (−50,05%). Uma amostra por modo, não representa a CI inteira. Foram eliminadas 12 chamadas de recarga por projeto e configuração nessa matriz. A comprovação remota continua pendente.

- No diagnóstico de backup, sem TROFIA_BACKUP_PREPARATION o Vite usa reduced e o legado mantém abertura e recarga. Com normal, só se pula a recarga quando appLang, idioma da conta e aba Diário visível concordam em PT. Com reduced aplica-se a mesma regra mais movimento reduzido antes da abertura. Erros de leitura não são ocultados. Medir preparationMs e preparationReloads separadamente do tempo de prévia. Conservar storageState isolado por contexto, IndexedDB da preparação já existente e o gate de erros. Não compartilhar contexto gravável, não copiar sessões entre contas ou ambientes. Não usar em troca de idioma, restauração, transições, inicialização real ou provas de movimento. A/B autenticado concluído, em série, mesma árvore, conta de teste e dispositivo, exportação sem importar.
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

- 24/12/2026 — Piloto local sobre b78306f. ci-efficiency.cjs --rank recebe um snapshot atual e históricos opcionais; IDs opacos, sem aprovação, comparação somente com inventário equivalente e cinco amostras limpas distintas para a mediana. Em 51455436224, artefatos 17717177604 e 17720278363: 221 IDs por configuração reconciliados com --list, 211 limpos no legado e 221 no Vite. desktop-diary.visual.spec.js:236 somou 318.693 ms de casos (não tempo de relógio ou economia). Sem série suficiente para declarar regressão.
- 24/12/2026 — Diário: teste offline scripts/ci-device-probe/playwright.config.js confirmou em três larguras que os perfis preservam ponteiro, identificação e escala distintos (1 e 2,75); maxTouchPoints isolado não discrimina. Manter ambos. TROFIA_DIARY_LAYOUT_MODE=by-theme opcional em ci-preparation.cjs reduz chamadas de setTheme de seis para duas por execução, preservando larguras, temas e estados. Padrão baseline até comparação autenticada em série nos dois ambientes, inclusive restauração dos dados e estabilidade após redimensionar.

- 24/12/2026 — J: após #382, diagnóstico local de logs sem identificação de etapa no gh. Leitura alternativa da API limitada ao job e intervalo de uma etapa de observação bem-sucedida, uma linha válida e apenas contagens, sem aprovar CI. Três testes passaram. Jobs 159007424338 e 159033263304: legado 211 limpos e 10 pendentes; Vite 221 limpos, zero ausentes. Não registra logs brutos no repositório. Integração pendente.

- **23/12/2026 — paralelo ao #381, sobre 7d7a5dc:** app-check-global-setup verifica presença do identificador e token antes de reservar a conta, em resposta à reserva sem configuração 51203363417. Troca de token permanece após a reserva, com liberação se falhar. Busca por coordinateAuthenticatedSuite, readCiAppCheckConfig e app-check-global-setup nos testes, helpers e scripts; conferidos Playwright legado, Vite e cutover. 100/100 focados incluindo coordenador e cenários isolados sem rede (público, configuração incompleta, sucesso e erro). Sem alteração nos serviços ou app. Reversão: restaurar ordem anterior no setup.

- **23/12/2026 — G4, controle negativo em 6411716:** --list real de cada configuração identificou 221 pendentes e zero limpos, mas permitia criar histórico sem execução. fromObservation agora rejeita linha sem tentativa; descoberta permanece disponível para o inventário. Busca por fromObservation e suiteSources em scripts e testes. Sem uso de conta ou mudança na CI em curso.

- **23/12/2026 — G4/B4 sobre 480f1c4:** suiteSources diferencia alterações versionadas de asserções, fixtures, scripts, configurações Playwright e package.json mesmo com IDs idênticos. Comparação conservadora: sem esse campo (inclusive observações do #381) não combinar históricos nem tentativas; leitura de contagens continua disponível. Não atesta alterações locais fora do Git. Busca por fromObservation, suiteDigest e ci-smoke-observation; 85/85 focados. Sem alterar o PR. Reversão segura: manter validação integral e não agregar históricos.

- **23/12/2026 — G4 sobre dfd75a7:** fromObservation separa históricos por runtime, workflow, inventário, dependências, ambiente e parâmetros do build. Recusa relatórios incompletos. Controle sintético com cinco amostras do legado: a regressão sinaliza no legado, não no Vite com o mesmo ID. Busca por ci-efficiency em ci-pilot e unitários; 85/85 focados. Adaptador local sem persistência automática, não aprova gates. Reversão: não consumir o adaptador.

CI-OPT-C, 22/12: busca de Criar conta, Create account, Crear cuenta, registration-birth-date-trigger, campo de email e backup nos smoke de ca19c17 e na base local. O seletor de data de nascimento e app-orchestration complementam os três consumidores de login do #367. Backup-modal também aciona restauração (restoreFullAccountBackup), portanto não é só apresentação. Nos caminhos críticos mapeados a lista serve exclusivamente para priorizar diagnóstico. O modo full prevalece inclusive quando há outros arquivos no diff; a matriz cutover é separada. 31 testes CI-OPT aprovados.

- fullDue: milissegundos UTC desde a última integral verde aplicável, 30 dias ou 15 quando houver ao menos 10 merges técnicos nos 15 dias anteriores (limiar piloto). Incidente, release, risco crítico ou evidência ausente exigem integral. Não há agendamento ativo. Checar histórico confiável e não contar tentativas vermelhas.
- batch: apenas grupos prontos, membros seriais indivisíveis, primeiro afetados, depois mais falhas e maior duração. Até quatro grupos, no máximo um compartilhado por lote. Não substitui lock global. Testar inicialmente 1 e 2 workers independentes; 3 e 4 só após verificar colisões, consumo e duração. Nenhuma conta adicional provisionada.
- superseded: recomenda retirar apenas execução pública ainda na fila, em rascunho interno da mesma origem, PR, branch e workflow, coberta por execução posterior e sem lock ou limpeza pendente. Nunca cancela nada. Revalidar estados e identidade imediatamente antes de qualquer ação futura.
- cacheKey: npm já usa cache nos dois jobs Windows; Chromium é instalado em ambos. Avaliar downloads versus custo de restauração. Separar repositório, nível de confiança, OS, arquitetura, Node, npm, Playwright, revisão do browser e digests de locks e instalação. Não armazenar node_modules, .auth, perfis, tokens, relatórios ou artefatos executáveis de origem não confiável. Preservar npm ci e postinstall. Nunca promover cache de PR para publicação.
- `node scripts/ci-efficiency.cjs --snapshot atual.json` emite apenas JSON v1: runId positivo do GitHub (não a tentativa), endedAt, environment, suiteDigest e casos com ID opaco, duração e classe. Entrada local: esses quatro metadados, queuedAt e startedAt (tempos em ms UTC) e report Playwright em memória após leitura. Não guardar relatórios brutos nem versionar entradas. Sem escrita automática.
- `node scripts/ci-efficiency.cjs atual.json anterior.json ...` aceita apenas snapshots como histórico. Um adaptador confiável ainda deverá derivar e conferir os dois digests de 64 hex: ambiente (runner, navegador, versões, modo e concorrência) e conteúdo da suíte (incluindo configuração, fixtures, helpers e parâmetros). Não inferir equivalência pelo nome do caso. Digest declarado não prova procedência; uma alteração da suíte inteira reinicia a base comparável.
- Fornecer primeiro a tentativa de referência: vale a primeira amostra válida por execução e instante final; descartar a execução atual, término posterior à entrada na fila, registros incompatíveis ou com IDs internos repetidos. Erro global impede snapshot e alerta. Apenas casos limpos entram na mediana (mínimo cinco); sinal informativo se aumento ≥1 s e ≥50%. Instabilidade e falha contam como antecedentes; skips não entram na mediana. Soma dos casos não é relógio nem faturamento. savingsMs continua nulo até comparação controlada.

## Validação e reversão

22/12/2026 — G/J: 38/38 testes locais ci-*.test.js, incluindo histórico sintético, limiar, privacidade, duplicatas e divergências. Sem coleta remota ou alteração dos gates. Para voltar à leitura sem histórico, omitir os snapshots. Próximo passo: validar procedência e comparabilidade com base integrada antes de alimentar a análise.

22/12/2026 — waves em ci-operations.cjs: simula dependências por IDs de grupo e recursos exclusivos opacos (conta, porta, diretório e fixture quando aplicáveis). Só planeja grupos habilitados e assume sucesso das ondas anteriores. Recursos ausentes, ciclo, grupo desconhecido ou indisponível invalidam o plano, sem aproveitar resultados parciais. O executor futuro deve verificar o estado real, travas e sucesso antes de iniciar cada lote. Não usar como autorização de concorrência. 36 testes CI-OPT locais, incluindo auditoria de descoberta em CI_OPT_LEGADO.md. Nenhuma execução autenticada.

22/12/2026 — CI-OPT-B: leitura em memória do JSON do artefato 17483467170 da tentativa 1 de 50892827732. Conferidos SHA e digest do arquivo com metadados do provedor. Playwright 1.61.1, Vite em 5e2da51: 209 IDs coincidem com a descoberta; três falhas e preparação selecionadas, mesmos quatro IDs do recorte local verde. A soma de duração original desses casos foi 62.612 ms de 2.407.638 ms, não uma estimativa de economia. O ensaio simulou a confirmação de ambiente, portanto não atesta equivalência entre CI e máquina local.

reconcile só propõe revisão após recalcular obrigações e conferir dois relatórios de tentativas consecutivas do mesmo run pelo adaptador externo. Ausência, extra, retry, skip ou erro global na repetição exigem integral. Mudança de código invalida esse caminho. A evidência de falha anterior permanece. Ainda falta fornecer inventário, impressão do ambiente e recibos de fonte confiável na CI; nenhum artefato de PR pode liberar checks.

22/12/2026 — CI-OPT-J: timing recebe pares run/jobs completos por tentativa em ordem. A primeira começa em created_at; as seguintes em run_started_at. Intervalos anteriores copiados com novos IDs só são descartados se houver sucesso idêntico já observado. Skips não contam como execução. beforeFirstJobMs é atraso inicial, não necessariamente espera pelo lock. activeMs mede união de intervalos; jobMs é soma bruta, não faturamento. Em dados inconsistentes, não publicar métricas.

| Run | Primeira | Repetição | Jobs executados / reaproveitados na segunda | Intervalo excluído |
|---|---:|---:|---:|---:|
| 50892827732 | 1h09min30s | 40min15s | 2 / 2 | 2h06min56s |
| 50908320637 | 1h46min50s | 58min07s | 1 / 1 | 51min35s |

30 testes locais CI-OPT aprovados. Ativação e comparação controlada pendentes. Remover o uso dos módulos consultivos não altera os gates.

22/12/2026 — CI-OPT-B: preview em scripts/ci-smoke-selection.cjs recebe uma listagem JSON independente, relatório, evidência, inventário e adaptador de descoberta. Constrói um filtro literal com projeto, arquivo, hierarquia e título; passar como argumentos sem shell. Só recomenda os IDs quando uma segunda listagem devolve exatamente os mesmos IDs e títulos esperados, incluindo dependências. Erros, divergência, resultados já executados na listagem ou expressão acima de 7000 caracteres exigem integral. Não registrar filtros ou listas brutas. Não usar como autorização de merge.

Ensaio de seleção, não de tempo: Playwright --list --reporter=json em 5e2da51, legado e Vite separadamente. Inventário real, resultados sintéticos: desktop I4-A:34 e Metrics ChoiceField:38, mobile I8-A:106 marcados como falha; demais simulados verdes, dependência auth-setup explícita. Em cada matriz, 4 IDs selecionados de 209. Não é replay dos skips reais do legado. O recorte não pressupõe equivalência entre plataformas. 25 testes locais verdes. Antes de ativar, validar procedência externa, capturar grafo independente e skips reais, isolar artefatos e comprovar equivalência da execução final. Nenhuma mudança nos workflows.

22/12/2026 — Revisão local posterior aos 22 testes iniciais: 23 testes CI-OPT. Em relação ao #367 (5e2da51), preservar no Diário o I4-A e também os consumidores do botão open-log-sheet (choice-field, numeric-field e temporal-field). Despensa preserva app.smoke e generic-dialog além dos quatro do #367. A classificação de módulo continua R3, mas mais de oito specs distintas no conjunto exigem modo full (Diário: 11; Despensa isolada: 6). A lista é diagnóstica, não um filtro em modo full. Cutover pertence a outra configuração; a referência ao botão na matriz precisa ser avaliada separadamente antes de promover. Caminhos desconhecidos continuam integrais. Nenhuma economia de tempo inferida.

22 testes locais de ci-*.test.js, incluindo dados fictícios e navegador simulado. Não há prova de ganho real. Antes da promoção: integrar após estabilização, confrontar relatórios reais sanitizados, testar ausência de seleção indevida e preservar checks integrais, revisão do legado e isolamento. Para voltar à preparação original, não definir a variável. Nenhum módulo consultivo foi ligado ao GitHub Actions.

### [CI-OPT-B5-SESSION] - 28/12/2026, integrado em #408

- **Integração:** #408 em 9aabfff às 15:46:28 UTC de 28/12/2026. SHA bb39102 sobre a37d0cb: preflight 52313267418 verde em 27 s e CI 52313267359 verde na primeira tentativa em 1 h 27 min 27 s. Checkout 45496a5, árvore 4f399a6. Legado 211 aprovados e 10 pulos (35,1 min), Vite 221/221 (47,1 min), CSP e integral verdes. Controle remoto de sessão aprovado; ensaio entre processos 219 preservados e 2 repetidos sem aprovação por soma. Sem falha real recuperada nesta execução. Árvore da main idêntica à testada. Main 52329404208 verde na primeira tentativa em 1 h 30 min 36 s (legado 211 aprovados e 10 pulos em 34,8 min, Vite 221/221 em 51,4 min, CSP e integral verdes). Preflight 52329404180 verde em 30 s. CI_OPT_INTEGRATION_FALLBACK scope: mudança na infraestrutura. Comparação dos artefatos e jobs: 221 IDs pareados, 211 limpos em comum e dez pulos modulares conferidos. Dos 94 candidatos com posições de asserção coincidentes, 32 diretos e 62 indiretos, 969.202 ms acumulados no legado; não é economia medida. B5 permanece em observação. Pages 52345709857 e advisory 52345709961 verdes. O advisory informou pr-legacy-log-read (unknown): sem prova remota de equivalência.


- **E5, 28/12/2026:** Ensaio 52310620107 em 1b174ef: as duas preparações e a verificação de identidades passaram, Vite 4/4; no legado serial 4/4 falharam em 90 s por caso ao clicar em Metas com um div interceptando eventos. Sem etapa paralela, sem CI_OPT_AB ou medição válida. openTab (nutrition-tracker-controller.js) agenda o tutorial após leitura assíncrona + 120 ms e tutorial-overlay.js cria um bloqueador. Mecanismo reproduzido offline, sem prova de que era a camada remota. Handler restrito a metrics-choice-field: dispensar apenas tutorial visível pelo botão exato PT/EN/ES, sem forçar Metas, ignorar camada desconhecida ou mudar limites. scripts/ci-metrics-first-visit.cjs: 10/10 controles offline em 390/1280, inclusive bloqueio desconhecido preservado. Descoberta em cada ambiente: 4 casos + setup. Rastreado consumo em ci-auth-benchmark, ci-auth-lanes, ci-field-batch, ci-impact e helpers. Sem mudança no aplicativo. Repetir piloto curto após integração; E5 aberto.

- **Complemento E8 (28/12):** após #407 (a37d0cb), conferidos schedule, decide, partialRetry, ci-cadence, consumidores do workflow e testes. O cron 52287715894 em 4495c87 avisou revisão. A reanálise com dados de 52252729457 e 52215116448 disponíveis após o evento devolveu recent, sem isolar a causa original. CI_OPT_PERIODIC agora distingue fase e exceção sem registrar dados da API, mantendo revisão em erro. Sem mudar cadência ou permissões. 1.948 unitários verdes, 187 focados. E8 pendente de prova remota.

- **28/12/2026:** base sincronizada com #406 (1b174ef) em 3d8fe14. Controle remoto preparado no job legado da integral de PRs que alterem o contrato, antes da sessão real e sem segredos do aplicativo. O diff acumulado seleciona os ensaios de 219+2 e a contraprova entre processos, sem acréscimo na main ou em PRs alheios ao contrato. Erro de controle bloqueia a integral. Busca por session_contract, steps.chromium, steps.smoke e consumidores de nomes dos jobs. 1.947 unitários, incluindo 186 focados, verdes. Não comprova recuperação em conta autenticada.

A regra local substitui o diagnóstico puro do #406 apenas na espera inicial instrumentada. Inclui RV-36, preparação inicial de refeições e os dois fluxos de medições. Não cobre leituras após gravação, troca de tema, restauração nem espera de sessão após reload. Falhas sem confirmação do encerramento, erro crítico, diagnóstico incompatível ou falha repetida bloqueiam. O prazo é o de TestInfo no início da espera; a comparação remove ANSI e considera a primeira linha, pois Playwright acrescenta trechos de código. Não aumenta os prazos. O resultado recuperado segue visível como instável; não é aprovação limpa para reuso entre SHAs.

Contraprova separada: ci-session-resume.yml, acionamento manual pelo proprietário na main, runtime e ID do artefato da tentativa 1 falha de push da mesma main em até 24 h. Mesma fila, checkout, ambiente, dependências, inventário, relatório e limites de seleção; reexecutar preparação e casos elegíveis, conferir IDs exatos. Sem aprovação, publicação ou substituição de CI. Divergência, caso não elegível ou falha de setup: recusar. Não reutiliza credenciais de artefatos. Testar com node scripts/ci-session-controls.cjs e node scripts/ci-retry-demo/run.cjs. Para reverter, restaurar a política anterior e remover o workflow de contraprova.

### CI-OPT-E5-ISOLAMENTO - Contrato local de QA em 29/12/2026

O piloto permanece inativo. Sem pin, arquivo ou emissor disponível antes do setup, focused usa runDraft serial com a primária e sem CI_OPT_LANES. Benchmark explícito, inclusive full, recusa a ausência. Referência adulterada, prova negativa ou inválida e falha após início interrompem a execução, sem repetir em série. Manter TROFIA_AUTH_PARALLEL inativo e a integral serial na primária.

**Leitor local.** O executor real usa exclusivamente scripts/ci-auth-evidence.cjs. O SHA-256 dos bytes de RUNNER_TEMP/trofia-e5-reference.json deve vir de configuração protegida independente do checkout (TROFIA_E5_REFERENCE_SHA256). Manifesto JSON version 1 com publicKey PEM Ed25519 e registros primary e secondary com emailHash (email aparado em minúsculas), uidHash e fixtures, todos os resumos em SHA-256 hexadecimal minúsculo. As chaves de fixtures são profile, metrics, backup, mealTemplates, pantry, language, tutorials e diary. A referência precisa cobrir o escopo completo antes da aprovação.

O leitor envia uma linha JSON por conexão ao pipe local trofia-e5-<run>-<attempt> no Windows ou socket de mesmo nome com extensão .sock em RUNNER_TEMP. Desafio com reference, run, attempt, sha, account, phase e nonce novo. Fases before, primary-ready, prepared, between (serial) e after. Resposta JSON até EOF em até 5 s e 16 KiB, com payload textual UTF-8 assinado e signature base64. O payload repete o desafio e inclui emailHash, uidHash, current com os resumos atuais e os indicadores booleanos profileReady, metricsReady, sessionReady, backupReady e restored. A chave privada e a leitura das contas ficam fora do processo e do checkout. O emissor deve ler o estado a cada desafio. Não existe emissor real provisionado nesta entrega. Sem referência comprovada ou emissor, a secundária segue desativada.

Em simulação, parallel recebe no sexto argumento um leitor por conta e fase. As duas contas exigem identidades distintas, correspondência com as sessões emitidas, sessão e perfil aptos, período de métricas utilizável, pré-condições de backup e restauração confirmada. Comparar referências confiáveis independentes com o estado corrente de perfil, métricas, backup, mealTemplates, despensa, idioma, tutoriais e diário. Conferir antes do login, após cada preparação, entre os projetos seriais e ao terminar, inclusive em erro, depois que os dois processos paralelos terminarem. Divergência invalida a medição. O observador interno exige restored verdadeiro. Nenhum valor privado vai para o resumo.

Para futura avaliação autorizada, exigir fonte independente de leitura e referência íntegra anterior às mutações, cobrindo também ausência de chaves e datas afetadas. Não usar como referência o estado desconhecido após 52347965376. A verificação não repara dados. O [histórico QA](../historico/2026-12-29-trofia-qa.md) detalha os limites da evidência.

**Distribuição proposta ao Principal.** Paralelizar preflight, unitários e matriz pública entre PRs em runners independentes, sem segredos de conta. Serializar todo uso autenticado no grupo global nutrition-authenticated-suite, inclusive reservas locais pelo coordenador. Não particionar o grupo por PR. Mesmo após qualificação futura, manter as duas contas sob uma única reserva durante todo o par, com portas, sessões e saídas distintas. Distribuição simultânea de contas entre PRs exigiria primeiro um coordenador comum com reservas exclusivas por conta e aquisição conjunta para o par, quarentena após falha e restauração verificada antes da reutilização. Sem mudança de workflow nesta entrega.
