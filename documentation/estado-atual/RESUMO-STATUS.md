# Resumo de status do Trofia

### [AUTH-EMAIL-1221] - Verificação após login e cadastro

01/01/2027 — Chat: Trofia-Principal. Reconciliação de f25c1d2d com 4f38783c: preservadas as duas origens no resumo e histórico. Passaram 142 verificações focadas e 26 de contrato de armazenamento, build Vite (16 arquivos) e preflight sem avisos. Recorte público com Firebase simulado: 4/4 clássico e 4/4 Vite. Ainda sem prova de entrega, integração remota ou distribuição.

29/12/2026 — Reconciliação local de bddc71c sobre 30d706e. Preservados os dois históricos nos conflitos de inserção; sem conflito de código. Conferidos envio explícito, restauração neutra, erro do provedor, reenvio sem cadastro e bloqueio de acesso em login-screen, verify-email-screen, app.js, src/App.jsx, adaptadores REST/SDK e consumidores de teste. Passaram 88/88 unitários de login, verificação, entrada, perfil e recuperação; preflight sem avisos. O aceite do pedido não comprova chegada à caixa postal. Revalidar os fluxos simulados nos dois carregadores após a integração com #415; pendentes CI, prova de recebimento/link em caixa controlada e distribuição Web/Android. Nenhuma mensagem real enviada.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** permitir verificar a conta existente sem afirmar entrega de e-mail não comprovada.
- **O que se planeja fazer:** solicitar verificação no login explícito pendente, distinguir aceitação de erro, proteger contra envios duplicados e testar os dois carregadores. Sem alteração de infraestrutura.
- **Recursos/arquivos principais envolvidos:** login-screen.js, verify-email-screen.js, hosts legado e Vite, Firebase Auth.
- **O que foi feito:** login explícito pendente solicita o link; sessão restaurada não envia. Reenvio isolado do perfil, com mensagens de aceitação, limitação e erro. 1.685/1.685 unitários (46 de login/verificação), 4/4 Playwright legado e 4/4 Vite (desktop e mobile, Firebase simulado), build Vite com 16 arquivos permitidos e preflight sem avisos. CI, distribuição e entrega real pendentes.

### [W00] - Planejamento do Trofia para Wear OS

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/01/2027.
- **Data de conclusão:** 01/01/2027.
- **Propósito:** organizar um complemento do Android para registros rápidos, sem criar um bloqueio para Web ou celular.
- **O que se planeja fazer:** documentar W01–W10 e seus critérios antes de qualquer implementação.
- **Recursos/arquivos principais envolvidos:** [roteiro](WEAR_OS_ROADMAP.md), [arquitetura](WEAR_OS_ARQUITETURA.md), [funcionalidades](WEAR_OS_FUNCIONALIDADES.md), [validação](WEAR_OS_VALIDACAO.md) e [painel](WEAR_OS_STATUS.md).
- **O que foi feito:** plano separado das 39 posições gerais, com água como primeiro fluxo completo. Só documentação; W01–W10 dependem de autorização de desenvolvimento.
- **Alinhamento:** planejamento integrado no #427 (64b70f8a). Preflights do PR e da main aprovados, sem prova de produto. As dez etapas técnicas permanecem não iniciadas.

### [W01] - Wear OS: Viabilidade e decisões

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Validar a experiência mais útil antes de assumir custos de uma nova plataforma.
- **O que se planeja fazer:** Inventariar o fluxo de água e o ciclo de sessão. Mapear o que funciona com celular bloqueado, processo encerrado, app interrompido à força ou sem conexão. Definir o limite aceitável para a sincronização.
- **Recursos/arquivos principais envolvidos:** Diário, C14, C26-B e ciclo de vida Android.

### [W02] - Wear OS: Interface circular e base nativa

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Garantir que um registro rápido não exija navegar pelo aplicativo inteiro.
- **O que se planeja fazer:** Prototipar cartão e tela de água, simular confirmação, erro e desfazer. Aprovar as telas antes de criar o módulo nativo isolado e a navegação mínima.
- **Recursos/arquivos principais envolvidos:** Compose for Wear OS, recursos visuais e Gradle propostos.

### [W03] - Wear OS: Vínculo seguro com o Android

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Associar o relógio à sessão correta sem copiar credenciais.
- **O que se planeja fazer:** Negociar versões e capacidades, vincular a instalação após confirmação no celular, reconhecer indisponibilidade e revogar o vínculo ao trocar de conta.
- **Recursos/arquivos principais envolvidos:** Data Layer, sessão Android e contrato de vínculo propostos.

### [W04] - Wear OS: Fila offline e reconciliação

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Não perder nem duplicar registros após uma desconexão.
- **O que se planeja fazer:** Persistir uma operação por toque, confirmar por identificador, distinguir recebimento de gravação e reconciliar desfazer, conflitos, horários e mudanças de dia.
- **Recursos/arquivos principais envolvidos:** Fila local proposta, DailyEntryModel e persistência diária.

### [W05] - Wear OS: Hidratação e desfazer

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Entregar o primeiro fluxo completo que vale usar no pulso.
- **O que se planeja fazer:** Registrar água por três volumes favoritos ou quantidade ajustável, mostrar progresso, confirmar localmente e desfazer só o último lançamento próprio.
- **Recursos/arquivos principais envolvidos:** Água, meta e volumes do Diário; cartão de hidratação em protótipo.

### [W06] - Wear OS: Resumo nutricional

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Permitir uma consulta em segundos, sem replicar cálculos no relógio.
- **O que se planeja fazer:** Exibir calorias, proteínas, carboidratos, gorduras e água com metas, data e última sincronização; distinguir valor ausente de zero.
- **Recursos/arquivos principais envolvidos:** Totais do Diário, metas e resumo local proposto.

### [W07] - Wear OS: Cartões, mostrador e lembretes

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Usar o Trofia sem procurar o aplicativo na lista do relógio.
- **O que se planeja fazer:** Disponibilizar cartões de água e nutrição, indicador opcional no mostrador e ações seguras nos lembretes. Finalizar a validação da primeira versão.
- **Recursos/arquivos principais envolvidos:** Tiles, complicações, C26-B e validação física.

### [W08] - Wear OS: Atalhos personalizados

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Poupar digitação de registros frequentes com escolhas já cadastradas.
- **O que se planeja fazer:** Entregar em ordem: suplementos, favoritos e refeições predefinidas, depois peso. Revisar quantidade, unidade, horário e destino antes de salvar.
- **Recursos/arquivos principais envolvidos:** Despensa, modelos, histórico de peso e preferências do celular.

### [W09] - Wear OS: Descrição alimentar por voz

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Reduzir o esforço de registrar uma refeição não predefinida.
- **O que se planeja fazer:** Avaliar reconhecimento de fala, revisão do texto e estimativa pelo serviço existente no celular. Exigir confirmação da composição antes do registro.
- **Recursos/arquivos principais envolvidos:** Reconhecimento de fala a avaliar, descrição de pratos e controles C14.

### [W10] - Wear OS: Saúde e atividade

- **Status:** não iniciado — **Chat:** Trofia-Principal (coordenação).
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** Integrar outras fontes sem contar duas vezes o mesmo evento.
- **O que se planeja fazer:** Avaliar Health Connect no celular, inclusive dados disponibilizados pelo Samsung Health. Começar por leitura autorizada e mapear origem, revogação e deduplicação.
- **Recursos/arquivos principais envolvidos:** C18, Health Connect, fontes Samsung e N08.

### [CI-OPT-FAST] - Recortes de apresentação, paralelismo público e proteção do Diário

- **Resultado #425 (01/01/2027) — Chat: Trofia-Principal.** Após recusas de identidade em 770e393 e falha de restauração em 88510b7, a proteção dos seis fluxos em 2778b85 prepara um escritor antes das mutações e confirma o estado em outra sessão. Autorizado o reuso da conta primária descartável. Sem prova de recuperação histórica. Recortes autenticados verdes: 12 cenários por ambiente, além das preparações.
- **Integração:** CI 53149098320 integral aprovada, merge 0891e5a. A main 53160348196 reutilizou a prova do PR em 3 min 03 s sem repetir as duas baterias. Pages 53160705871 verde. Tempo decorrido: 41 h 08 min 37 s. Minutos de CI do PR: 255 min 12 s (leve: 1 min 24 s; pesado: 253 min 48 s).

**Etapas anteriores (situação em cada data):**

- **31/12 — após RV-40:** integração local de 5a257f3; inventários e simulação de C8 conferidos. Prioridade da janela autenticada para C26-B #329; FAST segue isolado, sem envio ou ativação nessa etapa.

- **31/12 — C8 local:** reprodução do #421 com os registros das três tentativas selecionou integração curta, não economia observada. O run 52967993450 já iniciado não muda. Pendentes recorte D2, prova remota do pacote e conferência pós-merge.

- **C8 ampliado (31/12, em andamento):** rastrear jobs preservados em reexecuções do mesmo run, validar origem, ambiente e inventário, permitir integração curta em mudanças técnicas com dupla integral e testemunhas independentes preservadas da base. Planejados testes de recusa, reprodução sanitizada do #421 e validação remota. Sem desligar Pages, alterar o gate inicial ou concorrer com RV-40.

- **31/12 — atualização E8:** agendamento 52953709263 verde em 19 s, recent em verify-jobs sem exceção; dispensou a bateria redundante e não publicou Pages. Comprovado o ramo de validação recente, não a execução por prazo vencido.

- **31/12 — candidato local:** 234/234 contratos, preflight sem avisos. D2 confere dois dias antes da escrita, usa o leitor inicial para restaurar e verifica em nova sessão. C8 cobre CSS com telas conhecidas; D4 inclui adaptador do Diário isolado; D5 confere metadados e sinais específicos; E5 recusa mistura de origens no ensaio sintético. Sem secundária, sem prova autenticada da alteração e sem fechamento remoto. E8 ainda sem run de 31/12 na consulta.

- **Plano ampliado em 31/12:** em andamento B5 (preservar os dois dias, preparar a restauração antes de escrever e confirmar em contexto independente), C8 (reuso em lotes de apresentação), D4/D5 (mínimo e auditoria de diferenças), E5 (isolamento offline, sem secundária). E8 aguarda evidência agendada. Integração e prova remota ainda não iniciadas.
- **Coordenação Android (31/12):** solicitada à UIUX a confirmação do escopo final de interação e usabilidade. Planejados integração verde dessas alterações, sincronização de #329, um único candidato AAB com os dois conjuntos e prova física da C26-B antes do merge de notificações. Sem build nesta etapa.

- **Complemento B5 (31/12, em andamento):** contador de recusas explícitas adicionado localmente, 228/228 contratos offline e preflight verdes, sem mudança dos gates. Após o bloqueio no Diário desktop de #421 (52860259374), o usuário autorizou reutilizar a primária sem garantia de recuperação dos dois dias. Janela devolvida à UIUX para prova isolada; restauração histórica não comprovada.

- **Complemento planejado (30/12):** reconhecer lotes visuais com entradas pareadas na revisão e na main, somente com prova integral dupla da mesma árvore e sem reduzir o primeiro gate. Validar regressões e exclusões localmente e depois no remoto.

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/12/2026.
- **Data de conclusão:** 01/01/2027.
- **Propósito:** reduzir espera sem sacrificar os fluxos específicos do carregador clássico.
- **O que se planeja fazer:** restringir o draft de CSS a recorte público, paralelizar trabalhos sem conta, proteger os ramos de IA no mínimo, ampliar a seleção delimitada e validar inventário, contratos e retornos à integral antes de integração.
- **Recursos/arquivos principais envolvidos:** ci-incremental, ci-focused, ci-legacy-minimum, ci-main-integration, testes de CI e documentação operacional.
- **O que foi feito:** seleção pública sem conta para drafts de título/cor e CSS delimitados, dois workers totais, mínimo com 27 entradas para incluir os seis cenários de transporte nas duas telas. 227/227 contratos e build local verdes. Piloto de quatro workers rejeitado.
- **Contraprova:** após 115/116 na base, #421 corrigido em 014dd43 com os oito arquivos técnicos FAST passou 2/2 na abertura móvel clássica e 116/116 no recorte público simultâneo.
- **Alinhamento:** positivo para este lote. A integração curta foi observada; a secundária segue inativa e o mínimo clássico não substitui a matriz completa em mudanças de infraestrutura.

### [CI-OPT-1230] - Redução do legado, reuso e isolamento autenticado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Pós-merge:** 30/12/2026 — #422 integrado em 3e55858. Main 52810104030 verde em 93 min 24 s (legado 211 aprovados e 10 pulos, Vite 221/221, CSP, sem repetições internas), preflight 52810104077, Pages 52826300600 e advisory 52826300636 verdes. Reuso recusado por escopo de infraestrutura. PR/main sem divergências detectadas: 198 coincidências e 22 sem prova no clássico, 220 coincidências no Vite. Entre ambientes: 188 diretas, 12 adicionais no controle de espera, 10 divergentes e 10 sem prova. Não autoriza retirar todo o legado nem ativar a secundária.
- **Alinhamento:** pacote integrado; impacto operacional ainda não medido. Permanecem 47/53, sem fechar itens por simulação.
- **Propósito:** evitar validações redundantes sem perder cobertura.
- **O que se planeja fazer:** D4/D5: identificar mais alterações elegíveis ao legado mínimo mantendo Vite integral; C8: permitir reuso verificável de árvores equivalentes em mais recortes; E5: preparar isolamento e evidências para paralelismo sem acessar a secundária. Depois testar controles negativos, revisar consumidores e medir em CI coordenada.
- **Recursos/arquivos principais envolvidos:** scripts de seleção, integração e sessões; testes de contrato, documentação CI-OPT.
- **O que foi feito:** #422 integrado em 3e55858, 225/225 locais, preflight 52792836298 e CI integral 52792836194 verdes. Auditoria de 52741085420 encontrou as dez divergências no mínimo e as dez lacunas nos pulos revisados. Reuso ampliado sob prova e identidade de sessão unificada. Sem ativação da secundária, retirada integral ou economia confirmada.

### [CI-OPT-PARALELO] - Verificações em paralelo fora da conta

- **30/12/2026 — #415:** integrado em 1486913, árvore b557411 idêntica ao candidato e58f183. Preflight 52724899319 e integral 52724899359 verdes: legado 211 aprovados e 10 pulos, Vite 221/221 e CSP; sem repetição interna. Functions e unitários/Worker simultâneos por 82 s, sem prova de economia líquida. Métricas do pacote único desde d38cf78 (quatro execuções pesadas e três leves, não somar entre subfatias). O PR de infraestrutura não exerceu a matriz mínima nem a segunda conta.
- **Pós-merge:** main 52741085420 (211 + 10 pulos no clássico, 221/221 no Vite e CSP, sem repetições internas), preflight 52741085542 e Pages 52756327305 aprovados. Fora das métricas do PR. A análise 52756327310 confirmou a mesma coorte entre PR e main: 188 coincidências diretas, 12 adicionais no controle de espera, 10 divergências e 10 sem prova entre ambientes. Nenhum caso mudou de grupo. Não autoriza retirar todo o legado nem comprova reuso, recuperação B5 ou paralelismo entre contas.

- **30/12/2026 — #415:** logout mobile clássico autenticado 2/2 em 47,8 s com preparação (e24e319, lease 52724215475 encerrado); #419 só documentação, integrado em 802e96a. Corrigida descoberta mínima via CLI: exportar pattern antes de prepare evita retorno indevido à integral por dependência circular. Conferidos consumidores em ci-smoke-observation, workflow e testes. Recorte CI e workflows 210/210 incluindo processo real. Resultado remoto abaixo. Sem uso da conta secundária.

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

### [ATALHO-WEB-A] - Pesquisa dos cinco navegadores

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Propósito:** Distinguir atalhos de instalação, incluindo caminhos via Safari.
- **O que se planeja fazer:** Conferir Safari, Chrome, Edge, Firefox e Opera com Nativo.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-B] - Elegibilidade e primeira visita

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Propósito:** Restringir ao navegador no iPhone, sem depender de login.
- **O que se planeja fazer:** Definir precedências e persistência local com QA.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-C] - Desenho R3

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 29/12/2026.
- **Propósito:** Apresentar passo 1, Pular, sequência e troca de navegador.
- **O que se planeja fazer:** Revisar as pranchas da UIUX.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-D] - Ilustrações e traduções

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 29/12/2026.
- **Propósito:** Representar menus reais, temas claro e escuro, PT/EN/ES.
- **O que se planeja fazer:** Preparar os quadros dos cinco caminhos.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-E] - Apresentação para aprovação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 29/12/2026.
- **Propósito:** Confirmar direção visual com o usuário.
- **O que se planeja fazer:** Apresentar prévias ao usuário.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-F] - Refinamentos visuais

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 29/12/2026.
- **Propósito:** Ampliar ilustrações e simplificar linguagem.
- **O que se planeja fazer:** Comparar R2/R3 com UIUX.
- **Recursos/arquivos principais envolvidos:** matriz Nativo e pranchas UIUX, externas ao repositório.
- **O que foi feito:** R3 aprovada pelo usuário em 29/12; comprovação física pendente.

### [ATALHO-WEB-G] - Detecção, persistência e rotas protegidas

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Propósito:** Preservar verificação, cadastro, recuperação e sessões; marcador local sem conta.
- **O que se planeja fazer:** Adicionar lógica isolada e testes.
- **O que foi feito:** marcador na primeira exibição, filtragem de plataforma e exclusão de links transitórios.
- **Recursos/arquivos principais envolvidos:** shortcut-eligibility.js, shortcut-guide.js, app.js, src/App.jsx, testes e guia ATALHO-WEB.md.

### [ATALHO-WEB-H] - Integração ao login, configurações e abertura

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Propósito:** Integrar nos carregadores Vite e clássico sem interferir nos demais tutoriais.
- **O que se planeja fazer:** Conectar guia R3 e acessos manuais.
- **O que foi feito:** conectado ao login e à entrada Vite e clássica. Corrigido o acesso ausente em Configurações, com prova de reabertura e retorno de foco em sessão simulada. Publicado no #417.
- **Recursos/arquivos principais envolvidos:** shortcut-eligibility.js, shortcut-guide.js, app.js, src/App.jsx, testes e guia ATALHO-WEB.md.

### [ATALHO-WEB-I] - Validação de consumidores e acessibilidade

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Validar telefones e exclusões, traduções, recuperação e reabertura.
- **O que se planeja fazer:** Executar recortes, conferir consumidores e lacunas físicas.
- **O que foi feito:** 80/80 unitários e percurso em Chromium nos dois carregadores. Após 52586121939, recorte autenticado clássico 2/2; em 52666596698 legado verde e Vite 208/221. Ajuste do leitor IndexedDB: 20/20 unitários e 15/15 no recorte Vite autenticado (30/12). Não comprova recuperação dos dados anteriores, menu real no iPhone ou acessibilidade no aparelho. CI final verde; prova física pendente.
- **Recursos/arquivos principais envolvidos:** shortcut-eligibility.js, shortcut-guide.js, app.js, src/App.jsx, testes e guia ATALHO-WEB.md.

### [ATALHO-WEB-J] - Integração, publicação e documentação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** 30/12/2026.
- **Propósito:** Conferir CI integrada, Pages, registros e pendências de prova física.
- **O que se planeja fazer:** Reunir evidências e métricas sem dispensar gates.
- **O que foi feito:** #417 integrado em a4002c8, main 52708995372 e Pages 52723393061 verdes. HTTP 200 para página e bundle com o guia. Prova física em ATALHO-WEB-I. Tempo decorrido: 14 h 47 min 30 s; Minutos de CI: 310 min 31 s (leve: 1 min 20 s; pesado: 309 min 11 s).
- **Recursos/arquivos principais envolvidos:** shortcut-eligibility.js, shortcut-guide.js, app.js, src/App.jsx, testes e guia ATALHO-WEB.md.

### [RV-39.01] - Suplementos sem sobreposição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Manter notas e ações acessíveis com teclado aberto e preservar a navegação ao sair da edição.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **O que foi feito:** A barra fixa sai apenas com foco em input do cadastro em largura móvel e reaparece ao perder foco. Sobreposição em 24 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. Tempo decorrido: 16 h 35 min 24 s. Minutos de CI: 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s). Totais únicos do #412 para ambas as etapas. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.

### [RV-39.02] - Nomes das categorias

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Resolver a divergência da auditoria física da versão 39 na Despensa.
- **O que se planeja fazer:** Adaptar a grade à largura útil para evitar a última letra isolada sem cortar o nome.
- **Recursos/arquivos principais envolvidos:** one-ui.css, pantry-screen.js, Chromium e capturas do Galaxy nos dois temas.
- **O que foi feito:** A grade usa até três colunas com mínimo responsivo de 8,5 rem por cartão. Quebra de rótulo em 16 de 30 combinações antes e zero depois. Recorte Vite autenticado da Despensa aprovado em 13e36e9 (9/9 no conjunto). Integrado no #412 em bacbf19 em 29/12/2026. Preflights 52404045133 e 52481906197, integrais de draft 52404045122 e 52481906217 e revisão integral 52521090204 aprovados. Tempo decorrido: 16 h 35 min 24 s. Minutos de CI: 269 min 01 s (leve: 0 min 49 s, pesado: 268 min 12 s). Totais únicos do #412 para ambas as etapas. CI da main 52553762595 verde na segunda tentativa e Pages 52584794449 publicado. Falta a conferência física no Galaxy.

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

## Organização do desenvolvimento — 29/12/2026

[Mapa e critérios de fechamento](ORGANIZACAO_DESENVOLVIMENTO.md). Registro organizacional; não acrescenta itens ao denominador da CI.

### [ORG-FRENTES-01] - Coordenação de nove frentes

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Separar responsabilidades sem multiplicar versões do produto.
- **O que se planeja fazer:** Padronizar os nomes, iniciar a preparação consultiva da C12 e manter as demais especialidades sob demanda.
- **Recursos/arquivos principais envolvidos:** Codex, AGENTS.md e mapa das frentes.
- **O que foi feito:** Nativo, QA, Segurança e Monetização receberam escopo e limites. O QA assumiu o isolamento E5; a preparação de iOS não autoriza código nativo nem publicação.

### [ORG-WORKTREES-01] - Isolamento por frente

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar que edições simultâneas compartilhem o mesmo diretório.
- **O que se planeja fazer:** Sincronizar o Principal, preservar alterações, vincular as bases e conferir a transferência efetiva de cada conversa.
- **Recursos/arquivos principais envolvidos:** Git, worktrees e diretórios ativos do Codex.
- **O que foi feito:** Principal sincronizado; seis frentes com ambiente próprio ativo. Docs e Automações têm bases vinculadas, mas a transferência está bloqueada.

### [ORG-CI-01] - Coordenação dos trabalhos paralelos

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Reduzir espera sem disputar contas ou aprovar validações incompletas.
- **O que se planeja fazer:** Separar trabalhos sem conta, proteger a execução autenticada, medir na CI e revisar o saldo de 53 entregas.
- **Recursos/arquivos principais envolvidos:** CI_INCREMENTAL.md, CI_OPT_POLITICAS.md e histórico do Principal.
- **O que foi feito:** A separação dos jobs e a proteção do QA foram reunidas em candidato local. Uso simultâneo de contas e ganho remoto não comprovados.

### [CI-OPT-COBERTURA] - Recorte do Diário e integração verificada

28/12/2026 — Merge técnico 9098ee6 às 21:10:18 UTC, árvore 95945b1 idêntica ao candidato. #410, SHA 55c03c4 sobre 9f65bbc. Preflight 52358889371 verde em 26 s. CI 52358889420 tentativa 1 (92 min 05 s): legado 211 aprovados e 10 pulos revisados, Vite 220/221. I4 desktop, artefato 18081179731: tela de login após troca de idioma, sem prova de causa. Repetição seletiva recusada por asserção funcional. Recorte Vite desktop local pelo coordenador 2/2 em 59,8 s com preparação. Tentativa 2 (52 min 53 s) apenas job Vite/CSP 162006131839 e dependentes: 221/221 sem retries, CSP e integral aprovados. Não comprova recuperação automática B5. Retificação do ensaio E5 52347965376: :2 indica a segunda ação externa de restauração, não duas falhas.

Main 52386281154 verde na primeira tentativa em 85 min 33 s: 211 aprovados e 10 pulos no legado (34,9 min), Vite 221/221 (46,7 min), CSP e integral verdes, sem repetições. Preflight 52386281258 verde em 27 s. Pages 52400423144 aprovado. Infraestrutura fora do escopo de reuso (scope). Advisory 52400423108 verde com fallback pr-history: a segunda tentativa do PR impede comprovar paridade pelo comparador atual. Sem economia atribuída; 47/53, B5, C8, D4, D5, E5 e E8 em andamento.

28/12/2026 — C8 após #409 (9f65bbc). Advisory 52345709961 informou pr-legacy-log-read / unknown no #408, sem causa de transporte confirmada. Adicionada leitura alternativa do arquivo de logs do GitHub somente quando falha o transporte direto (timeout, 5xx ou desconhecido). Fixar repositório, run, tentativa, ID/nome do job e etapa; preservar controle de intervalo, unicidade e demais gates. Nunca substituir evidência recebida inválida ou recusa HTTP identificada. Busca por source, observation, logFailure, fromInterval e candidate em scripts e testes. Simulação local com leitura direta indisponível e arquivos reais do GitHub para 52313267359 e 52329404208: quatro jobs recuperados, matched, zero divergências PR/main, sem autorizar reuso ou publicação. Legado/Vite: 188 iguais, 10 diferentes e 22 sem prova. A próxima execução remota ainda precisa confirmar o transporte. 1.952 unitários aprovados, incluindo 181 focados. Preflight da main pós-#409 52346296976 verde em 28 s.

E5, 28/12/2026 — Piloto 52345764729 em 9aabfff verde (6 min 11 s de workflow). Quatro casos comuns por ambiente e variante, preparações e identidades distintas verificadas. Serial 183.442 ms (20.290 ms de preparação); paralelo 116.543 ms (15.587 ms). Diferença de 66.899 ms com preparação e 62.196 ms sem preparação (163.152 contra 100.956 ms). O tutorial inicial foi dispensado no legado serial. Uma amostra de Métricas não comprova ganho integral nem autoriza promoção. Ensaio integral 52347965376 em 9f65bbc solicitado separadamente. No lote local, ci-auth-lanes e ci-auth-benchmark exigem os mesmos IDs entre variantes e medem interseção dos intervalos dos casos aprovados, excluindo setup, intervalos ociosos e pulos. Nenhum ID no resumo. Consumidores conferidos por busca de CI_OPT_AB, CI_OPT_FULL_PAIR, CI_OPT_LANES e setupMs. 1.954 unitários verdes (183 focados), preflight sem avisos. Não atribuir o novo controle ao ensaio já iniciado.

E5 — 28/12/2026, ensaio 52347965376 (9f65bbc). Recorte de Métricas serial 181.627 ms, paralelo 111.756 ms. Par integral reprovado: Vite 220 casos aprovados além da preparação; legado secundário 205 aprovados, 10 pulos e 5 falhas. Desktop e mobile: app.smoke:226 não encontrou o período ativo e authenticated-flows:348 não confirmou a importação. Desktop RV-36: falha na restauração da segunda ação da fixture. CSP não executado nesse ensaio. Não repetir a escrita na conta secundária antes de conferir a restauração e as pré-condições de dados, sem atribuir causa à concorrência. Manter a CI integral serial na conta primária; nenhum ganho integral reconhecido.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** reduzir duplicação sem perder consumidores ou aceitar aprovação incompleta.
- **O que se planeja fazer:** D4/D5: validar as duas descobertas e reduzir o legado em drafts isolados do Diário; investigar as tentativas internas de poll. C8: revalidar o decisor com dados do provedor, ampliar o escopo comprovado sem dispensar integral no PR. B5, E5 e E8: verificar controles offline, sem usar contas nem mudar variáveis. Acompanhar provas remotas separadamente.
- **Recursos/arquivos principais envolvidos:** ci-impact, ci-incremental, ci-main-integration, Playwright, testes unitários e políticas.
- **O que foi feito:** em cópia isolada, 1.954 unitários verdes, 183 focados, preflight sem avisos. Recorte de draft do Diário 115 Vite + 95 legado por descoberta. Integração curta simulada para CSS e Diário; nenhum reuso remoto comprovado. Diagnóstico de poll separado, repetição 219 + 2 controlada, medição E5 e diagnóstico E8. 47/53, seis em andamento.


### [CI-OPT-VAZAO] - Evitar execuções redundantes e medir concorrência

- **E5:** segunda conta verificada e distinta. Ensaio manual interrompido antes da medição na main, sem ativação global ou ganho presumido.

- **O que foi feito:** PR #404: 9be7808 sobre 4b20527. Preflight 52238777574 e CI integral 52238777680 verdes na primeira tentativa, checkout 80f4370, árvore 425eaf6. Legado 211 aprovados e 10 pulos revisados (35,4 min), Vite 221/221 (52,4 min), CSP e agregado verdes. Sem flaky, retry ou casos ausentes. Jobs parciais e integração curta inaplicáveis. 188 pares iguais, 10 diferenças, 22 sem comprovação (10 pulos e 12 poll-attempt). Sem retirada integral ou economia presumida. Merge 08c5cd3 em 28/12/2026 às 08:01:09 UTC. Preflight da main 52252729413 aprovado em 32 s. Main 52252729457: legado 211 aprovados e 10 pulos (36,8 min); Vite/CSP falhou na tentativa 1 (94 min 12 s de CI): 219/221 aprovados; desktop RV-36 authenticated-flows:355 e metrics-numeric-field:74 excederam o tempo aguardando sessão. No segundo, tela sem loading e ready em 923 ms. Ausência de permissão de retry gerou ENOENT posterior; não é a primeira falha. Sem atribuir causa. Job 161607492148, artefato 18038312046; Pages 52267409733 e advisory 52267409634 ignorados. Contraprova Vite desktop em 08c5cd3 pelo coordenador (lease 52268539499): preparação e os dois cenários aprovados, 3/3 em 1,5 min. Falha não reproduzida; sem alteração de timeouts, retries ou critérios. Solicitada apenas a repetição do job Vite/CSP, mantendo o legado verde. Tentativa 2 de 52252729457 verde em 47 min 22 s, somente Vite/CSP (161641638491: 221/221, 46,0 min) e agregado; legado preservado. Árvore 425eaf6 confirmada. Sem nova prova D5: a segunda tentativa não registrou amostras CI_OPT_ASSERTIONS do Vite. Pages 52276797019 e advisory 52276797015 verdes. Ensaio manual 52278025833 (08c5cd3): as duas preparações passaram, mas a comparação parou antes dos cenários em 84 s. Sem medida de ganho. O leitor esperava o formato SDK também no legado, que persiste a sessão REST em campos próprios. Diagnóstico estático, sem captura das sessões. E5 aberto. Piloto manual separado; contagem formal 47/53.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** diminuir tempo de parede preservando a integral do PR e os controles de publicação.
- **O que se planeja fazer:** D4/D5 limitar legado no draft por impacto e casos revisados; C8 ampliar integração curta quando a árvore já passou na integral; E5 viabilizar comparação serial e paralela com identidades independentes. Validar contraprovas e documentar limites. Piloto real iniciado, sem comparação válida.
- **Recursos/arquivos principais envolvidos:** seleção incremental, prova pós-merge, executor autenticado, workflows e testes unitários.

28/12/2026 — PR #402: SHA a64a65b sobre 1e5961e. Preflight 52203418834 e CI integral 52203418987 verdes na primeira tentativa, checkout 6e37de3, árvore ad4051a. Legado 211 aprovados e 10 pulos revisados (35,1 min); Vite 221/221 (49,8 min) e CSP verde. Sem flaky, retry de cenário, ausência de casos ou erro global. Somente jobs de draft e integração curta inaplicáveis. 188 pares de posições iguais, dez diferenças previstas e 22 sem prova (dez pulos e doze poll-attempt); zero amostras adicionais CI_OPT_POLL_CONTROL. Sem retirada integral do legado ou ativação de contas. Merge d03ab4c. Main 52215116448 verde em 84 min 30 s; mesma árvore, 211 + 10 pulos no legado (34,8 min), Vite 221/221 (45,3 min), CSP aprovado, sem flaky ou retry. Mesma distribuição 188/10/22. Preflight 52215116436, Pages 52225466432 e advisory 52225466442 verdes.

### [CI-OPT-PROVA-400] - Aprofundar evidências sem repetir a integral

- **E5:** conferência por projeto e arquivo, com controles negativos de cobertura incompleta mesmo com totais iguais.

- **28/12, avanço local:** até 32 duplicações de CSS evitáveis em drafts elegíveis. Diagnóstico de poll separado da paridade estrita. Piloto de duas contas desativado; descoberta de uma preparação e 12 casos por ambiente, sem autenticação. 1.935 unitários verdes. Contagem conservada: 47/53, B5, C8, D4, D5, E5 e E8 em andamento.

- **Ampliação planejada (28/12):** D4/D5 reduzir duplicação de fixtures CSS comprovadas em drafts, preservar a integral e medir o inventário; E5 preparar execução autenticada concorrente de recortes revisados com contas, estado e saídas independentes, desligada por padrão. Validar recusas e contenção sem credenciais reais.

- **Ensaios planejados:** B5 injetar falhas em fixtures isoladas com recusas obrigatórias; C8 e E8 reproduzir decisões com evidências históricas e controles negativos sem acionar serviços; D4/D5 confrontar contratos CSS em Chromium sem rede; E5 comprovar colisões e limpeza de dados sintéticos sem contas reais.
- **Ensaios locais:** 1.930 unitários verdes. Dois controles de recuperação e três recusas esperadas; 32 pares CSS iguais após corrigir a preparação do ensaio; isolamento sintético 2/3/4 e contenção aprovados. Reprodução local de decisões com registros históricos do GitHub em leitura. Sem CI adicional, dispensa de gate ou conta da UIUX.

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** 28/12/2026.
- **Alinhamento:** lote de provas concluído; os seis critérios operacionais pendentes não foram dispensados.
- **Propósito:** medir custos revisáveis e localizar recusas de integração sem flexibilizar gates.
- **O que se planeja fazer:** B5 conferir escopo; C8 classificar leitura de logs sem expor conteúdo; D4/D5 priorizar por custo e dependência; E5 comprovar limpeza de até quatro contextos; E8 confrontar cadência com dados reais.
- **Recursos/arquivos principais envolvidos:** scripts de diagnóstico CI, testes sem conta e registros de evidência.
- **O que foi feito:** 1.929 unitários aprovados; 94 pares revisáveis com posições iguais na amostra histórica da main pós-398. Isolamento Chromium com 2/3/4 contextos e conferência de escopo B5 sem login. Não integra o SHA a9871b8 do #400.

28/12/2026 — #400 integrado em f5c9c49 (00:56:14 Madrid). SHA a9871b8 sobre 28f94d8. Preflight 52181107326 e CI integral 52181107402 verdes na primeira tentativa, checkout 2b4818d, árvore 28c34aa. Legado 211 aprovados e 10 pulos revisados; Vite 221/221 e CSP verde. Sem flaky, retry de cenário, ausência de casos ou erro global. Somente jobs de draft e integração curta inaplicáveis. Fora da preparação: 188 assinaturas iguais, 10 ramos distintos previstos e 22 sem prova no legado (10 pulos e 12 poll-attempt, tentativas internas de expect.poll). Nenhuma retirada de cobertura. Main 52191281343 verde em 94 min 35 s, mesma árvore, mesmos totais, pulos e distribuição 188/10/22; legado 37,6 min e Vite 52,4 min, sem flaky ou retry. Preflight 52191281406, Pages 52202757869 e advisory 52202757760 verdes.

### [CI-OPT-PARIDADE] - Investigar os 32 casos do #398

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Alinhamento:** investigação concluída; sem prova para dispensar gates. As seis otimizações permanecem em andamento.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** 28/12/2026.
- **Propósito:** separar diferenças intencionais, exceções e lacunas de medição antes de reduzir o legado.
- **O que se planeja fazer:** D4/D5 confrontar logs e caminhos, B5 controlar instabilidade, C8/E8 testar salvaguardas e E5 validar isolamento sem credenciais. Integral do PR aprovada.
- **Recursos/arquivos principais envolvidos:** scripts de CI, Playwright, inventário e testes unitários.
- **O que foi feito:** 188/220 pares com posições iguais, dez diferenças explicadas por reconstrução das duas sequências e 22 sem prova (dez pulos previstos, doze passagens com assinatura ausente no legado). Corrigidos inventário de grupos anônimos e detecção de perfil modular. Comparação PR/main por ambiente, motivos opacos de lacuna, limpeza isolada e revisão de calendário. 1.927 unitários verdes, cinco sondas Playwright locais e limpeza de dois contextos Chromium sem conta. Nenhuma dispensa nova. Saldo de referência: 47/53, seis em andamento; ver CI_OPT_LEGADO e CI_OPT_POLITICAS.

27/12/2026 — #398, SHA 17d322e, merge 6d67ecd. Preflight 52158168689 e integral 52158168686 verdes na primeira tentativa: legado 211 limpos + 10 exceções revisadas, Vite 221/221 e CSP. Sem retry real de smoke. Main 52168977902 verde na primeira tentativa (91 min 36 s), mesmas contagens e sem retry real. Preflight 52168977913 e Pages 52179905662 aprovados. Advisory 52179905580 verde, mas comparação em modo integral por pr-legacy-log-read, sem autorização de reuso.

### [CI-OPT-LOTE] - Provas conjuntas das sete pendências

- **Validação:** 27/12/2026 — 54954cc: recorte autenticado serial aprovado no legado (5/5, 2,4 min) e no Vite (5/5, 2,2 min), preparação e backup + NumericField PT/EN/ES em desktop e móvel. Sem ativar o retry de CI ou simular falhas na conta. Integral do PR aprovada. H3 integrado no #397, seis pendências em aberto.
- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** obter mais evidências com a mesma execução, sem ocupar a conta da UIUX.
- **O que se planeja fazer:** B5 em andamento (ver B5-AUTH); C8/E8 revisar integração e calendário; D4/D5 confrontar asserções realmente exercitadas; E5 ensaiar isolamento sem credenciais; H3 incorporar decisão documental pós-396. Pós-merge aprovado; eficácia em incidente real não demonstrada.
- **Recursos/arquivos principais envolvidos:** reporter Playwright, scripts de CI, CI_OPT_LEGADO e CI_OPT_POLITICAS.
- **O que foi feito:** 1.921 unitários verdes, isolamento Chromium offline, contraprova seletiva local, calendário com jobs herdados, revisão de horários e coleta de posições de asserção. Sem dispensa por estimativa ou fechamento por simulação.

### [CI-OPT-B5-AUTH] - Repetição seletiva do backup autenticado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** 27/12/2026.
- **Propósito:** evitar repetir a matriz inteira quando só o backup esgota o tempo e o estado foi restaurado.
- **O que se planeja fazer:** separar restauração do prazo do cenário, verificar a nota, habilitar uma contraprova no próprio job, testar recusa e instabilidade, validar legado e Vite sem dispensar CSP ou integral.
- **Resultado da ampliação:** 118/221 casos configurados por ambiente, 18 arquivos; primeira abertura sob condições restritas e backup verificado. 1.920 unitários e ensaio Chromium offline com duas recuperações e um vizinho sem repetição. Recorte autenticado descrito acima.
- **Ampliação aprovada:** avaliar os 18 arquivos autenticados, limitar a repetição à primeira abertura com evidência transitória ou restauração comprovada, preservar contratos e testar recusas sem a conta.
- **Recursos/arquivos principais envolvidos:** authenticated-flows.spec.js, testes de contrato, relatório Playwright e CI_INCREMENTAL.
- **Evidência local:** cenário de backup isolado por projeto; sem mudança de prazo, produto ou conta. Matriz de 221 IDs por ambiente preservada. Ver CI_INCREMENTAL. Não integra #396; integral do PR aprovada.
- **O que foi feito:** #396 tentativa 1, legado desktop 90.060 ms, página fechada ao restaurar; 210 aprovados, dez exceções, contraprova isolada 2/2 em 58,7 s. Subetapa do atraso e restauração original não comprovadas.

### [CI-OPT-H3] - Custo de restauração do Chromium

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026 (ensaio pareado).
- **Data de conclusão:** 27/12/2026.
- **Propósito:** decidir se recuperar binários compensa frente à instalação enxuta.
- **O que se planeja fazer:** medir instalações remotas, comparar instalação e restauração verificada em isolamento local e separar a decisão de adoção em runner real.
- **Recursos/arquivos principais envolvidos:** ci-pilot.cjs, ci-operations.cjs, ci-run-timing.cjs, ci.yml e CI_OPT_POLITICAS.md.
- **O que foi feito:** oito instalações em quatro runs, 62 s de 20.950 s. Três pares Windows com manifesto verificado; mediana local favorável de 5.573 ms sem transporte remoto. Manter --only-shell, sem cache de binários. Ver CI_OPT_POLITICAS. Decisão técnica local, sem ganho remoto atribuído.
- **Alinhamento:** entrega limitada às evidências disponíveis; B5, C8, D4, D5, E5 e E8 continuam em andamento.

### [CI-OPT-PROVAS] - Complementos isolados durante o #394

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** 27/12/2026.
- **Propósito:** avançar nas seis pendências sem interromper o #394.
- **O que se planeja fazer:** B5 contraprova em draft público; C8 e E8 validar integração e calendário; D4/D5 confrontar inventários e exceções com jobs reais; E5 impedir colisão de recursos. Não remover suítes nem alterar o produto.
- **Recursos/arquivos principais envolvidos:** scripts/ci-*, tests/unit e documentação CI-OPT.
- **O que foi feito:** 1.914 unitários verdes; contraprova pública em draft, diagnóstico de integração, comparação dos 221 casos do #392, isolamento e calendário em simulação. Sem dispensa de bateria ou nova conta. Rascunho misto validado por contrato, calendário confrontado com #392 e contraprova pública em Chromium. Base 1c143fe. Triagem de 112 IDs, 32 novos casos públicos por ambiente, bloqueios reais em diretório isolado e cor literal do navegador. Após #394/#395: diagnóstico por fase em source/observation (busca de consumidores em revisão, integração, histórico e repetição), sem propagar exceções ou logs. #396 mesclado em 63130e3, 1.915 unitários finais, CI 52115444589 aprovada na terceira tentativa; main 52145429724, preflight 52145429739, Pages 52156914062 e auditoria 52156914337 verdes. Provas entregues, sem dispensa de gates.
- **Alinhamento:** entrega limitada às evidências disponíveis; B5, C8, D4, D5, E5 e E8 continuam em andamento.

### [CI-OPT-CONSOLIDADO] - Pacote único após #392

- **Status:** concluído (#394; programa em andamento) — **Chat:** Trofia-Principal.
- **Data de início:** 27/12/2026.
- **Data de conclusão:** 27/12/2026.
- **Propósito:** diminuir duplicação sem perder cobertura, sem outro envio parcial.
- **O que se planeja fazer:** B4/B5/J2 repetir falhas com dependências e medir; C6/C8/F2 verificar risco cumulativo, integração e substituição segura; D3/D4/D5 confrontar garantias do legado e manter controles sem prova; A7/I2/J5 medir e priorizar preparação; E5/E8 proteger exclusividade e periodicidade; H3 comparar custos de instalação. A7, B4 e J2 entregues em #392/#393, demais em andamento; não lançar outros trabalhos.
- **Recursos/arquivos principais envolvidos:** workflows CI, scripts/ci-*, tests/unit e documentação CI-OPT.
- **O que foi feito:** isolada continuação local sobre bf9b1fc, sem modificar #392. Rota de integração restrita, recortes e contraprova pública implementados localmente; 1.906 unitários aprovados. Base b65ccf2; shell por tema ativado após comparação autenticada 12/12. Ver CI_OPT_POLITICAS. #394 integrado em 1c143fe; preflight 52094676502 e integral 52094676531 verdes. Main 52104412395 (84 min 03 s), preflight 52104412534, Pages 52114240460 e auditoria 52114240466 verdes. Auditoria conservadora em pr-legacy; comparação local coincidente, sem reuso ou publicação pelo comparador. Entrega #394: 46/53 por contrato, sete pendentes (B5, C8, D4, D5, E5, E8, H3).

27/12/2026 — Trofia-Principal. #389 (067208f) e #390 (e07c564) integrados. Main 51919033430 e 52014559035, Pages 51947900451 e 52026021612 verdes. No escopo do #390: A4 agrupamento por tema, A6 preparação temporal, A8 medição por fase, C5 título e consumidores, E1 par público 1+1, E3 inventário de manutenção e E9 calendário consultivo. Com a integração deste registro: 38 feitas, 15 em progresso, zero não iniciadas. Os três lotes continuam em andamento. Não significa retirar o legado, publicar automaticamente por calendário ou aprovar resultados parciais. Registros anteriores são históricos.

### [CI-OPT-INTEGRADO] - Continuação dos três lotes após #390

- **Status:** concluído no escopo do #392 — **Chat:** Trofia-Principal.
- **Data de início:** 26/12/2026.
- **Data de conclusão:** 27/12/2026.
- **Resultado:** 27/12/2026 — Trofia-Principal. #392 integrado em 39cd01a. Main 52082268171 verde: legado 211 limpos em 221, dez exceções; Vite 221/221 e CSP; nenhum ausente ou erro global. Preflight 52082268240, Pages 52092594390 e relatório 52092594423 verdes. A comparação consultiva retornou full, sem reutilização. Cadência: 17 mudanças técnicas, janela de 15 dias, referência 11/01/2027 10:07:49 UTC se nada mudar.
- **Alinhamento:** concluídos A7, B4 e J2, sem aprovar por soma de testes. Com este registro integrado, 41/53 concluídas, 12 em andamento e zero não iniciadas; ver CI_OPT_POLITICAS.
- **Propósito:** evitar reexecuções redundantes preservando o gate obrigatório e a publicação.
- **O que se planeja fazer:** priorizar B4/B5/J2 (recorte de falhas de PR, impacto e custo), C5/C6/C8/F2 (procedência, comparação pós-merge e substituição conservadora); avaliar no mesmo lote A7/D3/D4/D5/H3/I2 (preparações, legado, cache e ordem), E5/E8/J5 (isolamento, periodicidade e ganho). Sem segunda conta, retirada do legado ou dispensa sem evidência.
- **Recursos/arquivos principais envolvidos:** scripts/ci-*, testes unitários, workflows e CI_OPT_POLITICAS.
- **O que foi feito:** base ac88e24 após #391. Em 27/12, 1.896 unitários verdes, navegação autenticada 100/100, redução na abertura ativada nesse recorte. #390: diagnóstico identifica 2/221 obrigatórios na repetição Vite; demais 219 limpos na segunda tentativa, sem aprovação seletiva. Prévia #381 selecionou 4/221; comparação #385 recusou reuso por ausência de registro das exceções. Calendário, navegação e ordem de draft preparados localmente, sem dispensar CI. Este agrupamento não cria itens adicionais nas 53 entregas.

26/12/2026 — #390, lote consolidado localmente, sem aprovação remota transferida. Par público 1+1: legado 26/26 em 126.891,581 ms e Vite 26/26 em 126.116,414 ms, simultâneos, sem skips ou flaky, IDs conferidos com a descoberta. Sem ganho de tempo global demonstrado. TemporalField no Vite: controle autenticado 3/3, preparação desktop 14.464 → 5.504 ms e móvel 14.797 → 4.614 ms; casos 19.911 → 9.839 e 19.045 → 8.751 ms. Com a redução também no legado, usar reduced na preparação, restaurar movimento antes das interações. Reverter com TROFIA_TEMPORAL_PREPARATION=baseline. Alvos A4, A6, A8, C5, E1, E3 e E9. Manter 31/53 concluídas e 22 abertas até comprovação e integração; I2 e repetição após correção continuam parciais.

26/12/2026 — Trofia-Principal: consolidar os três lotes abaixo no #390 a pedido do usuário. Revisão 51976505001 cancelada por decisão de agrupamento, não por falha de produto. Antes do único envio, validar preparação, concorrência pública, classificação, custos de repetição e ordenação: não iniciar smoke caro com pré-requisito vermelho; qualquer etapa obrigatória ausente continua reprovando. Sem mudança no produto ou na publicação.

### [CI-OPT-LOTE-1] - Velocidade

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 26/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** agrupar validações sem perder cobertura.
- **O que se planeja fazer:** A4/A6/A7/A8, D3/D4/D5, H3 e I2: consolidar preparação, equivalência legado/Vite, cache e ordem por risco.
- **Recursos/arquivos principais envolvidos:** scripts/ci-*, tests/unit, CI_OPT_POLITICAS.md.
- **O que foi feito:** Diário agrupado por tema nesta cópia; seis combinações e dois estados preservados. Descoberta: 221 casos comuns, sem divergências; retirada do legado ainda não autorizada pela evidência. Validação conjunta local: 1.879 unitários aprovados, integração pendente.

### [CI-OPT-LOTE-2] - Seleção

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 26/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** agrupar validações sem perder cobertura.
- **O que se planeja fazer:** B4/B5, C5/C6/C8 e F2: repetir falhas com dependências, reconciliar impacto e reuso, controlar substituições.
- **Recursos/arquivos principais envolvidos:** scripts/ci-*, tests/unit, CI_OPT_POLITICAS.md.
- **O que foi feito:** Título do head isolado em draft; título SVG preservado. Prévia após correção reúne falhas, ausentes, dependências e consumidores do impacto sem dispensar validação integral. Validação conjunta local: 1.879 unitários aprovados, integração pendente.

### [CI-OPT-LOTE-3] - Manutenção

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 26/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** agrupar validações sem perder cobertura.
- **O que se planeja fazer:** E1/E3/E5/E8/E9 e J2/J5: paralelizar tarefas independentes, revisar obsolescência, periodicidade e eficiência.
- **Recursos/arquivos principais envolvidos:** scripts/ci-*, tests/unit, CI_OPT_POLITICAS.md.
- **O que foi feito:** Dois processos por ambiente no par público; descoberta 26+26 sem sessão. Reuso da descoberta para revisão estática e análise consultiva da periodicidade no run 51919033430. Validação conjunta local: 1.879 unitários aprovados, integração pendente.

### [CI-OPT-A] - Instrumentação e inicialização

- **26/12/2026 — local, após 1092d81:** Ensaio offline reproduzível: node scripts/ci-temporal-probe.cjs. HTML real, armazenamento simulado e rede interceptada; quatro aberturas por modo e largura. 390 px: 13.767 → 5.507 ms; 1280 px: 13.748 → 5.523 ms. Não mede autenticação nem a CI. Gate remoto pendente.

- 26/12/2026 — Piloto local TemporalField sobre 1092d81. Conserva as três gravações e recargas, asserções, limite de 60 s e movimento do campo; registra fase, modo e duração da preparação. 117/117 focados e preflight sem avisos. IDs 221/221 idênticos à base em cada configuração. A/B autenticado e gate remoto pendentes.

- 26/12/2026 — A6/A8 em andamento: piloto opt-in de movimento reduzido apenas na preparação de TemporalField em PT/EN/ES, com duração por etapa. Conservar todas as recargas e asserções, comparar variantes autenticadas após #390 e só então avaliar promoção.

- 26/12/2026 — A/B local 87c380f: 68/68 limpos (quatro rodadas de 17, IDs pareados). Legado 388901,964 → 334914,945 ms; Vite 395766,811 → 350320,354 ms. Uma amostra por variante, sem inferir ganho da CI inteira. Gate remoto pendente.

- 26/12/2026 — CI-OPT A/C/D/E local em lote com B: 115/115 focados. Descoberta paralela sem sessão: 221 casos comuns, sem prova de equivalência; oito cenários × duas larguras + preparação por configuração. Mapa consultivo R4 dos 11 consumidores do helper preserva integral. #389: dois jobs corroborados na tentativa anterior, sem autorização de reuso. Ainda sem A/B autenticado ou economia medida neste lote; 31 feitas, 22 em progresso, zero não iniciadas.

- 26/12/2026 — Lote local integrado A/C/D/E: preparar A/B serial dos oito cenários, conferir procedência de jobs preservados entre tentativas, ampliar o mapa de impacto dos campos, comparar inventários legado/Vite em paralelo sem sessão e reunir as evidências num só candidato técnico. Pendentes execução autenticada, CI e decisão de ativação; manter gates integrais.

- 26/12/2026 — Sobre 067208f, preparação conjunta de idioma/tema em oito cenários adicionais. Chromium sintético: 64 → 48 recargas nas duas larguras iniciais, sem extrapolar minutos. Descoberta idêntica por ID, arquivo, título e projeto nos 221 casos de cada configuração. A/B autenticado e CI pendentes. Sem alterações no app, na conta, em limites ou em asserções de produto.

- 24/12/2026 — #385 integrado em f180767. Ranking de duração e leitura alternativa de logs consultivos; piloto by-theme do Diário opcional, sem alterar o padrão. Revisão integral 51593403670 verde. Na main, preflight 51611306974 aprovado em 30 s, CI 51611306985 aprovada em 98 min 05 s (legado 211 aprovados e 10 pulados, Vite 221 aprovados e CSP verde) e Pages 51627688084 aprovado em 1 min 50 s. Sem comprovação de ganho sustentado; CI-OPT segue em andamento.

- 24/12/2026 — Piloto do Diário em 1a11440, legado autenticado serial (reservas 51572755414 e 51573184896): baseline e by-theme 3/3 cada, incluindo preparação, sem pulos nem instabilidade observada. Desktop + mobile: 54,662 + 55,896 s contra 38,560 + 39,905 s; totais com preparação e coordenação 157,151 s contra 116,354 s. Primeiro par em ordem fixa, não comprova ganho sustentado nem autoriza ativação.
- 24/12/2026 — Vite: reserva 51573963539 interrompida no login (23,323 s), sem executar o Diário. Build local sem App ID Web e chave pública reCAPTCHA; recompilação com ambos confirmados no pacote (852 módulos, 16 arquivos permitidos). Reservas 51575351184 e 51575804388: baseline e by-theme 3/3 cada, sem pulos ou instabilidade; desktop + mobile 61,738 + 64,116 s contra 41,556 + 44,056 s (totais com preparação e coordenação 173,186 e 124,713 s). Restauração conferida em novo contexto nos dois ambientes. Manter baseline: repetir com ordem invertida antes de decidir, sem extrapolar para a CI integral.

- 24/12/2026 — Agrupamento de larguras do Diário por tema somente em piloto local; comparação autenticada pendente.

- 24/12/2026 — #382 integrado em b78306f. Revisão 51455436224 e main 51555406919 verdes: legado 211 aprovados e 10 pulados, Vite 221 aprovados e CSP verde em ambas. Prévia seletiva consultiva; CI-OPT segue em andamento. [Pages 51571180873](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51571180873) aprovado em b78306f.

- 23/12/2026 — #382: revisão 51401926403 falhou na leitura dos cartões móveis. Ajuste do preparo e da sincronização no teste do Diário validado nos recortes legado 3/3 e Vite 3/3; CI integral então pendente; ver CI_OPT_POLITICAS.

- 23/12/2026 — Segunda integração #381 (6b4d9f8 → 935d8bd): preparação reduzida no diagnóstico de backup Vite e verificações consultivas de cobertura e equivalência. Main 51355947751 verde (legado 211 aprovados, 10 pulados; Vite/CSP 221/221), preflight 51355947817 e Pages 51375640092 verdes. Não ativa repetição seletiva nem dispensa a integral. Plano A–J em andamento.

- 23/12/2026 — comparativo de backup em 58aa096. Primeira preparação sem variáveis App Check (51203363417); com variáveis só no processo de testes, auth-sign-in-stalled (51205008574). O bundle não continha VITE_FIREBASE_WEB_APP_ID, exigido em src/firebase/firebase-app-client.js. Novo build:vite com as duas chaves públicas VITE_FIREBASE_WEB_APP_ID e VITE_RECAPTCHA_ENTERPRISE_SITE_KEY, presença de ambas confirmada em dist. Token de debug exclusivo do processo de testes. Sem mudança de runtime, credenciais ou serviços. Não computar falhas de preparação como tempos de backup; comparativo concluído.
- Preparação Vite em ms (baseline → normal → reduced): desktop 7197 → 4080 → 1625; móvel 7741 → 4137 → 1566. Recargas 1 → 0 → 0. Prévia em ms: desktop 2212 → 1913 → 2001; móvel 1937 → 2506 → 1954. Seis prévias visíveis sem importar. Uma amostra por combinação, sem inferir ganho na exportação ou na CI integral. Reservas 51268721053, 51269242626, 51269586288 e 51269812964 encerradas, conta devolvida.
- Padrão local reduced apenas no diagnóstico Vite; reverter com TROFIA_BACKUP_PREPARATION=baseline. Busca por prepareBackup e TROFIA_BACKUP_PREPARATION conferiu spec, helper, piloto e testes. 78/78 focados, descoberta Vite linha 23 preservada. Sem mudança no aplicativo. Sem promoção remota.

- **23/12/2026 — ensaio isolado sobre 6b9ca96:** Backup: Chromium offline com abertura real e preferências simuladas, sem recarga em PT; movimento reduzido apenas na abertura. A/B autenticado ainda necessário.

- **22/12/2026 — resultado posterior:** Primeira integração #379 em 35585cc sobre 0a33a84: diff acumulado no draft, dois workers públicos, preparação de temas e idiomas. Main 51100874336, preflight 51100874397 e Pages 51122376900 aprovados. Não ativa reaproveitamento, repetição seletiva nem remoção do legado. A validação pendente nos registros locais anteriores foi atendida para esse recorte, não para o plano A–J completo.

- **22/12/2026:** A5 verificada localmente na matriz de abas: Vite móvel 13/13, desktop 13/13 e legado 25/25, incluindo três preparações. Quatro abas × três idiomas × dois projetos × duas configurações: 48 recargas de preparação eliminadas. A6 segue parcial. Sem mudança nos limites ou runtime; validação integral remota pendente.

- **22/12/2026:** #379, tentativa 2 de 51023761227: após 220/221 Vite, isolada recarga de idioma na matriz de abas. Busca por setAppLanguage, restoredLanguage, tabDiary e data-tutorial confirmou os consumidores. A5/A6: preferência local antecipada e asserções explícitas de idioma e nome acessível. Vite móvel 13/13 antes e depois, 153,533 → 98,491 s com preparação. Sem alterações no aplicativo ou nas provas específicas de persistência. Ver CI_OPT_POLITICAS.md.

- **22/12/2026:** em 074fe44, comparação serial autenticada baseline/combined: Vite 353,801 → 322,493 s, legado 349,617 → 319,585 s. Quatro execuções de 14 cenários + preparação, todas verdes. Busca por prepareThemes e TROFIA_CI_FIELD_PREP confirmou os três specs Numeric, Metrics e Temporal e o verificador offline. Preparação combinada habilitada na branch; rollback por baseline. Sem alteração em runtime, limites ou cenários de idioma. Resultados locais e limites em CI_OPT_UI_CAMPOS.md.

Análise local: `node scripts/ci-smoke-report.cjs <relatório.json>` separa projetos e cenários por identificadores opacos. Soma das durações das tentativas não equivale a tempo de relógio. Não emite títulos, URLs, anexos ou mensagens brutas. Apenas dados sintéticos validados até agora.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir custo de preparação e execução sem reduzir garantias.
- **O que se planeja fazer:** Medir esperas, aberturas, recargas e contextos por suíte. Comparar movimento normal e reduzido; antecipar idioma só onde a troca não é testada.
- **Recursos/arquivos principais envolvidos:** tests/smoke, playwright.config.js, playwright.vite.config.js.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** Piloto opcional de recarga e movimento no diagnóstico de backup, com teste simulado; sem alterar specs da UIUX em correção. 19/19 testes do conjunto CI-OPT; integração pendente.
- **O que foi feito:** revisão das configurações: Vite herda a seleção de specs do legado. Em app.smoke.spec.js há 3 idiomas × 4 abas com recarga; sem alteração dos gates.
- **Inventário local:** `node scripts/ci-smoke-inventory.cjs` em 28 specs (inclui cutover): 59 ocorrências de openApp, 23 reloads explícitos, 40 chamadas de troca de idioma, 3 contextos e 5 esperas fixas. Contagem textual, não frequência de execução ou prova de redundância. Dois testes unitários do inventário aprovados. Medição em execução e comparação controlada pendentes.

### [CI-OPT-B] - Repetição seletiva

- **26/12/2026 — local, após 1092d81:** 51919033430 Vite, comparação de tentativas completas 1→2 e 2→3: uma ocorrência não limpa fora do primeiro recorte, nenhuma fora do segundo. Diagnóstico outsideSelection sem aprovação. Gate remoto pendente.

- 26/12/2026 — Em andamento local: contraprova no próprio job Vite somente para 503 externo isolado no cenário de geometria, sem aprovar a falha. Artefato 17904738275 elegível, prévia 2/221; 112 testes de CI, workflow e console verdes. Sem recorte autenticado nesta etapa. Não reutiliza outro SHA nem altera a verificação de CSP. Ver CI_OPT_POLITICAS para consumidores e reversão.

- 25/12/2026 — B4/B5 em progresso local sobre 503a699. Validador de recorte em scripts/ci-retry-local.cjs: artefato 17846622497 da tentativa 1 de 51767546094 comparado à contraprova local já existente. Dois IDs limpos (preparação + Temporal móvel) de 221, 28.059 ms somados na contraprova. Demo isolada repetiu um caso de três; 100/100 testes CI/workflows. Não substitui CI, CSP ou aprovação. Procedimento, limites e reversão em CI_OPT_POLITICAS.md.

- **23/12/2026 — local após e0329dd:** B4/B5: prévia local com descoberta Playwright sobre o relatório Vite do #381, tentativa 1 (artefato 17653733112). Dos 221 casos, confirmou três não limpos e uma preparação. Não executa nem dispensa testes.

- **23/12/2026 — consulta de evidência:** node scripts/ci-observation-summary.cjs ID_DO_JOB legacy ou vite após conclusão. Filtra nome do job e da etapa, recusa ambiguidade e não imprime logs. 2/2 controles locais e preflight sem avisos. Reversão: omitir consulta. Não autoriza reutilização.

- **23/12/2026 — paralelo ao #381:** sobre 6b4d9f8, ci-observation-summary.cjs extrai apenas contagens de uma etapa isolada CI_OPT_OBSERVATION. Contrato conferido em ci.yml e ci-smoke-observation.cjs; teste local cobre duplicidade, matriz incorreta, contagens inconsistentes e campos privados. Sem uso de conta, autorização de gate ou alteração no PR. Pendente conferir saída remota.

- **23/12/2026 — B4/B5 local sobre b5ddb50:** reviewAttempts liga observações, inventário, relatórios originais e repetidos e recibos do adaptador a reconcile. Controle Playwright isolado (node scripts/ci-retry-demo/run.cjs): três casos iniciais, um repetido, dois preservados. Rejeitados caso verde errado de mesma contagem, observação trocada e IDs adulterados. Procedência simulada, sem autorização de gate. Consumidores revisados: ci-smoke-observation, ci-smoke-report e ci-retry-demo. Reversão: remover a ponte e manter integral.

- **23/12/2026 — B4/B5 sobre e34208c:** compareAttempts cruza duas observações com contexto externo (repositório, run, tentativas consecutivas, job test ou vite-smoke, árvore e checkout), imagem, insumos, inventário e contagens. Compatibilidade só permite comparar relatórios completos; não prova os IDs repetidos nem autoriza reaproveitamento. Incompatibilidade exige integral. Revisados consumidores de CI_OPT_OBSERVATION em ci.yml, scripts e testes. Piloto local, sem uso de conta. Reverter removendo a comparação e seu teste.

- **23/12/2026 — B4/B5 local sobre f74ca69:** ci-smoke-observation versão 2 compara o relatório com descoberta separada por configuração (--list, sem login). Distingue ausentes de não aprovados, rejeita IDs externos e erros na descoberta. Legado e Vite listaram 221 IDs iguais; controle negativo com a própria lista como relatório deixa os 221 pendentes em cada matriz. Não equivale a execução nem prova de paridade funcional. Consumidores: etapas consultivas de ci.yml e teste unitário. 81/81 focados. Sem promoção de confiança, dispensa de gates ou alteração no app. Reversão: restaurar observador anterior e seu teste.

- 23/12/2026 — observação local em CI integral: ci-smoke-observation.cjs identifica checkout, árvore, execução, imagem, Node, três locks, workflow, parâmetros públicos e relatório. Só contagens e identificadores opacos; trusted=false. A lista observada não substitui descoberta independente nem prova de procedência. Se ausente ou inválida, mantém todos os gates. Sem armazenamento de sessão, publicação ou aprovação automática. Revisados ci.yml, reporters Playwright e consumidores de smoke e de artifacts. 80/80 focados. Reverter retirando as duas etapas consultivas. Falta execução remota.

- **23/12/2026 — local sobre 3169c26:** B4/B5 — Reconstituição explícita da cobertura por ID e projeto, sem aprovar por diferença de contagens. Rejeita aprovação com erro anexado ou retry isolado. Controle Playwright local: 3 iniciais, 1 repetido, 2 preservados, sem autorizar merge.

- **23/12/2026 — ensaio isolado sobre 6b9ca96:** Playwright isolado: três casos, um falhou e só ele repetiu. Dois resultados preservados sem aprovação. Guarda de reserva revalidada.

- **22/12/2026 — piloto local sobre 7c166a3:** controlador de repetição com dupla descoberta, reserva, tentativa consecutiva e reconciliação. Adaptador simulado, sem suíte autenticada, sem push. Ainda faltam origem confiável dos comprovantes e integração remota.

- **22/12/2026 — evidência real:** artefato 17483467170 do run 50892827732 conferido em memória, 209/209 IDs reconhecidos. Os quatro IDs sugeridos coincidem com o recorte local (três falhas e preparação). reconcile exige obrigações completas e preserva incidentes; apenas consultivo, sem combinar aprovações locais e remotas.

- **22/12/2026 — seleção local:** filtro conferido por segunda listagem Playwright em legado e Vite de 5e2da51. Em cada matriz de 209 entradas, três falhas simuladas selecionaram três casos e a preparação. Sem executar cenários ou reduzir a CI real.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar repetir casos válidos.
- **21/12 — dependências:** simulação local com inventário explícito por cenário (`id`, `project`, `serial` nulo ou grupo, `requires` por projeto). Expande grupos seriais dentro do projeto e pré-requisitos transitivos; ausência ou instabilidade da preparação invalida consumidores. Ciclos, referências ausentes e divergências exigem integral. 9/9 testes locais de inventário e análise, sem CI remota. Simulação não autoriza execução parcial: a origem do inventário e o vínculo com o ambiente ainda precisam ser comprovados.
- **O que foi feito:** protótipo consultivo em `scripts/ci-smoke-report.cjs`. Sem origem confiável, digest correspondente, identidade equivalente e inventário independente exige integral. Ausências, skips, falhas e repetições continuam pendentes. Seis testes locais verdes incluindo inventário. Ainda faltam validação independente da procedência e do ambiente, mapeamento de dependências e integração. Nenhum gate alterado.
- **O que se planeja fazer:** Registrar falhas e casos não executados por projeto e ambiente, invalidar resultados afetados e preservar sinal de instabilidade.
- **Recursos/arquivos principais envolvidos:** relatórios Playwright, GitHub Actions.

### [CI-OPT-C] - Impacto e integração

- **26/12/2026 — local, após 1092d81:** Inventário do helper ci-preparation e união conservadora dos consumidores da Despensa e do Diário. Mantido limite de oito specs no incremental. Gate remoto pendente.

- **23/12/2026 — C8 sobre b5af7e9:** structuralProof distingue jobs verdes terminados antes da tentativa atual mesmo com ID novo (carried); rejeita IDs duplicados, ausentes ou intervalos impossíveis. Revisados ci-run-timing e consumidores de structuralProof. Prova estrutural continua sem liberar reaproveitamento ou publicação. 84/84 focados, sem consulta remota. Reversão: manter integral e desconsiderar classificação.

- 23/12/2026 — C8: observação de insumos nos dois jobs de smoke conforme CI-OPT-B. Não usar como recibo independente nem dispensar CI.

- **23/12/2026 — local sobre 3169c26:** C8 — Recibo por job exige identidade única, run, tentativa, origem, checkout e insumos compatíveis. Não inferir estes campos do GitHub sem atestação independente. Divergência mantém integral e impede publicação. 79/79 focados. Busca por assess, reconcile e retrySelection confirmou consumidores em scripts e testes. Sem mudança nos workflows. Reversão: manter validação integral e descartar candidatos locais.

- **23/12/2026 — ensaio isolado sobre 6b9ca96:** Prova estrutural #379, tentativa 2 do run 51062742854, árvore 0f6b1d50. Sem dispensa de CI ou publicação.

- **23/12/2026 — piloto local após #380:** ci-incremental.js compara o plano vigente com o impacto acumulado no resumo, sem promover recortes. Replay 0a33a84 → 7c166a3: R5 integral. Aguardando comparação remota.

- **22/12/2026 — verificação local sobre 2a01bdb:** C9 local: Pages só aceita CI automática de push verde na main interna com SHA, preserva a opção manual e separa grupos inelegíveis. Conferida cadeia build → deploy → verify-deployment. Sem publicação.

- **22/12/2026 — piloto local:** ci-merge-evidence.cjs confirmou por leitura GitHub a mesma árvore 1b98f1d e pais 73d696b/0e98220 para 8d8442e e 35c2d29 (#367). Não comprova equivalência de ambiente. Proteção local de Pages contra gatilho periódico e cancelamento indevido. Busca por postMerge, ci-smoke-selection, pages.yml e workflow_run.conclusion em scripts, testes e workflows: atualizados consumidores unitários e contrato de Pages; sem alteração no app Web/Android. 62/62 unitários de CI, workflows e App Check após disponibilizar @playwright/test pelo NODE_PATH do processo (dois erros iniciais de resolução); preflight sem avisos. CI remota e integração pendentes.

- **22/12/2026:** integração local da main 35c2d29 e piloto 7f8bb4f. Revisados scripts/ci-incremental.js, ci-focused.js, testes e guia CI_INCREMENTAL. Seleção de draft agora considera todo o PR mesmo em synchronize; teste cobre alteração estrutural seguida por documentação. Sem alterar o gate final.

- **22/12/2026 — cadastro e backup:** identificação de cinco specs para cadastro e quatro para backup sem reduzir R5. O teste de data de nascimento também abre o cadastro. Conferência local de 31 testes CI-OPT, sem ativação remota.

- **22/12/2026 — piloto local:** mapa reconciliado com #367 para Diário e Despensa. Diário indica integral por amplitude; sem ativação ou alteração de workflow.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Dimensionar os gates pelo risco sem publicar artefatos não validados.
- **21/12 — amostra técnica:** 2 R3 e 22 R5 em 24 commits sem merge. Corrigidos oito vínculos de navegação; simulação do #361 exige consulta independente. 22 testes locais verdes. Sem validação real do provedor ou ativação.
- **21/12 — ensaio histórico:** 30 commits até a0d15f7, 17 documentais e 13 integrais após ajuste de seis classificações documentais. Nenhuma economia técnica comprovada nesta amostra. 21 testes locais verdes, incluindo regras de permissões e alterações cumulativas. Detalhes em CI_OPT_POLITICAS.md.
- **O que se planeja fazer:** Classificar R0–R5 pelo diff acumulado e consumidores. Validar equivalência confiável antes de reutilizar CI na main, preservando Pages e exigindo integral em caso de dúvida.
- **Recursos/arquivos principais envolvidos:** CI, Pages, AGENTS.md, PADRAO-DOCUMENTACAO.md.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** ci-impact.cjs avalia diff acumulado e dependências mapeadas. postMerge exige equivalência e não publica. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-D] - Cobertura do legado

- **26/12/2026 — local, após 1092d81:** Paridade por títulos exatos: choice-field saiu da linha 46 para 34. Descoberta de 13 por ambiente no recorte e 221 comuns no inventário amplo, sem execução autenticada. Divergência interrompe lote de campos. Gate remoto pendente.

- 26/12/2026 — em andamento: D3–D5 revisar seleção por identidade, detectar deriva de contrato sem expor conteúdo, testar descoberta e bloqueios sem conta. Complementos A6/A8, B4/B5/J2 e C5/C6: ensaio de abertura, custo real de repetição e cobertura cumulativa dos consumidores. Manter #390 isolado e CI integral obrigatória.

- 24/12/2026 — Local sobre f180767. D5: comparação compacta de 51555406919 na árvore b78306f, descoberta independente sem sessão. 221 IDs pareados, 211 limpos nas duas matrizes, 10 exclusivos do Vite nas posições modulares previstas. A classe other não prova o motivo do skip. Manter as duas suítes.

- 23/12/2026 — 58aa096: 13 IDs pareados em memória, Vite 13 aprovados, legado 3 aprovados e 10 skips pelos motivos previstos, sem retries. Não autoriza retirar o legado.

- **23/12/2026:** D3/D5 em 6b9ca96: Vite 13 aprovados (174,212 s); legado 3 aprovados e 10 skips conferidos (121,886 s). Sem falhas ou flaky. JSON Vite removido ao iniciar legado, comparação de IDs pendente. Coleta em memória preparada; manter ambas as matrizes.

- **23/12/2026 — piloto local após #380:** D5 iniciada: ci-public-parity.cjs exige descoberta e resultados pelos mesmos IDs. 26/26 em cada ambiente; escopo público não justifica desligar a suíte.

- **22/12/2026 — piloto local sobre 531a689:** D3/D4: prova estática de inicialização clássica e proteção de cinco desvios modulares e do ramo de imagem. retirementTrial só sugere revisão manual. Descoberta pública 221/221 comuns, 118 skips declarados sem credenciais. Sem retirada de suíte.

- **22/12/2026:** ci-legacy-review.cjs, descoberta offline em 5e2da51: 209 entradas em cada configuração, todas comuns; cinco pontos de skip modular e ramo de imagem pendentes de validação de execução. Nenhuma suíte retirada.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Eliminar matrizes redundantes com prova de equivalência.
- **O que se planeja fazer:** Mapear garantias únicas e migrá-las antes de aposentar testes duplicados. Não remover módulos de produção.
- **Recursos/arquivos principais envolvidos:** tests/fixtures/index.legacy.html, Vite, testes unitários.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** review compara relatórios sintéticos para triagem de lacunas sem remover testes. 19/19 testes do conjunto CI-OPT; integração pendente.
- **O que foi feito:** auditoria estática em `b4b9331` ([matriz e critérios](../estado-atual/CI_OPT_LEGADO.md)). A seleção comum não prova equivalência. Manter a comparação visual separada e os gates atuais até confrontar relatórios reais e migrar garantias exclusivas. Sem execução autenticada.

### [CI-OPT-E] - Concorrência e revisão

- **23/12/2026 — paralelo ao #381, sobre 7d7a5dc:** app-check-global-setup verifica presença do identificador e token antes de reservar a conta, em resposta à reserva sem configuração 51203363417. Troca de token permanece após a reserva, com liberação se falhar. Busca por coordinateAuthenticatedSuite, readCiAppCheckConfig e app-check-global-setup nos testes, helpers e scripts; conferidos Playwright legado, Vite e cutover. 100/100 focados incluindo coordenador e cenários isolados sem rede (público, configuração incompleta, sucesso e erro). Sem alteração nos serviços ou app. Reversão: restaurar ordem anterior no setup.

- **23/12/2026:** Reservas 51200857725 e 51201364148 concluídas em série. Lock e portas livres; fila devolvida à UIUX. Sem paralelismo entre contas.

- **22/12/2026 — verificação local sobre 2a01bdb:** E7 local: duas specs públicas juntas, quatro workers. 26/26 por amostra em Vite e legado com três workers e duas vezes com quatro, zero skips e flaky. Padrão anterior mantido fora da seleção dupla do workflow local.

- **22/12/2026 — piloto local sobre 531a689:** E5/E7/E9: isolamento simulado por conta, porta, diretório e fixture. Legado público 26/26 com três processos (59,825 s) e quatro (51,132 s), sem skips ou instabilidade. Periodicidade de 15/30 dias simulada, sem agendamento novo.

- **22/12/2026:** dois workers só no recorte público permitido. Inicialização e cadastro: 26/26 legado e 26/26 Vite, sem credenciais. 46 testes de CI verdes. Descoberta CI-OPT-D: 221 comuns, sem prova de equivalência em execução. Controle de entregas em CI_OPT_POLITICAS.md. Sem ativação remota desta revisão.

- **22/12/2026:** waves agrupa dependências com exclusão de recursos simulados, uma conta compartilhada por lote, sem executar workers. Isolamento real ainda pendente.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Reduzir fila sem compartilhar dados mutáveis entre testes.
- **O que se planeja fazer:** Separar casos independentes, validar isolamento antes de paralelizar contas, auditar obsolescência e exigir integral em 30 dias ou 15 sob atividade intensa.
- **Recursos/arquivos principais envolvidos:** coordenador autenticado, workflows, relatórios.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** fullDue simula periodicidade e batch limita concorrência. Isolamento de contas ainda não provisionado. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-F] - Execuções substituídas

- **22/12/2026 — verificação local sobre 2a01bdb:** F1 local: obsoleteDrafts identifica candidatos de mesma origem com prova externa de cobertura. Cenários simulados; F2 continua pendente, nenhum cancelamento.

- **22/12/2026 — piloto local sobre 531a689:** F2: dupla leitura de rascunhos públicos elegíveis. Mudança de estado ou reserva impede recomendação; não cancela execuções.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Execuções substituídas no plano de redução de espera.
- **O que se planeja fazer:** Identificar rascunhos superados na mesma origem sem interromper outra frente, execução protegida ou limpeza.
- **Recursos/arquivos principais envolvidos:** scripts consultivos, testes unitários, documentação CI-OPT.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** superseded sinaliza somente rascunho público em fila, da mesma origem e coberto por nova execução. Sem cancelamento real. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-G] - Regressões de duração

- 25/12/2026 — #387 integrado em 503a699: alertas consultivos de duração, medição por etapa e comparação de matrizes. Não altera aprovação, cobertura nem execução do produto. Revisão integral 51753426373 verde. Preflight 51767546086 aprovado em 27 s. [Main 51767546094, tentativa 1](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51767546094/job/160053814933): legado 211 aprovados e 10 pulados, Vite 220/221, zero skips e flaky. Artefato 17846622497: temporal-field.visual.spec.js:115, desktop 29,608 s aprovado, mobile 60,240 s, limite de 60 s durante language-reload. Abortos Firestore na recarga não comprovam causa. Pages 51780291915 e relatório 51780291537 ignorados. Causa não confirmada.
- 25/12/2026 — Contraprova local em 503a699, reserva 51782596779 encerrada: Vite 2/2 (preparação 9,397 s e temporal-field.visual.spec.js:115 móvel 18,662 s; total 64,489 s sem skips nem flaky). Sem mudar limites ou código. Falha remota não reproduzida; causa inconclusiva. Solicitada repetição apenas do [job Vite/CSP](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51767546094/job/160086343376), sem repetir legado.
- 25/12/2026 — Main 51767546094 aprovada na tentativa 2, apenas Vite/CSP repetido (221/221 limpos, job 160086343376). [Pages 51789917548](https://github.com/magnoClovis/nutrition-tracker/actions/runs/51789917548) aprovado em 503a699. Relatório consultivo 51789917528 ignorado pela guarda de primeira tentativa; sua execução automática ainda não foi validada. Conferência local dos artefatos compactos das duas tentativas: na segunda, preparação e caso móvel somaram 37.595 ms; os outros 219 casos somaram 3.337.766 ms. Durações acumuladas, não economia comprovada. A CI repetiu o job inteiro, sem dispensar testes.

- 24/12/2026 — Local sobre f180767. G4 implementado e verificado localmente: fluxo consultivo separado após CI verde de push interno na main, sem credenciais de teste, publicação ou aprovação. Leitor de artefatos anônimos conferido no run 51555406919, ambas as matrizes sem histórico suficiente. Controles de alerta e rejeição de entradas inválidas; execução hospedada e cinco amostras limpas comparáveis por caso ainda pendentes.

- 24/12/2026 — Classificação local por duração com dados reais de #382; sem amostras suficientes para declarar regressão.

- **23/12/2026 — local após e0329dd:** G4: geração de histórico diagnóstico por matriz e tentativa, sem títulos nem anexos. Coleta no Actions e alertas com cinco amostras equivalentes ainda pendentes.

- **23/12/2026 — G4, controle negativo em 6411716:** --list real de cada configuração identificou 221 pendentes e zero limpos, mas permitia criar histórico sem execução. fromObservation agora rejeita linha sem tentativa; descoberta permanece disponível para o inventário. Busca por fromObservation e suiteSources em scripts e testes. Sem uso de conta ou mudança na CI em curso.

- **23/12/2026 — G4/B4 sobre 480f1c4:** suiteSources diferencia alterações versionadas de asserções, fixtures, scripts, configurações Playwright e package.json mesmo com IDs idênticos. Comparação conservadora: sem esse campo (inclusive observações do #381) não combinar históricos nem tentativas; leitura de contagens continua disponível. Não atesta alterações locais fora do Git. Busca por fromObservation, suiteDigest e ci-smoke-observation; 85/85 focados. Sem alterar o PR. Reversão segura: manter validação integral e não agregar históricos.

- **23/12/2026 — G4 sobre dfd75a7:** fromObservation separa históricos por runtime, workflow, inventário, dependências, ambiente e parâmetros do build. Recusa relatórios incompletos. Controle sintético com cinco amostras do legado: a regressão sinaliza no legado, não no Vite com o mesmo ID. Busca por ci-efficiency em ci-pilot e unitários; 85/85 focados. Adaptador local sem persistência automática, não aprova gates. Reversão: não consumir o adaptador.

- **22/12/2026 — verificação local sobre 2a01bdb:** G4 parcial: CLI --alerts gera avisos sem títulos com histórico comparável e rejeita erro global. Ainda não consome histórico automaticamente no Actions.

- **22/12/2026 — piloto local sobre 531a689:** G4: formatação de alertas sanitizados a partir da mediana comparável. Testes sintéticos, sem envio de mensagens.

- **22/12/2026:** comparação local por caso com ambiente e conteúdo de suíte coincidentes. Mediana de cinco ou mais amostras limpas distintas; alerta informativo a partir de 1 s e 50% simultaneamente. Falta validar os identificadores na base integrada.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Regressões de duração no plano de redução de espera.
- **O que se planeja fazer:** Comparar cenários equivalentes contra histórico robusto e destacar regressões sem afrouxar limites.
- **Recursos/arquivos principais envolvidos:** scripts consultivos, testes unitários, documentação CI-OPT.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** summarize compara duração com mediana de casos limpos equivalentes. Sem limiar bloqueante. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-H] - Cache de ferramentas

- 24/12/2026 — Local sobre f180767. H3: nas quatro integrais recentes com --only-shell, oito instalações entre 6 e 9 s. Manter instalação enxuta; não ativar cache de executáveis sem pares reais de restauração e verificação.

- **23/12/2026 — local após e0329dd:** H3: instalação somente do shell sem interface nos quatro caminhos da CI e chave npm do quick pelos três locks. Sem cache de executáveis nem ganho remoto declarado.

- **22/12/2026 — piloto local sobre 531a689:** H3: ensaio de custo do Chromium inclui restauração e verificação. Sem restauração real; ainda faltam amostras confiáveis.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Cache de ferramentas no plano de redução de espera.
- **O que se planeja fazer:** Separar chaves por confiança, plataforma, versões e dependências; excluir sessões e dados de usuário.
- **Recursos/arquivos principais envolvidos:** scripts consultivos, testes unitários, documentação CI-OPT.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** cacheKey separa confiança, versões e dependências. Cache npm existente mantido; nenhum dado gravado. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-I] - Ordem por risco

- **22/12/2026 — piloto local sobre 531a689:** I2: executor local por prioridade com travas simuladas. Aguarda todos os grupos do lote e exige liberação comprovada antes do próximo. Sem execução autenticada.

- **22/12/2026:** simulação de múltiplas ondas com prioridade por impacto, falhas e duração entre grupos disponíveis. 36 testes locais CI-OPT verdes, sem mudança do workflow.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Ordem por risco no plano de redução de espera.
- **O que se planeja fazer:** Priorizar conjuntos afetados e falhas recorrentes sem romper grupos seriais nem pré-requisitos.
- **Recursos/arquivos principais envolvidos:** scripts consultivos, testes unitários, documentação CI-OPT.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** batch ordena grupos prontos por impacto e histórico, com uma única conta compartilhada por lote. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CI-OPT-J] - Eficiência da CI

- 25/12/2026 — J2 parcial: comparação local de duas tentativas por matriz, com validação sintética. Os 219 casos fora do filtro somaram 3.562.248 ms na primeira tentativa de 51767546094, não são economia observada. Medição local --cost dos artefatos remotos da tentativa 2: 37.595 ms necessários e 3.337.766 ms extras limpos; sem recibos de confiança nem dispensa do gate. Placar local mantido 31/22/0.

- 24/12/2026 — Local sobre f180767. J6: medição integrada por etapa com node scripts/ci-run-timing.cjs --budget 51100874336 51355947751 51455436224 51555406919 51576553901 51593403670. Seis integrais de tentativa única: 124 s instalando Chromium (mediana 8,5 s), 33.221 s de etapas smoke incluindo build e CSP no Vite. #385: 14 s de instalação em cada integral; 5.463 e 5.679 s de smoke no mesmo SHA. Não é cobrança, economia causal nem autorização de reuso.

- 24/12/2026 — J: após #382, diagnóstico local de logs sem identificação de etapa no gh. Leitura alternativa da API limitada ao job e intervalo de uma etapa de observação bem-sucedida, uma linha válida e apenas contagens, sem aprovar CI. Três testes passaram. Jobs 159007424338 e 159033263304: legado 211 limpos e 10 pendentes; Vite 221 limpos, zero ausentes. Não registra logs brutos no repositório. Integração pendente.

- **23/12/2026 — local após e0329dd:** J2/J6: --steps separa instalação do Chromium e smoke sem recontar jobs transportados. No #381, 217 casos fora do filtro somaram 3.552.349 ms de casos na primeira tentativa, não economia de relógio.

- **23/12/2026 — piloto local após #380:** J6 iniciada: ci-run-timing.cjs --summary consolidou quatro runs do #379 em seis tentativas. União de intervalos 18.470 s; 55 s sobrepostos. Economia não comprovada.

- **22/12/2026 — verificação local sobre 2a01bdb:** J3/J4 locais: extração real por tentativa do #379 e comparação de concorrência pública. Repetições somam 9.636 s de execução, não economia. Conferir metodologia em CI_OPT_POLITICAS.

- **22/12/2026:** comparação pública em 6abea3f, 26/26 em cada uma das quatro execuções (1 → 2 workers): legado 110485,333 → 63594,605 ms; Vite 111906,735 → 63720,223 ms. J4 iniciado, sem extrapolar uma amostra local para CI integral. Limites em CI_OPT_POLITICAS.md. Em B4/J2, revisão de consumidores por busca de ci-smoke-report e reconcile: métrica local de casos extras separada da reconciliação estrita, com conferência de projeto na repetição. Sem mudança nos workflows.

- **22/12/2026:** ci-efficiency.cjs emite histórico mínimo v1 sem relatórios brutos; tentativas do mesmo run não multiplicam amostras. 38/38 testes locais ci-*.test.js. Sem ativação remota ou economia medida. Limites em CI_OPT_POLITICAS.md.

- **22/12/2026:** ci-run-timing.cjs separa tempo ativo, soma de jobs, atraso inicial e intervalo entre tentativas. Ensaios de leitura nos runs 50892827732 e 50908320637: repetições de 40 min 15 s e 58 min 07 s. 30/30 testes locais CI-OPT. Sem extrapolar economia nem alterar a CI.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 21/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Eficiência da CI no plano de redução de espera.
- **O que se planeja fazer:** Distinguir fila, tempo decorrido, tentativas, falhas e economia mensurável, sem expor conteúdo dos testes.
- **Recursos/arquivos principais envolvidos:** scripts consultivos, testes unitários, documentação CI-OPT.
- **21/12 — [simulação local](../estado-atual/CI_OPT_POLITICAS.md):** Relatório local separa fila, duração, soma de casos, instabilidade e repetições; economia ainda não medida. 19/19 testes do conjunto CI-OPT; integração pendente.

### [CONTRATOS-324] - Validação proporcional dos consumidores

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 11/10/2026.
- **Data de conclusão:** 21/12/2026.
- **Propósito:** evitar regressões em fluxos que dependem de contratos alterados.
- **O que se planeja fazer:** exigir inventário e migração proporcionais, distinguir falhas preexistentes, avaliar plataformas afetadas e separar validação intermediária da integral. Comunicar às frentes após integração.
- **Recursos/arquivos principais envolvidos:** AGENTS.md e documentation/PADRAO-DOCUMENTACAO.md.
- **O que foi feito:** #324 mesclado em 8c4b7c9. Preflight da main 50794564268 aprovado em 26 s. Comunicados UI/UX, Bugs, Docs e Automações. A ativação da CI incremental depende do #367.
- **Alinhamento:** quatro complementos integrados sem alterar o aplicativo ou os workflows.

> 21/12/2026 · Principal: evidências do #297 conciliadas nas seções de C14-F2, C14-G e INC-I2-AUTH-T0 e nos respectivos documentos, preservando as conclusões posteriores.

### [CI-INCREMENTAL] - Validação proporcional do Trofia

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** 22/12/2026.
- **Propósito:** reduzir repetições em rascunhos sem substituir a validação integral.
- **O que se planeja fazer:** classificar impacto, isolar casos afetados, serializar testes autenticados e validar a integração completa antes de aprovar.
- **Recursos/arquivos principais envolvidos:** workflows, scripts/ci-incremental.js e CI_INCREMENTAL.md do ramo #367.
- **O que foi feito:** #367 integrado em 35c2d29 após validação integral de 0e98220 sobre 73d696b. Rascunhos selecionam verificações por escopo; revisão e main mantêm a matriz integral. Main verde na tentativa 2 de 50989503112, preflight 50989503086 aprovado. Sem mudança no aplicativo.
- **Alinhamento:** objetivo de seleção em draft atendido; o modo parcial não substitui aprovação integral nem comprova economia.

### Revisão editorial 1.2 dos snapshots de setembro e novembro de 2026

- **Status:** concluído — **Chat:** Trofia-Docs.
- **Data de início:** 21/12/2026 (integração).
- **Data de conclusão:** 21/12/2026.
- **Propósito:** permitir a leitura e a edição dos relatórios com o padrão visual aprovado, preservando as datas de corte.
- **O que se planeja fazer:** substituir oito Word, incluir oito PDFs, conferir a navegação e os arquivos na main e registrar o resultado da integração.
- **Recursos/arquivos principais envolvidos:** `documentation/snapshots/2026-09-01/`, `documentation/snapshots/2026-11-01/` e os índices documentais.
- **O que foi feito:** os oito Markdown coincidem com as fontes da reedição. A revisão preserva os nomes dos DOCX e usa os mesmos nomes nos PDFs.
- **Alinhamento:** concluído conforme autorizado no PR #371. Na main em `7ca8043`, os 16 arquivos conferem byte a byte com a revisão 1.2, os oito Markdown históricos permanecem idênticos e os 24 links do índice têm destino válido. Preflight aprovado no PR (50775320632) e na main (50775459700).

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
- Falta validar a recuperação no Android com uma versão distribuída que contenha a correção.


### [PERF-BACKUP-EXPORT] - Espera acumulada na exportação completa

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** 17/12/2026.
- **Propósito:** reduzir a espera por históricos longos sem perder dados do backup.
- **O que se planeja fazer:** isolar o custo por data, limitar o paralelismo, testar integridade e falha, validar o ciclo completo nos dois navegadores do #359 e depois na main; registrar os resultados pós-merge.
- **Recursos/arquivos principais envolvidos:** runtime Firebase modular, testes unitários e Playwright, BUG_DIARIO_DESPENSA_AUDITORIA.
- **O que foi feito:** após downloads de 63,275 s e 64,123 s na tentativa 2, a exportação diária passou a usar lotes de seis datas. Simulação com saída idêntica, 1.602 unitários e build verdes.
- **Alinhamento:** escopo aprovado atendido. #359 (72b3a3f), total compartilhado: 11 h 51 min 47 s; CI do PR: 2 h 52 min 23 s (54 s leve + 2 h 51 min 29 s pesado). Main verde: 50157019165 (24 s) e 50157019123 (1 h 05 min 11 s), Vite 205/205 e CSP aprovado.

### [LANCAMENTO-GRATUITO] - Gate gratuito e auditoria de consumo de IA

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** separar a estreia gratuita da cobrança e identificar o risco de custo e indisponibilidade da IA.
- **O que se planeja fazer:** revisar ordem e versões, auditar limites e custos por cenário, distinguir configurações versionadas de consumo real e registrar decisões pendentes. Não ativar cobrança ou mudar cotas.
- **Recursos/arquivos principais envolvidos:** ROADMAP, VERSIONING, Worker, Gemini e C14-F1.
- **O que foi feito:** C16 e C25 precedem C30; [auditoria dos custos de IA](AUDITORIA_CUSTOS_IA.md) separa capacidade de gasto e registra cenários não medidos. Planejamento integrado no #369 (`c721e3d`), sem alterar cotas ou ativar cobrança.

### [BUG-BACKUP-APPEND-INTEGRITY] - Importação Anexar fail-closed

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** 17/12/2026.
- **Propósito:** impedir que uma leitura indisponível durante a importação em modo Anexar seja interpretada como despensa vazia e possa substituir dados atuais com confirmação de sucesso.
- **O que se planeja fazer:** preparar todas as leituras necessárias antes de qualquer escrita, abortar a importação em falha de leitura, preservar o item atual em colisões de identidade da despensa e cobrir erro, colisão, inclusão e Substituir com regressões UMD/ESM.
- **Recursos/arquivos principais envolvidos:** `firebase-backup-internal.js`, `firebase-backup-merge-internal.js`, `tests/unit/firebase-backup-internal.test.js`, `tests/unit/firebase-backup-merge-internal.test.js` e `bug-inventory.txt`.
- **O que foi feito:** a importação agora prepara todas as leituras Anexar antes de qualquer escrita e rejeita leitura indisponível com código sanitizado; colisão de identidade em `pantry_v2` preserva o item atual e ainda inclui itens novos. Passaram preflight sem avisos, 1.596 unitários, build Vite e contratos focados UMD/ESM. PR #358 mesclado em 17/12/2026 às 08:02:21 UTC (`7841b71`); na main, preflight 50006117254 (30 s) e CI 50006117352 (1 h 0 min 41 s) verdes.
- **Tempo decorrido:** 18 h 57 min 9 s
- **Minutos de CI:** 59 min 8 s (32 s leve + 58 min 36 s pesado)
- **Alinhamento:** integral no escopo Anexar; sem mudança em Substituir nem garantia de rollback de escritas.

### [BUG-DAILY-STATUS-RAW-THRESHOLDS] - Status do Diário com limiares reais

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** 17/12/2026.
- **Propósito:** impedir que arredondamento de percentuais transforme proteína ainda abaixo da meta ou calorias acima do limite em mensagem tranquilizadora, sem penalizar no histórico uma diferença proteica residual de medição.
- **O que se planeja fazer:** decidir o status e os toasts ao vivo com valores não arredondados e estritos; registrar em semanas/metricas passadas proteína entre 99% e menor que 100% como cumprida dentro da tolerância de produto de 1%, sem alegar precisão clínica nem aplicar tolerância extra a calorias.
- **Recursos/arquivos principais envolvidos:** `nutrition-tracker-controller.js`, `daily-nutrition-model.js`, `week-aggregator.js`, testes unitários de diário/semana e `BUG_DIARIO_DESPENSA_AUDITORIA.md`.
- **O que foi feito:** auditoria confirmou que o controlador arredonda antes de `classifyDiaryStatus`; o exemplo 149,5 g/150 g e 2.308/2.000 kcal chegava como 100%/115%. O classificador agora recebe percentuais brutos; toasts permanecem estritos. O agregador semanal marca 99% a menor que 100% como `met-within-tolerance` apenas fora do dia corrente. Preflight sem avisos, 1.598 unitários e build Vite passaram. A implementação foi isolada após conferir o PR UIUX C26-B: ele só acrescenta lembrete de água nas linhas iniciais do controlador e não altera modelo diário, agregador semanal nem o bloco de status.
- **Alinhamento:** escopo aprovado atendido. #359 (72b3a3f), total compartilhado: 11 h 51 min 47 s; CI do PR: 2 h 52 min 23 s (54 s leve + 2 h 51 min 29 s pesado). Main verde: 50157019165 (24 s) e 50157019123 (1 h 05 min 11 s), Vite 205/205 e CSP aprovado.

### [PERF-PANTRY-SINGLE-SORT] - Eliminar ordenação redundante da despensa

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** 17/12/2026.
- **Propósito:** evitar ordenar duas cópias idênticas da despensa quando não há busca, sem mudar ordem, locale ou consumidores.
- **O que se planeja fazer:** reutilizar a coleção ordenada quando busca estiver vazia, manter coleções distintas somente quando necessário e provar equivalência funcional antes/depois.
- **Recursos/arquivos principais envolvidos:** `nutrition-tracker-controller.js`, `pantry-screen.js`, `add-screen.js` e testes unitários de despensa.
- **O que foi feito:** auditoria contou duas ordenações equivalentes sem busca; não foi alegada lentidão perceptível. O controlador agora ordena a coleção completa uma vez e a reutiliza sem filtro; com busca, preserva a coleção filtrada e sua ordenação própria. Locale e comparador não mudaram. Preflight sem avisos, 1.598 unitários e build Vite passaram. A inspeção do PR UIUX C26-B não encontrou alteração no bloco de despensa.
- **Alinhamento:** escopo aprovado atendido. #359 (72b3a3f), total compartilhado: 11 h 51 min 47 s; CI do PR: 2 h 52 min 23 s (54 s leve + 2 h 51 min 29 s pesado). Main verde: 50157019165 (24 s) e 50157019123 (1 h 05 min 11 s), Vite 205/205 e CSP aprovado.

### [DEDUP-A] - Comparação local de alimentos

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar duplicação acidental sem impedir variantes legítimas.
- **O que se planeja fazer:** Normalizar nomes, códigos e bases nutricionais; classificar candidatos com dados suficientes e medir custo.
- **Recursos/arquivos principais envolvidos:** Despensa, DEDUP_DESPENSA.md.
- **O que foi feito:** food-entry.js: índice por nome, código e faixas de energia; comparação somente entre bases compatíveis, sem converter ausência em zero. PR #361 integrado em `354981c` após CI verde em `6918d99`. Main: preflight `50764278963` e CI `50764278973` verdes na conclusão da segunda tentativa; revisão em dispositivo pendente.

### [DEDUP-B] - Revisão antes de salvar

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar duplicação acidental sem impedir variantes legítimas.
- **O que se planeja fazer:** Mostrar diferenças em PT/EN/ES e distinguir revisar, descartar o novo cadastro ou as alterações, pular um item de importação e salvar mesmo assim.
- **Recursos/arquivos principais envolvidos:** Despensa, DEDUP_DESPENSA.md.
- **O que foi feito:** nutrition-tracker-controller.js, generic-dialog.js, pantry-screen.js e one-ui.css: revisão PT/EN/ES, inclusive edição sem o próprio ID e código do Open Food Facts. O editor RV-09 volta ao registro sem selecionar um ID descartado. PR #361 integrado em `354981c` após CI verde em `6918d99`. Main: preflight `50764278963` e CI `50764278973` verdes na conclusão da segunda tentativa; revisão em dispositivo pendente.

### [DEDUP-C] - Importação em lote

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar duplicação acidental sem impedir variantes legítimas.
- **O que se planeja fazer:** Comparar a entrada com a despensa e itens anteriores do lote antes da escrita, preservando a semântica de restauração.
- **Recursos/arquivos principais envolvidos:** Despensa, DEDUP_DESPENSA.md.
- **O que foi feito:** food-entry.js, backup-modal.js e firebase-backup-internal.js: CSV e restauração JSON com decisões antes da escrita, proteção do ID existente em Anexar e rechecagem da despensa. CSV restrito ao editor vazio da biblioteca, fora do registro de refeição. PR #361 integrado em `354981c` após CI verde em `6918d99`. Main: preflight `50764278963` e CI `50764278973` verdes na conclusão da segunda tentativa; revisão em dispositivo pendente.

### [DEDUP-D] - Auditoria da despensa existente

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar duplicação acidental sem impedir variantes legítimas.
- **O que se planeja fazer:** Localizar possíveis duplicados antigos sob demanda, sem exclusão automática.
- **Recursos/arquivos principais envolvidos:** Despensa, DEDUP_DESPENSA.md.

### [DEDUP-E] - Exceções confirmadas

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar duplicação acidental sem impedir variantes legítimas.
- **O que se planeja fazer:** Memorizar distinções voluntárias e invalidar a decisão quando mudar a composição.
- **Recursos/arquivos principais envolvidos:** Despensa, DEDUP_DESPENSA.md.

### [C14-F2-DEPLOY-DEPENDENCIAS] - Publicação controlada do lockfile já aprovado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** levar às três Functions o lockfile de produção validado no PR #308, sem confundir merge de código com atualização do artefato publicado.
- **O que se planeja fazer:** conferir baseline, revisão de retorno, build/runtime e invocadores; publicar seletivamente uma Function por vez com verificação pós-deploy; repetir provas funcionais proporcionais e auditar o artefato publicado; registrar ou executar rollback diante de regressão. Não revogar `roles/editor` nesta etapa.
- **Recursos/arquivos principais envolvidos:** três Functions de exclusão de conta, `functions/package-lock.json`, revisões Cloud Run, IAM de invocação, Scheduler e inventário C14-F2.
- **O que foi feito:** o PR documental #309 foi mesclado em `48b4de4` após 47 min 4 s, com 31 s de CI leve e nenhum CI pesado; as mesmas métricas constam na descrição do PR. Leitura administrativa de 09/10 confirmou as três Functions `ACTIVE`, Node 22, com identidades dedicadas de build/runtime e revisões/source generations ainda datadas de 04/10, anteriores ao PR #308. O ensaio de deploy seletivo do processador com filtro de codebase `functions:account-deletion:processAccountDeletionTask` terminou verde; o filtro sem codebase não correspondia a nenhuma Function. O deploy real somente de `processAccountDeletionTask` concluiu com código 0: nova revisão `00005-nek`/source geração `1791498402921587`, `ACTIVE`, 100% no latest, build/runtime dedicados e exatamente os dois invocadores esperados. O ZIP publicado contém o lockfile aprovado. Uma prova única em produção com conta nova descartável foi aceita pelo callable e confirmou Auth, marcador e job removidos, lock selado e artefatos de prova limpos, código de saída 0. Em seguida, o deploy seletivo somente de `requestAccountDeletion` criou a revisão `00006-mud`/source geração `1791500599240732`, `ACTIVE` em Node 22, 100% latest, identidades dedicadas e invocador público esperado; o ZIP publicado corresponde ao lockfile aprovado. A segunda prova única com outra conta inédita descartável passou sob o callable novo: resposta aceita, Auth/marcador/job removidos, lock selado e artefatos da prova limpos, exit code 0. Por fim, PATCH restrito à source do reconciliador publicou revisão `00005-wuc`/geração `1791504743676167`, `ACTIVE` em Node 22, identidades dedicadas, 100% latest, invocador OIDC único e ZIP com o lockfile aprovado; Scheduler/OIDC permaneceram iguais. A primeira execução natural pós-revisão ocorreu às 00:26 UTC com status 0 e HTTP 200, sem 401/403 nos metadados Cloud Run consultados. `roles/editor` não foi alterada; a decisão sobre sua revogação permanece separada da publicação das dependências.
- **Alinhamento:** 100% do escopo aprovado desta publicação: as três Functions receberam o lockfile aprovado, foram verificadas nas revisões publicadas e passaram as provas proporcionais. O PR documental #311 foi mesclado em `75c5c0e`; `roles/editor` permanece intacta e sua avaliação está separada em `SEC-IAM-EDITOR-RESIDUAL`, sem declaração de risco eliminado.

### [DOC-C14-F2-312] - Métricas pós-merge do encerramento C14-F2

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** registrar as métricas comprovadas do PR documental que marcou a C14-F2 como concluída.
- **O que se planeja fazer:** copiar duração e CI reais do #312 para o histórico e a descrição do PR, sem alterar produção ou IAM.
- **Recursos/arquivos principais envolvidos:** PR #312, histórico da frente Principal e inventário C14-F2.
- **O que foi feito:** o PR #312 foi mesclado em `358be0f`; do primeiro commit ao merge foram 1 h 1 min 24 s, com 24 s de CI leve e nenhum pesado (run `37922999330`), valores idênticos aos da descrição do PR.
- **Alinhamento:** 100% do registro pós-merge; `roles/editor` segue intacta em tarefa separada.

### [SEC-IAM-EDITOR-RESIDUAL] - Avaliação separada da role Editor na conta Compute padrão

- **Status:** concluído, condicionado ao merge deste registro pós-merge — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** 01/11/2026, condicionada ao merge deste registro pós-merge.
- **Propósito:** decidir com segurança se e quando remover `roles/editor` da conta Compute padrão, sem manter indefinidamente aberta a C14-F2 já implantada.
- **O que se planeja fazer:** reconfirmar os consumidores e a cobertura de auditoria após as migrações, classificar as três perdas históricas e o recurso sem suporte do replay, simular um corte atualizado com permissões mínimas e rollback verificável; propor a revogação somente mediante evidência suficiente e autorização específica, sem mutação IAM nesta tarefa preparatória.
- **Recursos/arquivos principais envolvidos:** política IAM do projeto, conta Compute padrão, Cloud Asset Inventory, Policy Simulator, Cloud Audit Logs, Functions/Cloud Run/Scheduler/Tasks e inventário C14-F2.
- **O que foi feito:** a auditoria Tarefa 0 de 09/10 reconfirmou `roles/editor` na conta Compute padrão, três Functions e o Scheduler com identidades dedicadas, seis builds dedicados e dois builds antigos na conta padrão anteriores à migração; a busca de IAM indexado achou somente o binding de projeto. Logs visíveis não mostraram uso recente, mas a cobertura do replay ainda não alcança seguramente a migração de 04/10 e contém recurso sem suporte. Revogação não liberada; nenhum IAM ou serviço foi alterado.

### [DOC-SEC-IAM-314] - Métricas pós-merge da auditoria Editor residual

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** registrar o fechamento documental da Tarefa 0 sem antecipar a decisão sobre `roles/editor`.
- **O que se planeja fazer:** copiar duração e CI reais do #314 para o histórico, inventário e descrição do PR.
- **Recursos/arquivos principais envolvidos:** PR #314, `RESUMO-STATUS.md`, histórico Principal e inventário C14-F2.
- **O que foi feito:** o #314 foi mesclado em `a2b0c32` após 26 min 19 s do primeiro commit, com 25 s de CI leve e 0 min de CI pesado no run `37941710844`; a revogação da role segue não autorizada.
- **Alinhamento:** 100% do registro pós-merge; não houve alteração IAM.

### [C14-F2-DEPENDENCIAS] - Revisão de alertas transitivos das Functions

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 08/10/2026.
- **Data de conclusão:** 08/10/2026.
- **Propósito:** encerrar a parte de dependências da C14-F2 sem confundir a classificação do registry com exposição efetiva do runtime.
- **O que se planeja fazer:** identificar os caminhos das dependências transitivas afetadas no lockfile atual, preparar apenas versões corrigidas compatíveis, validar testes e CI antes de propor publicação seletiva; registrar qualquer exceção comprovada.
- **Recursos/arquivos principais envolvidos:** `functions/package.json`, `functions/package-lock.json`, Firebase Admin/Functions, npm audit, emuladores e CI autenticado.
- **O que foi feito:** auditoria inicial em 08/10 encontrou seis alertas transitivos de produção (um crítico, dois altos e três moderados) no lockfile da `origin/main`. O PR #308 atualizou apenas versões compatíveis no lockfile, reduzindo `npm audit --omit=dev` a zero alertas locais; passou `npm ci`, Functions 62/62 com 12 skips próprios dos emuladores, emuladores 74/74, `npm test` local com 1.525/1.525 unitários e cutover 60/60. Preflight remoto `37839291798` e CI autenticado em Node 22 `37839291948` passaram, com 137 casos legados + 10 skips estruturais, 147 Vite e `SMOKE_OUTCOME: success`. O PR foi mesclado em `127def2` após 1 h 6 min 42 s, com 47 min 59 s de CI (30 s leve + 47 min 29 s pesado). Nenhuma Function foi publicada por esta etapa; `roles/editor` permanece e a C14-F2 geral não está concluída.
- **Alinhamento:** 100% da atualização compatível de código e dos gates; o benefício de segurança ainda não foi comprovado no runtime publicado.

### [DOC-C14-F2-304] - Registro pós-merge do build e retry descartável

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 04/10/2026.
- **Data de conclusão:** 08/10/2026.
- **Propósito:** registrar com métricas comprovadas a publicação das identidades de build dedicadas e as provas operacionais já realizadas, sem confundir isso com a revogação de `roles/editor`.
- **O que se planeja fazer:** conciliar resumo, histórico, inventário IAM e descrição do PR #304 após o merge documental.
- **Recursos/arquivos principais envolvidos:** PR #304, três Cloud Functions, Scheduler, IAM Cloud Run e inventário C14-F2.
- **O que foi feito:** PR documental #304 mesclado em `59dd9bc`; tempo decorrido de 3 d 20 h 48 min 52 s; cinco preflights verdes totalizaram 2 min 27 s (2 min 27 s leve + 0 min pesado), iguais à descrição corrigida do PR. As três Functions seguem com build e runtime dedicados. A leitura de 08/10 encontrou 146 ativos pesquisáveis e apenas `roles/editor` como binding direto indexado da conta Compute. Replay atual: 832 acessos, três perdas históricas anteriores à migração de build e um erro de cobertura; a role permanece, sem autorização técnica para removê-la. O registro complementar #306 foi mesclado em `840a5ce` após 15 min 2 s e 2 min de CI documental (2 min leve + 0 min pesado).
- **Alinhamento:** 100% do registro documental; C14-F2 ainda em andamento.

### [INC-I2-LEGACY-RELOAD] - Diagnóstico da restauração após troca de idioma

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 05/10/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** identificar a etapa em que o bootstrap legado fica em “Entrando...” após reload durante o gate I2.
- **O que se planeja fazer:** examinar a falha preservada, acrescentar somente fases fixas e captura sanitizada ao caminho de reload do teste, validar o contrato e reproduzir um recorte autenticado controlado, sem alterar a implementação I2, Auth, App Check, Firestore, timeout ou retry. Após a recorrência de 08/10, distinguir no legado renovação de token, expiração do prazo interno e hidratação da UI por marcadores fixos, mantendo as mesmas expectativas e prazos.
- **Recursos/arquivos principais envolvidos:** `nutrition-tracker.jsx`, cópia controlada `app.js`, `tests/smoke/test-helpers.js`, `tests/unit/smoke-console-filter.test.js` e PR UIUX #293.
- **O que foi feito:** o primeiro gate da UIUX passou 1.524 unitários e 160/161 casos legados; `temporal-field.visual.spec.js` parou após troca de idioma com `#loading` por 15 s. A instrumentação do PR #305 passou os gates e foi mesclada em `88ad052` em 08/10. Após incorporá-la localmente, a UIUX obteve recortes focados 63/63 em legado e Vite, mas o gate integral legado terminou com 145 aprovações e 16 falhas transversais de `#loading`: 13 em `auth-restore`, duas em `profile-ready` e uma espera sem fase; Vite/cutover não rodaram. Os artefatos foram preservados, sem commit/push novo da UIUX. O Principal confirmou que `auth-restore` ainda inclui a renovação do token e seu timer interno de 8 s; uma ocorrência `profile-ready` já mostrava conteúdo da UI atrás do splash. Novos marcadores fixos separam renovação, timeout, hidratação e pedido de ocultação; o teste sanitizado passou 9/9 e `npm test` local terminou com código 0 e cutover 60/60, mas sem cenários autenticados locais. No PR draft #310, o preflight `37852620056` e o CI autenticado `37852620011` passaram; o CI registrou 137 aprovações e 10 skips estruturais no legado, 147 aprovações no Vite e `SMOKE_OUTCOME: success`. Em 09/10, uma reprodução isolada sobre a base local UIUX `bf6ba13` com os marcadores do Principal passou 151 casos legados + 10 skips, 161 casos Vite e smoke CSP, sem `#loading`; o resultado não invalida as 16 falhas anteriores. A I2 continua bloqueada até a intermitência ser classificada e a UIUX validar a entrega funcional.

- **Marco pós-merge:** o PR #310 integrou os marcadores no merge `35698f6` em 09/10/2026, após 7 h 53 min 38 s e 2 h 15 min 31 s de CI do PR (1 min 12 s leve + 2 h 14 min 19 s pesado). O chat UIUX foi instruído a incorporá-los e repetir o gate do #293. A investigação continua em andamento: as 16 falhas anteriores de `#loading` não têm causa comprovada.

### [INC-I2-BOOTSTRAP-PHASE] - Fase fixa do bootstrap autenticado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 04/10/2026.
- **Data de conclusão:** 04/10/2026.
- **Propósito:** tornar discriminável a próxima ocorrência intermitente de `#loading` sem revelar a conta descartável.
- **O que se planeja fazer:** publicar um marcador de fase enumerado no bootstrap Vite, incluí-lo no diagnóstico sanitizado do smoke e provar que valores desconhecidos não entram no relatório; sem alterar Auth, App Check, Firestore, timeout ou retry.
- **Recursos/arquivos principais envolvidos:** `src/App.jsx`, `tests/smoke/test-helpers.js`, `tests/unit/smoke-console-filter.test.js`, PR UIUX #293 e `INC-I2-AUTH-DIAGNOSTICS.md`.
- **O que foi feito:** a recorrência do CI UIUX `37213604958` parou antes da I2 funcional com `#loading` sem pedido de ocultação; a fase pendente ainda não era observável. O PR #303/merge `bf4ea77` integrou marcador e whitelist após recorte 28/28, `npm test` completo e CI autenticado `37222460191` verde. O UIUX recebeu o commit para repetir o gate do #293. A nova falha no legado é tratada em `INC-I2-LEGACY-RELOAD`.
- **Alinhamento:** 100% da instrumentação Vite aprovada; não equivale à resolução do incidente nem à conclusão da I2.

### [DOC-C14-G-301] - Métricas pós-merge do encerramento C14-G

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 04/10/2026.
- **Data de conclusão:** 04/10/2026.
- **Propósito:** alinhar o registro final da C14-G às métricas reais do PR documental #301.
- **O que se planeja fazer:** registrar tempo do primeiro commit ao merge e duração integral dos preflights, sem alterar o escopo funcional.
- **Recursos/arquivos principais envolvidos:** PR #301, histórico Principal, resumo e rollout C14-G.
- **O que foi feito:** PR #301 mesclado em `bcdf6fd`; tempo decorrido de 1 h 6 min 37 s; CI de 1 min 21 s (1 min 21 s leve + 0 min pesado), em três preflights verdes. A descrição do PR contém os mesmos valores.
- **Alinhamento:** 100%; documentação e publicação já comprovadas, sem nova mudança funcional.

### [DOC-C14-F2-302] - Métricas pós-merge da auditoria complementar

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 04/10/2026.
- **Data de conclusão:** 04/10/2026.
- **Propósito:** manter rastreável o custo real do registro Cloud Asset e build, sem declarar a F2 encerrada.
- **O que se planeja fazer:** registrar o tempo até o merge e os dois preflights do PR #302 nos documentos pertinentes.
- **Recursos/arquivos principais envolvidos:** PR #302, resumo, histórico Principal e inventário IAM C14-F2.
- **O que foi feito:** PR #302 mesclado em `911c727`; tempo decorrido de 32 min 26 s; CI de 58 s (58 s leve + 0 s pesado). A descrição do PR contém os mesmos valores.
- **Alinhamento:** 100% do registro documental; a C14-F2 continua em andamento.

### [INC-I2-AUTH-T0] - Auditoria das falhas autenticadas do gate I2

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** distinguir falha real de Auth, App Check, Firestore ou teardown de intermitência externa antes de liberar o PR #293.
- **O que se planeja fazer:** confrontar as duas tentativas do CI e os artefatos com bootstrap, rede, lease e restauração das fixtures, sem alterar a I2 nem dados reais.
- **Recursos/arquivos principais envolvidos:** run `36590911079`, artefatos `11046177805`/`11052475783`, `tests/smoke/authenticated-flows.spec.js`, `tests/smoke/test-helpers.js` e coordenador autenticado.
- **O que foi feito:** o CI `36694910642` revelou dois bootstraps desktop presos sem causa comprovada. O diagnóstico sanitizado foi integrado à main no PR #295, merge `0823472`; o CI UIUX `37213604958` voltou a mostrar `#loading` em um caso Vite mobile antes da I2 funcional, sem fase assíncrona observável. A investigação continua aberta; a nova fase fixa é tratada em `INC-I2-BOOTSTRAP-PHASE`.

### [INC-I2-HARNESS] - Diagnóstico sanitizado de navegador e rede

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 04/10/2026.
- **Propósito:** permitir que a próxima falha autenticada revele o endpoint e a fase sem expor dados da conta.
- **O que se planeja fazer:** registrar domínio, caminho redigido, método, status, fase e tipo de falha; preservar o gate e corrigir somente um defeito de teardown ou runtime comprovado.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/test-helpers.js`, `tests/smoke/authenticated-flows.spec.js`, `tests/unit/smoke-console-filter.test.js` e guia operacional dos smokes.
- **O que foi feito:** instrumentação e restauração fail-closed passaram no CI `36654210219`; o diagnóstico DOM de campos fixos passou na suíte local e em CI autenticado. O PR #295 foi mesclado em `0823472`, com métricas pós-merge no histórico/PR. A causa do `#loading` não foi declarada resolvida; a fase adicional é uma investigação separada.
- **Alinhamento:** 100% para o harness aprovado, sem atribuir a ele uma correção de runtime.

> Retrato do checkpoint `0.11.0-beta`, atualizado sobre a `main` no merge `13bd540`, em 13/09/2026. Este resumo prioriza fatos verificáveis no repositório e nos PRs; não substitui o roadmap.

## O que está implementado e funcionando hoje

- **Versão nomeada:** checkpoint `0.11.0-beta` preparado no pacote, Android `versionName`, rótulo, aviso trilíngue e tutorial pontual de score/avaliação. A build corrigida versionCode 12 foi instalada pela Play Store e validada fisicamente em 01/09/2026; o `versionCode` não é determinado pelo Git porque esse campo é ajustado localmente antes dos uploads.
- **Aplicação web e Android:** build Vite em produção, GitHub Pages e projeto Capacitor Android com publicação em teste interno. Publicação iOS não está concluída.
- **Autenticação e dados:** Firebase Auth, Firestore modular, App Check, cache persistente, comportamento offline-first, loaders cache-first, escrita granular e lifecycle seguro de conta concluídos em C28.
- **Exclusão de conta:** saga administrativa idempotente com Cloud Functions, Cloud Tasks, lock de escrita, exclusão recursiva, retries e verificação destrutiva em produção concluída em C22.
- **Armazenamento canônico:** migração legada encerrada, rules antigas fechadas e compatibilidade de importação de backups históricos preservada em C23.
- **IA gerenciada:** Gemini atrás de Cloudflare Worker autenticado; endpoints de texto, foto, preenchimento, descrição e sugestões estruturadas pela despensa. Prompts, fotos e respostas não são persistidos pelo Worker segundo o contrato atual.
- **Reconhecimento por foto:** câmera/galeria, pré-processamento, análise multimodal, editor de estimativas e persistência sem armazenar a imagem, concluídos em C24.
- **Pontuação e avaliação de refeições:** `meal-score-v2` contextual, cobertura/provisoriedade explícita, explicação opcional, snapshots versionados e badge no Diário, concluídos em C20 e C19.
- **Critérios nutricionais de IA:** C08-A a C08-F alinham as sete superfícies ao score local, preservam ausente diferente de zero, aplicam contratos estruturados fail-closed, minimizam dados pessoais e cobrem PT/EN/ES, respostas malformadas, dados ausentes e entradas adversariais. O endurecimento final do Worker foi implantado na versão `ca5e65d9-2eeb-4a86-9364-5eb2d0b2b2e1` antes da avaliação controlada real.
- **Privacidade e compliance:** política trilíngue pública, instruções de exclusão e referência atual de Data Safety.
- **Qualidade:** preflight, unitários, smoke legado/Vite, matriz visual e CI autenticado com App Check. G01, C05 e C07 estão fechados.
- **Controles visuais S8:** `CheckboxField` e `SliderField` customizados foram integrados no PR #166 às superfícies ativas de sugestões de refeição e seleção de categorias de backup.
- **Sequência visual S1–S9 concluída (10/09/2026):** seletores, campos numéricos, controles e diálogos nativos planejados foram substituídos por componentes One UI 8/Glass UI; rastreabilidade por fatia, PR e comportamento está na seção formal S1–S9 abaixo. I1 possui protótipo aprovado e implementação pendente; I2–I7 permanecem planejadas e exigem protótipo aprovado antes de código. — Chat: Trofia-UIUX
- **Incidente App Check/perfil encerrado:** o PR #173 impede release Android sem `google-services.json` e distingue falha de leitura de perfil realmente incompleto. Na build Play versionCode 12, a conta real concluiu login, leitura e alteração de perfil, sincronização e inicialização do App Check sem erro.
- **[C14-C-PROFILE-GATE] Concluído (12/09/2026) — Chat: Trofia-Principal.** O PR #191 corrigiu a corrida de bootstrap: a primeira leitura protegida exige token App Check real, o gate usa confirmação do servidor, falhas exibem recuperação e o modal obrigatório ficou exclusivo da criação de conta. O Pages foi validado após o merge sem reabrir o modal no login normal; a fase Android/AAB e o enforcement do Worker continuam separados dentro da C14-C.
- **Incidente C14-B2 em produção encerrado:** após dois rollbacks seguros para B1, o hotfix definitivo manteve envelope/nutrientes nas rules e transferiu apenas a validação profunda dos componentes ao leitor fail-closed C20/C19. O teste Admin SDK comprova que componente malformado é ocultado. As rules corrigidas foram republicadas em 02/09/2026; o run autenticado `33575611133` ficou totalmente verde antes do deploy (tentativa 2) e novamente contra produção (tentativa 3). Nenhum dado foi excluído. O PR #178 foi mesclado em 07/09/2026 no commit `80bc2ca`. — **Chat:** Trofia-Principal.
- **[BUG-SAVED-MEAL-ID] — Reutilização de refeição salva:** concluído em 02/09/2026 no PR #179. Modelos atuais e antigos geram um ID novo para cada entrada carregada, mantendo `foodId` apenas como referência; a suíte comprova reutilização na mesma categoria e em categoria diferente. — **Chat:** Trofia-Principal.
- **[DIARY-MENU-A] Concluído (09/09/2026) — Chat: Trofia-Principal.** A ação “Detalhes” do menu de cada alimento no Diário abre um modal somente leitura com categoria, quantidade, horário, nutrientes realmente disponíveis e indicação sanitizada de estimativa por IA. Campos ausentes permanecem ocultos; fechamento por botão, backdrop, `Esc` e Voltar do Android é coberto sem alterar dados ou persistência.
- **[DIARY-MENU-B] Concluído (10/09/2026) — Chat: Trofia-Principal.** A ação “Editar” reúne quantidade e tipo de refeição em um único editor, funciona no dia atual e no histórico, preserva ID/horário/origem ao mover e invalida avaliações C19 com aviso explícito. O diff C28 atualiza o mesmo documento granular e o emulador confirma que as rules C14-B2 aceitam a mudança de `mealKey`.
- **[PHOTO-03] Concluído (10/09/2026) — Chat: Trofia-Principal.** A Fatia PHOTO-03-A criou o domínio proporcional puro e sua cobertura UMD/ESM. A Fatia PHOTO-03-B integrou a regra ao editor compartilhado de foto e descrição: quantidade recalcula peso e os oito nutrientes, peso recalcula nutrientes sem alterar quantidade, e edições nutricionais manuais tornam-se a nova base proporcional. Os builders persistem os valores revisados no Diário sem carregar metadados transitórios da estimativa.
- **[D1 — shell desktop/cabeçalho/navegação] Concluído (10/09/2026) — Chat: Trofia-UIUX.** O PR #187 removeu a margem negativa que sobrepunha as abas ao peso/IMC e ao progresso, adotou navegação em largura total centralizada no shell de 1080px e preservou a navegação móvel. O gate final autenticado `34464670583` passou em legado/Vite, desktop/mobile e claro/escuro; merge `3ccb852`.
- **[Câmera embutida — C2] Concluído (10/09/2026) — Chat: Trofia-UIUX.** O PR #185, já mesclado, comprova no Capacitor Android uma vista nativa traseira limitada ao retângulo DOM medido, sem substituir ainda o fluxo C24. No Galaxy S25 Ultra SM-S938B físico, o Android apresentou e concedeu a permissão real de câmera, o preview permaneceu confinado a `348×420` CSS px na origem `18,113`, os controles externos continuaram visíveis/clicáveis, a captura retornou imagem Base64 não vazia e a sessão nativa desconectou após `stop()`. O pacote de prova paralelo `.c2proof` foi removido e nenhum APK/AAB foi publicado.
- **[Câmera embutida — C3] Concluído (12/09/2026) — Chat: Trofia-UIUX.** O PR #190 integrou o preview traseiro ao fluxo real C24 com `toBack:true`, viewport medido, máscaras arredondadas Glass UI, controles HTML acessíveis acima da câmera, PT/EN/ES, abertura/contração e `prefers-reduced-motion`. A prova física no Galaxy validou transparência localizada, cliques sobre o preview, recorte sem vazamento, cancelamento e captura Base64; merge `c6a4e4f`.
- **[Câmera embutida — C4b] Concluído (12/09/2026) — Chat: Trofia-UIUX.** O que se planeja fazer: concluir acessibilidade, recuperação de permissão e acabamento resiliente sem ampliar funções fotográficas. O que foi feito: o PR #194 entregou foco persistente e restaurado, anúncios PT/EN/ES sem duplicidade, abertura real das Configurações, fonte 200%, contraste/alvos de 48 px e descarte temporário; Galaxy físico, gate local e CI autenticado `34710539851` ficaram verdes, com merge `050182d`, encerrando toda a sequência CAM-C1–C4b. Alinhamento: 100%, sem zoom, flash, troca de câmera, gestos ou edição.

### [CAM-RED-6-AUTH-CONTRACT] - Reautenticação segura após sessão expirada na câmera

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 22/09/2026.
- **Propósito:** permitir que a ação explícita “Entrar novamente” da CAM-RED-6 descarte integralmente a fotografia temporária antes de encaminhar o usuário ao fluxo real de autenticação.
- **O que se planeja fazer:** publicar um callback assíncrono de chamada única que coordene, nesta ordem, destruição do fluxo/Blob/URL da foto e transição para Auth; impedir cliques concorrentes; manter falha recuperável; e provar a ordem sem registrar credenciais, UID ou tokens.
- **Recursos/arquivos principais envolvidos:** `nutrition-tracker-controller.js`, `src/controller/nutrition-tracker-controller.js`, `src/App.jsx`, entrypoints legados `app.js`/`nutrition-tracker.jsx`, `ImageMealScreen`, testes unitários do controlador e documentação do contrato.
- **O que foi feito:** o PR #247, mesclado em `d613d91`, publicou para Vite e legado uma `Promise<void>` que coalesce cliques, destrói primeiro o fluxo e a fotografia temporária e só depois solicita a autenticação real; falhas são observáveis e recuperáveis. O `npm test` completo e os dois SHAs do PR ficaram verdes em preflight, unitários, Worker, Functions e Playwright autenticado.
- **Alinhamento:** 100% — o contrato aprovado foi entregue sem ampliar o escopo da UIUX nem alterar Worker, Firestore, App Check ou persistência da fotografia.

### [INV-VITE-APPCHECK-CONFIG-20260923] - Bootstrap Vite da CAM-RED-6 sem configuração Web completa

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 23/09/2026.
- **Data de conclusão:** 23/09/2026.
- **Propósito:** distinguir uma falha funcional de App Check de uma configuração local incompleta antes de liberar o gate autenticado da CAM-RED-6.
- **O que se planeja fazer:** preservar o worktree da UIUX, confirmar o contrato fail-closed, repetir o `auth-setup` com credenciais descartáveis e as quatro entradas exigidas e só propor código se o erro persistir com a configuração completa.
- **Recursos/arquivos principais envolvidos:** `src/firebase/app-check-client.js`, `tests/smoke/app-check-global-setup.js`, `tests/smoke/app-check-fixture.js`, `tests/smoke/app-check-ci.js`, `playwright.vite.config.js`, variáveis locais ignoradas pelo Git e Firebase App Check debug provider.
- **O que foi feito:** o artefato da UIUX confirmou `app-check-initialization-failed`; a auditoria encontrou `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` ausente no processo local. Com site key e App ID públicos, debug token registrado e credenciais descartáveis presentes no mesmo processo, o build Vite passou e o login/bootstrap protegido concluiu 3/3 vezes; 34 testes focados de App Check também passaram. O diagnóstico foi incorporado e mesclado no PR #251, sem alterar câmera, Worker, Firestore, rules ou Auth.
- **Alinhamento:** 100% — a causa de configuração foi comprovada e o gate foi liberado sem retry, relaxamento de teste ou correção especulativa de produto.

### [INC-VITE-AUTH-LEASE-20260925] - Restauração Auth destrutiva e lease residual no gate Vite

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** 25/09/2026.
- **Propósito:** impedir que uma restauração modular lenta seja convertida em logout pelo bootstrap e garantir que uma falha transitória do GitHub não deixe o lease autenticado ativo por uma hora.
- **O que se planeja fazer:** preservar a CAM-RED-6, confrontar screenshots/cronologia com Auth, App Check e lease, remover a corrida destrutiva somente do Vite, tornar o cancelamento remoto idempotente e validar recorte, suíte completa e CI autenticado antes de liberar a UIUX.
- **Recursos/arquivos principais envolvidos:** `src/App.jsx`, `tests/smoke/authenticated-suite-coordinator.js`, `tests/unit/app-entry.test.js`, `tests/unit/authenticated-suite-coordinator.test.js`, Playwright Vite mobile, Firebase Auth modular, GitHub Actions e workflow `authenticated-local-lease.yml`.
- **O que foi feito:** os artefatos mostraram contextos alternando entre “Entrando...” e a tela pública; o código confirmou um timer de 8 s que chamava `fbSignOut()` concorrente a `authStateReady()`. O lease `36024006073` não foi liberado no teardown e só terminou pelo timeout de 60 min. O timer destrutivo foi removido somente do bootstrap modular, e a liberação do lease passou a consultar o estado e repetir idempotentemente um cancelamento transitório. Passaram 24 testes determinísticos, recortes 9/9 e 25/25, a suíte local integral (1.446 unitários; legado 107 + 8 skips estruturais; Vite 115/115; cutover 60/60) e os runs `36142057000`/`36142056828`; o PR #251 foi mesclado em `d6bc04f`.
- **Alinhamento:** 100% — as duas causas objetivas foram corrigidas sem alterar câmera, Worker, Firestore ou rules e sem relaxar o gate autenticado.

### [INC-FIRESTORE-PERSIST-20260917] - Data civil incorreta nos smokes autenticados do Diário

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 17/09/2026.
- **Data de conclusão:** 17/09/2026.
- **Propósito:** impedir que os gates autenticados confundam uma diferença UTC/data local com falha de persistência do Firestore.
- **O que se planeja fazer:** reproduzir os oito casos em `origin/main`, distinguir escrita real de leitura do teste e alinhar todos os cenários afetados ao domínio de data civil local do app.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/authenticated-flows.spec.js`, `tests/unit/authenticated-daily-date.test.js`, `DateUtils.localToday()`, `DateUtils.addCivilDays()`, Playwright legado/Vite, Firebase e documentação.
- **O que foi feito:** o PR #222 comprovou que as refeições eram salvas corretamente, mas o teste procurava na data UTC anterior durante a virada do dia local; os quatro cenários agora usam a mesma data civil do app e possuem proteção unitária contra regressão. O merge `2ff02c9` preservou runtime, rules e App Check sem alteração.
- **Alinhamento:** 100% — a investigação descartou com evidência uma regressão de produção e corrigiu somente a fonte incompatível de data do harness.

### [INC-AUTH-BOOTSTRAP-20260917] - Login autenticado preso em “Processando...”

- **Status:** concluído sem reprodução — **Chat:** Trofia-Principal.
- **Data de início:** 17/09/2026.
- **Data de conclusão:** 17/09/2026.
- **Propósito:** determinar por que o bootstrap autenticado pode permanecer no formulário público sem publicar sucesso nem erro, bloqueando gates autenticados como a CAM-RED-4.
- **O que se planeja fazer:** reproduzir 2–3 vezes em worktree limpa da `origin/main`, observar de forma sanitizada Auth, App Check, `afterAuthenticated`, leitura protegida de perfil e retirada do loading, e só corrigir se houver causa objetiva.
- **Recursos/arquivos principais envolvidos:** `login-screen.js`, `src/App.jsx`, `src/leaf/authenticated-profile-gate.js`, adaptadores Firebase Auth/App Check, `tests/smoke/auth.setup.js`, Playwright autenticado e documentação relacionada a D03/`INV-RELOAD-SESSAO`.
- **O que foi feito:** a worktree CAM-RED-4 foi preservada; seis logins isolados passaram, incluindo três diagnósticos com Auth, verificação de e-mail e Firestore em `200`, navegação em ~1,49 s, nenhuma request pendente e nenhum erro de página. O código confirma esperas sem deadline antes de `onLogin`, mas o artefato original não identifica qual request ficou pendente; a causa permanece intermitente e não confirmada, sem correção especulativa.
- **Alinhamento:** 100% — a investigação cumpriu o protocolo aprovado para caso não reproduzível, preservou a evidência e não mascarou o gate; impacto neutro no produto e positivo na qualidade do diagnóstico.

### [INC-PROFILE-INCOMPLETE-PLAY-20260917] - Perfil existente classificado como incompleto no AAB Play

- **Status:** em monitoramento após prova Play limpa — **Chat:** Trofia-Principal.
- **Data de início:** 17/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** identificar por que uma conta descartável com histórico alcançou `profile-incomplete-existing-account` no AAB real versionCode 20 distribuído pela Play, bloqueando a prova física CAM-RED-4.
- **O que se planeja fazer:** preservar as evidências físicas, confirmar por leitura não destrutiva o perfil no servidor, localizar a etapa Auth/App Check/Firestore/validação/cache que produziu a classificação e implementar somente uma correção comprovada, sem fallback que transforme falha em ausência.
- **Recursos/arquivos principais envolvidos:** AABs Play `com.hermegas.trofia` versionCode 20 e 21, Firebase Auth/App Check/Firestore, `src/App.jsx`, `src/leaf/authenticated-profile-gate.js`, `firebase-firestore-sdk.js`, `profile-validation.js`, conta descartável, Galaxy SM-S938B, testes unitários/autenticados e documentação D03.
- **O que foi feito:** a conta foi confirmada por leitura remota não destrutiva como completa e válida; o PR #229/merge `1e9ef55` corrigiu o retorno vazio quando o UID ainda não estava disponível. A prova Play versionCode 21 de 20/09 voltou a exibir `profile-incomplete-existing-account`, motivando a instrumentação sanitizada D1. Na D2, o AAB diagnóstico versionCode 22 instalado pela Play concluiu uma única autenticação real, leu o perfil protegido e abriu a navegação principal sem `profile-incomplete-existing-account` nem `firestore-profile-auth-unavailable`. A passagem limpa conclui a prova planejada e permite repetir o gate da CAM-RED-4 com monitoramento, mas não demonstra que a intermitência deixou de existir nem justifica uma correção D3 especulativa.

### [INC-PROFILE-V21-D1] - Observabilidade sanitizada da leitura de perfil

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 20/09/2026.
- **Data de conclusão:** 20/09/2026.
- **Propósito:** localizar, sem expor dados pessoais, em qual fronteira um perfil completo do Firestore se torna inválido no cliente Android.
- **O que se planeja fazer:** registrar somente presença, tipo e validade booleana dos campos obrigatórios após o snapshot, após a normalização e antes da decisão do gate; cobrir ausência de vazamento e contratos fail-closed em testes.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-sdk.js`, `profile-validation.js`, `src/leaf/authenticated-profile-gate.js`, `src/App.jsx`, tela recuperável de perfil, unitários UMD/ESM e documentação.
- **O que foi feito:** o PR #239/merge `ef30eec` transporta metadados não enumeráveis limitados a existência/tipos, produz um código sanitizado de tipos e validades somente no erro de perfil incompleto e prova ausência de valores pessoais e preservação do contrato público; suíte local e CI autenticado `35522846863` ficaram integralmente verdes.
- **Alinhamento:** 100% — a instrumentação aprovada foi entregue sem retry, leitura duplicada, fallback de cache nem flexibilização do gate.

### [INC-PROFILE-V21-D2] - Prova diagnóstica no AAB distribuído pela Play

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 20/09/2026.
- **Data de conclusão:** 20/09/2026.
- **Propósito:** obter uma única evidência física capaz de identificar o campo e a transformação que divergem na build real protegida por Play Integrity.
- **O que se planeja fazer:** gerar AAB assinado com versionCode novo e versionName `0.11.0-beta`, distribuir pela faixa interna, executar uma única submissão com conta descartável e capturar apenas os códigos sanitizados; aplicar integralmente o protocolo permanente do Galaxy.
- **Recursos/arquivos principais envolvidos:** AAB release, Play Console/faixa interna, Play Integrity, Galaxy SM-S938B, ADB/logcat sanitizado e conta descartável local.
- **O que foi feito:** o AAB diagnóstico versionCode 22/versionName `0.11.0-beta`, SHA-256 `E3E48768B929D43F7857E3025C17208A37FE67B7CD388D28D46639A85D2A9B4F`, foi instalado pela Play no Galaxy físico. Uma única autenticação com conta descartável concluiu o bootstrap, confirmou o perfil protegido e abriu a navegação sem os dois erros monitorados; não houve retry. A sessão foi encerrada e tela, DND, sincronização, rotação e processos ADB foram restaurados/fechados.
- **Alinhamento:** 100% — a prova única aprovada foi executada exatamente uma vez; como a falha não reapareceu, o resultado permite retomar o gate monitorado, mas não é tratado como prova de eliminação da intermitência.

### [INC-PROFILE-V21-D3] - Correção causal e encerramento do incidente

- **Status:** não iniciado, condicionado a nova recorrência com diagnóstico causal — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não concluído.
- **Propósito:** corrigir a causa exata comprovada pela prova Play sem retry automático, leitura dupla, fallback de cache ou relaxamento do perfil obrigatório.
- **O que se planeja fazer:** implementar a menor correção causal, adicionar regressão determinística, executar teste focado, suíte completa e CI autenticado, repetir a validação Play e só então liberar a CAM-RED-4.
- **Recursos/arquivos principais envolvidos:** módulo identificado na D2, testes unitários/autenticados, Firebase Auth/App Check/Firestore, AAB Play, documentação e comunicação de desbloqueio da UI/UX.

### [INC-AUTH-CLEANUP-LANG-F1] - Diagnóstico e infraestrutura do lease autenticado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 18/09/2026.
- **Data de conclusão:** 19/09/2026.
- **Propósito:** confirmar a origem dos timeouts de restauração e do idioma anterior no gate CAM-RED-4 e instalar a base segura para coordenar toda suíte que usa a conta descartável compartilhada.
- **O que se planeja fazer:** preservar as evidências, reproduzir sobre `origin/main` limpa, distinguir produto de interferência externa, serializar worktrees locais, adicionar o workflow remoto que compartilhará o grupo de concorrência do CI e documentar a operação sem aumentar timeout, adicionar retry ou tocar na câmera/flash.
- **Recursos/arquivos principais envolvidos:** `.github/workflows/authenticated-local-lease.yml`, `tests/smoke/app-check-global-setup.js`, `tests/smoke/authenticated-suite-coordinator.js`, `tests/unit/authenticated-suite-coordinator.test.js`, `tests/unit/github-workflows.test.js`, `tests/smoke/README.md`, Playwright, GitHub Actions e conta descartável.
- **O que foi feito:** os horários dos artefatos comprovaram que o gate local colidiu com o CI `35281945540` na mesma conta. O PR #231/merge `763beec` adicionou lock local, recusa diante de CI já ativo, workflow manual no mesmo grupo remoto, testes e guia operacional. Seus gates também encontraram e corrigiram duas fragilidades independentes: o editor de fixture permanecia aberto antes da navegação e o overlay pesquisável ficava preso ao cartão com `backdrop-filter`; o roteiro agora fecha o editor e o seletor é portalizado em `document.body`. O gate final passou 1.412 unitários, 103 legado + 8 skips estruturais, 111 Vite e 60 cutover no run autenticado `35441455961`; a aquisição automática permanece reservada à F2.
- **Alinhamento:** escopo ampliado com impacto positivo: a coordenação planejada foi entregue integralmente e o próprio gate revelou duas falhas independentes, corrigidas sem relaxar testes nem alterar câmera/flash.

### [INC-AUTH-CLEANUP-LANG-F2] - Ativação e prova real do lease distribuído

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 19/09/2026.
- **Data de conclusão:** 19/09/2026.
- **Propósito:** eliminar também a janela em que um CI poderia começar depois da verificação local inicial e voltar a disputar a mesma conta descartável.
- **O que se planeja fazer:** depois que o workflow de lease existir na `main`, adquirir o mesmo grupo `nutrition-authenticated-suite` antes do login local, liberar no teardown, falhar fechado em erro/timeout e comprovar numa disputa controlada que um CI novo permanece enfileirado até a liberação.
- **Recursos/arquivos principais envolvidos:** workflow de lease já publicado na `main`, `gh` autenticado, coordenador do Playwright, grupo de concorrência do GitHub Actions, testes unitários/integração e guia operacional.
- **O que foi feito:** o PR #233/merge `d56480e` ativou aquisição/liberação fail-closed do lease remoto antes de qualquer login local. A prova controlada manteve o CI `35448749636` enfileirado enquanto o lease `35448711416` possuía o grupo e o iniciou automaticamente 2 s após a liberação; suíte local e gates remotos passaram integralmente.
- **Alinhamento:** 100%; aquisição, exclusão mútua nos dois sentidos, liberação, falha fechada e prova real foram entregues como planejado.

### [INC-PAGES-APPCHECK-20260919] - Compatibilidade do smoke Pages com App Check

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 19/09/2026.
- **Data de conclusão:** 19/09/2026.
- **Propósito:** restaurar a verificação determinística do Pages sem enfraquecer o App Check exigido pelo bootstrap real.
- **O que se planeja fazer:** instalar o debug provider registrado apenas no navegador efêmero do job Pages, manter o token fora do artefato publicado e preservar o fail-closed dos testes autenticados que acessam Firestore.
- **Recursos/arquivos principais envolvidos:** `.github/workflows/pages.yml`, `tests/smoke/app-check-fixture.js`, Playwright Pages, Firebase App Check debug provider, unitários e documentação.
- **O que foi feito:** o PR #235/merge `53e8fd9` separou o modo Pages sem credenciais do modo autenticado fail-closed, manteve o segredo apenas no navegador efêmero e desativou traces nesse contexto. Após uma falha isolada de releitura GA no primeiro CI, o gate integral repetido e o CI pós-merge passaram; o Pages `35462394508` concluiu build, deploy e 4/4 smokes publicados.
- **Alinhamento:** 100%; o harness voltou a validar o produto real sem enfraquecer App Check, publicar segredo ou modificar runtime/persistência.

### [BUG-SAVED-MEALS] - Comportamento de refeições salvas

- **Status:** concluído — **Chat:** Trofia-Bugs.
- **Data de início:** 07/09/2026.
- **Data de conclusão:** 09/09/2026.
- **Propósito:** eliminar a adição ambígua e a troca indevida do tipo de refeição, separando a edição permanente do modelo do ajuste pontual no Diário.
- **O que se planeja fazer:** preservar `staged.meal`, fechar “Salvas” e rolar até “Na refeição” após adicionar, deixar de persistir `meal` em novos modelos e abrir no próprio cartão o editor permanente de nome, ingredientes e quantidades.
- **Recursos/arquivos principais envolvidos:** `add-screen.js`, `nutrition-tracker-controller.js`, `saved-meal-card.js`, `tests/unit/add-screen.test.js`, `tests/unit/saved-meal-card.test.js`, smoke autenticado legado/Vite e documentação.
- **O que foi feito:** o PR #181 (head `ed7d85f6`, merge `db01a1a5`) entregou os três comportamentos, manteve modelos antigos legíveis com `meal` ignorado/removido ao editar, preservou os IDs novos do PR #179 e passou em 1256 unitários, smoke autenticado legado/Vite e matriz `cutover` 60/60.
- **Alinhamento:** 100% — o escopo aprovado foi entregue integralmente, sem alterar o ajuste pontual nem reintroduzir a reutilização de IDs.

### [BUG-BACKUP-D08-D09] - Integridade fail-closed de exportação e preview de backup

- **Status:** concluído — **Chat:** Trofia-Bugs.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 26/09/2026.
- **Propósito:** impedir que “Diário — hoje” exporte uma data histórica e que o preview de importação apresente uma comparação não comprovada ou incompleta.
- **O que se planeja fazer:** resolver D08 e D09 numa única fatia, fixando a exportação na data civil local atual, validando estritamente `existingItems` e a coerência das contagens, bloqueando importação após preview inválido e preservando backups antigos e estratégias append/replace.
- **Recursos/arquivos principais envolvidos:** `backup-modal.js`, `firebase-backup-internal.js`, `nutrition-tracker-controller.js`, testes unitários UMD/ESM, smoke autenticado legado/Vite, matriz cutover e documentação de estado/histórico.
- **O que foi feito:** o PR #264 (merge `d617840`) passou a exportar somente snapshot hidratado de `TODAY`, falhar fechado em virada civil ou preview inconsistente, usar exclusivamente `existingItems` e bloquear importação sem contrato válido; gates locais e CI passaram integralmente.
- **Alinhamento:** 100% — D08 e D09 foram entregues na fatia única aprovada, preservando retrocompatibilidade e estratégias append/replace.

### [BUG-BACKUP-PREVIEW-VITE] - Coalescência das leituras diárias no preview Vite

- **Status:** concluído — **Chat:** Trofia-Bugs.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 27/09/2026.
- **Propósito:** reduzir de modo fail-closed as leituras Firestore repetidas por data durante a pré-visualização de importação no Vite, sem mascarar nem declarar antecipadamente resolvido o timeout intermitente.
- **O que se planeja fazer:** coalescer em uma única Promise, limitada a cada preview, as leituras de refeições, água e suplementos da mesma data; descartar o estado temporário após sucesso ou falha, preservar contratos/resultados e validar regressões, suíte completa e CI autenticado real sem timeout maior ou retry.
- **Recursos/arquivos principais envolvidos:** `firebase-backup-internal.js`, `src/firebase/firebase-sdk-runtime.js`, testes unitários do runtime/backup, `tests/smoke/backup-preview-diagnostic.spec.js`, Playwright Vite e artefatos do run #36257846855.
- **O que foi feito:** o PR #274 (merge `2d40a10`) passou a compartilhar uma Promise por data exclusivamente dentro de cada preview; testes focados, duas suítes completas e dois ciclos de CI autenticado passaram, e a conta descartável mediu queda de 1.793 para 623 requests (-65,3%).
- **Alinhamento:** 100% — as leituras redundantes foram corrigidas e medidas no escopo aprovado, sem timeout maior, retry ou cache persistente; a evidência não foi extrapolada para declarar o timeout intermitente definitivamente resolvido.

### [BUG-D01-AUDIT] - Revalidação do idioma na verificação de e-mail

- **Status:** concluído — **Chat:** Trofia-Bugs.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 26/09/2026.
- **Propósito:** confirmar na `origin/main` se a tela de verificação ainda envia usuários espanhóis para textos portugueses e evitar uma correção artificial.
- **O que se planeja fazer:** auditar o contrato PT/EN/ES, verificar tela, polling e reenvio, executar regressão UMD/ESM e, se o bug já estiver corrigido, reconciliar somente a documentação com a evidência histórica.
- **Recursos/arquivos principais envolvidos:** `verify-email-screen.js`, `src/components/verify-email-screen.js`, `nutrition-tracker.jsx`, `tests/unit/verify-email-screen.test.js`, PR #83 e documentação de inventário/estado/histórico.
- **O que foi feito:** o PR documental #267 (merge `7c68229`) registrou que o PR #83 (`f6f73c0`, merge `49813c8`) já entregara cópia espanhola independente; a `origin/main` `0af7a14` passou em 10/10 testes focados UMD/ESM, sem mudança funcional nesta fatia.
- **Alinhamento:** 100% — a auditoria comprovou a ausência atual de D01 e reconciliou somente a documentação, como planejado.

### [BUG-D13] - Normalização das chaves históricas na leitura analítica

- **Status:** concluído — **Chat:** Trofia-Bugs.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 27/09/2026.
- **Propósito:** incluir chaves históricas PT/EN/ES nas médias por refeição sem reescrever dados persistidos nem alterar o contexto atual enviado à IA.
- **O que se planeja fazer:** normalizar somente a cópia lida por `loadMealAnalysisData`, reutilizando o mapeamento PT/EN/ES existente, sem deduplicar por ID nem alterar `eating-patterns-ai.js` em produção; cobrir canônico, EN, ES, misto, chave desconhecida, imutabilidade e paridade UMD/ESM.
- **Recursos/arquivos principais envolvidos:** `history-loaders.js`, `week-aggregator.js`, fachada ESM correspondente, testes unitários UMD/ESM, `eating-patterns-ai.js` apenas como regressão sem mudança de produção, inventário e documentação da frente.
- **O que foi feito:** o PR #271 (`e373216`/`e896852`, merge `adc4dcf`) normalizou somente a cópia em memória de `loadMealAnalysisData`; regressões UMD/ESM e gates locais/remotos cobriram PT/EN/ES, mistura, chave desconhecida, imutabilidade, legado, Vite e cutover sem regravar dados nem alterar a IA.
- **Alinhamento:** 100% — a entrega permaneceu integralmente no contrato de leitura aprovado e preservou persistência, IDs e `eating-patterns-ai.js`.

## O que está em andamento agora

- **Diagnóstico do encerramento do smoke legado:** correção técnica isolada em andamento após a `origin/main` reproduzir todos os casos concluídos, porta liberada e processo auxiliar Node ainda vivo no Windows. — **Chat:** Trofia-UIUX.
- **C14 — revisão geral de segurança:** C14-A, C14-B1, C14-B2, C14-C, C14-D, C14-E, C14-F1, C14-F2 e C14-G estão concluídas; C14-H está em andamento. A retirada de `roles/editor` permanece na tarefa separada `SEC-IAM-EDITOR-RESIDUAL`. — **Chat:** Trofia-Principal.
- C20, C19 e C08 continuam concluídos; a suspensão temporária da build 11 não reabre esses itens.
- **Organização documental:** o índice inicial foi mesclado no PR #153; o filtro que evita a suíte pesada em PRs exclusivamente documentais foi mesclado no PR #155.
- **[DOC-TRACKING-193] Concluído (12/09/2026) — Chat: Trofia-Principal.** O que se planeja fazer: registrar integralmente as sequências aprovadas e formalizar planejamento, entrega, alinhamento e métricas. O que foi feito: 100 entradas de fatias foram normalizadas no PR #193, com escopos incertos de D3–D7 explicitamente delegados ao chat UI/UX. Alinhamento: 100%.

### [DOC-SYNC-LOCAL-20260916] - Reconciliação segura do checkout principal

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 16/09/2026.
- **Propósito:** eliminar a divergência entre a documentação local e a `origin/main` sem perder métricas retroativas nem arquivos locais sensíveis.
- **O que se planeja fazer:** preservar hashes e backup externo, transplantar somente registros exclusivos sobre a main atual, publicar a reconciliação e atualizar o checkout principal por fast-forward com reaplicação seletiva.
- **Recursos/arquivos principais envolvidos:** Git/worktrees, backup externo em AppData, nove históricos em `documentation/historico/`, `android/app/build.gradle`, `android/build.gradle`, `bug-inventory.txt`, keystore e `google-services.json`.
- **O que foi feito:** o PR #219 preservou 240 linhas exclusivas sem regressão; a `main` local avançou 49 commits até `f62d745`, os três ajustes locais foram reaplicados seletivamente e os hashes sensíveis permaneceram idênticos.
- **Alinhamento:** 100% — backup, reconciliação, merge, sincronização seletiva e verificação final seguiram o plano aprovado.

### [DOC-FORMAT-198] - Padronização detalhada das entradas históricas

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 14/09/2026.
- **Data de conclusão:** 14/09/2026.
- **Propósito:** transformar registros compactados da frente principal em entradas verificáveis com campos separados e preservar a granularidade das sequências aprovadas.
- **O que se planeja fazer:** reformatar as entradas sob responsabilidade da frente principal, adicionar datas, planejamento, recursos, entrega e alinhamento e consolidar duplicatas C14.
- **Recursos/arquivos principais envolvidos:** `documentation/estado-atual/RESUMO-STATUS.md`, evidências de PR/commit e preflight documental.
- **O que foi feito:** o PR #198 reformatou 78 entradas, consolidou o bloco C14 no resumo e registrou o padrão permanente então aprovado; a reconciliação posterior DOC-RECONCILIACAO-C14 corrige a granularidade que ainda faltava no histórico detalhado.
- **Alinhamento:** divergiu parcialmente — o resumo foi normalizado, mas o histórico ainda agregava algumas sub-fatias C14; o impacto inicial foi positivo e a lacuna residual está sendo corrigida explicitamente no PR #208.

## O que está apenas planejado, ainda sem código completo

### Indispensável antes do lançamento público

- **C14:** revisão geral de segurança — em andamento; decisões de escopo aprovadas em 01/09/2026 e execução sequencial autorizada a partir da C14-B.
- **C26-A/B:** avisos internos integrados no #354. Lembretes locais em draft no #329; validar no candidato Android. C26-C permanece pós-lançamento.
- **IA:** validar capacidade, custo e comportamento ao atingir os limites antes de divulgar a versão gratuita.
- **C16:** fechar a documentação da operação gratuita após C14 e C26-A/B.
- **C25:** gate gratuito após C14, C26-A/B e C16, independente da cobrança.

### Backlog pós-lançamento

- **C30-A–E:** não iniciadas. Reavaliar a monetização em torno de 30 dias após a estreia pública, sem ativação automática ou oferta de fundadores aprovada. Esta decisão substitui o planejamento pré-lançamento de setembro.

- C26-C push/backend, N01 voz, C21 porções fracionadas, C29 reclassificação assistida por foto, N03 leitura de rótulos, N09 jejum, C17 e-mails, C13 feedback nativo, C10 relatórios, N07 compartilhamento profissional, N02 banco nutricional, N05 recalibração dinâmica, C15 limpeza ampla do legado, C27 widgets, N04 receitas, N06 planejamento alimentar, C12 iOS, C18 integrações de saúde e N08 exercícios/hábitos.
- Partes deliberadamente adiadas: C26-C (push/backend) e C27-B (widget funcional com escrita direta).
- Revisão externa por nutricionista e eventual comparação/troca do modelo Gemini permanecem decisões futuras registradas em `PENDENCIAS.md`.

## Sequências de fatias aprovadas — registro completo

### Encerramento do servidor de smoke legado no Windows

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 15/09/2026.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** impedir que o gate local fique aberto após todos os testes terminarem por causa de um processo auxiliar Node residual.
- **O que se planeja fazer:** reproduzir em `origin/main`, confirmar porta/árvore de processos, tornar o encerramento do servidor determinístico no Windows e repetir o smoke completo sem alterar testes nem requisitos.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/serve-static.js`, `tests/smoke/server-global-teardown.js`, `playwright.config.js`, teste unitário dedicado, Playwright, Node.js e Windows.
- **O que foi feito:** o PR #201 (`3165e91`, merge `a16ba79`) isolou o Node descendente órfão e adicionou shutdown local acionado pelo `globalTeardown`; o gate local e a segunda tentativa do CI autenticado `34913949788` passaram integralmente.
- **Alinhamento:** 100%.

> Regra de manutenção: nenhuma fatia aprovada é removida desta seção. Cada chat deve atualizar o status `não iniciado` → `em andamento` → `concluído`; novas fatias devem registrar, antes do código, `O que se planeja fazer` e, ao terminar, `O que foi feito` e `Alinhamento`.

### Protocolo permanente de rastreamento

- O padrão completo e a checklist obrigatória estão em `documentation/PADRAO-DOCUMENTACAO.md`; documentação é gate de conclusão, não etapa opcional posterior.
- Assim que um fatiamento for aprovado, a sequência completa deve ser registrada aqui, inclusive as fatias ainda não iniciadas, e seus estados devem ser atualizados sem remover etapas futuras.
- Cada fatia nova registra `O que se planeja fazer` antes da implementação; ao concluir, registra `O que foi feito` e `Alinhamento`. Neste resumo, cada campo permanece em uma frase breve.
- Toda entrada da frente Trofia-Principal usa cabeçalho próprio `### [CÓDIGO] - Título` e campos separados para `Status`/`Chat`, `Data de início`, `Data de conclusão`, `Propósito`, `O que se planeja fazer` e `Recursos/arquivos principais envolvidos`; `O que foi feito` só aparece após progresso real e `Alinhamento` somente quando a fatia estiver concluída.
- Datas só podem ser preenchidas com evidência real; quando a data de início não puder ser confirmada, registra-se `não determinado`, sem estimativa retrospectiva.
- O histórico detalhado da frente registra os mesmos três campos. Quando o alinhamento for inferior a 100%, deve explicar o desvio real e classificar o impacto como positivo, negativo ou neutro.
- Toda entrada de fatia/PR em `documentation/historico/*.md` registra `Tempo decorrido` e `Minutos de CI` logo após a data de conclusão. Antes do merge, o tempo permanece literalmente `pendente de merge`; depois do merge, o mesmo valor é copiado para a descrição do PR.
- Commits e descrições de PR novos terminam com `Chat-Origin: <nome do chat>`; neste arquivo, toda atualização identifica o chat responsável pelo item.

### [DOC-ROADMAP-LAUNCH-C26-C30] - Notificações e cobrança no pré-lançamento

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** 25/09/2026.
- **Propósito:** alinhar o roadmap e os checkpoints à decisão de lançar o Trofia com lembretes locais e cobrança segura, preservando push e reclassificação por IA para depois.
- **O que se planeja fazer:** promover C26-A/B ao grupo A, criar C30-A–E entre C14 e C16, manter C26-C/C29 no grupo B e sincronizar roadmap, versão, resumo e histórico sem iniciar código.
- **Recursos/arquivos principais envolvidos:** `ROADMAP.md`, `VERSIONING.md`, cópias em `documentation/estado-atual/`, `RESUMO-STATUS.md` e histórico principal.
- **O que foi feito:** o PR #253 reorganizou as 39 posições, registrou C26-A/B e C30-A–E, sincronizou roadmap/versionamento/cópias e corrigiu por evidência as contradições de C14-F1 e INC-FIRESTORE-PERSIST; todas as fatias funcionais permanecem não iniciadas.
- **Alinhamento:** 100%; a mudança foi exclusivamente documental e preservou C26-C/C29 no pós-lançamento conforme aprovado.

### Frente principal — sequências aprovadas e ainda não iniciadas

### [C26-A] - Toast interno seguro

- **Status:** em andamento — código e CI concluídos; prova física pendente no próximo AAB conjunto — **Chat:** Trofia-Principal.
- **Data de início:** 03/11/2026 (auditoria e implementação).
- **Data de conclusão:** não concluído; merge técnico em 03/11/2026 e validação física pendente.
- **Propósito:** tornar a conquista interna perceptível sem colidir com notch/barra de status e com feedback nativo adequado.
- **O que se planeja fazer:** ajustar safe area e animação, revisar o som e adicionar vibração Android com fallback silencioso, preservando a fila e a web.
- **Recursos/arquivos principais envolvidos:** toast de conquista, CSS de safe area, áudio, `@capacitor/haptics`, Android e testes PT/EN/ES.
- **O que foi feito:** o PR #354 (`4cfa5f4`, merge `a2e52c9`) entregou marcador de safe area, transição mais curta e card com dimensão controlada; áudio de ~0,36 s/ganho 0,14; e Haptics Android com fallback web silencioso, preservando fila, textos e regras de metas. Preflight do PR passou em 35 s e CI em 1 h 44 min 21 s; a main confirmou preflight em 28 s e CI verde na segunda tentativa, após uma falha transitória no backup mobile sem relação demonstrada com a fatia. Falta somente a prova física no próximo AAB conjunto. Detalhes em [`C26_A_TOAST_INTERNO_AUDITORIA.md`](C26_A_TOAST_INTERNO_AUDITORIA.md).

### [C26-B] - Lembretes locais

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 11/10/2026 (auditoria).
- **Data de conclusão:** não concluído.
- **Propósito:** oferecer lembretes úteis de água e acompanhamento diário com o app fechado antes do lançamento público.
- **O que se planeja fazer:** implementar consentimento, preferências, janela ativa/silenciosa, agendamento local contextual, cancelamento/reagendamento e navegação ao tocar.
- **Recursos/arquivos principais envolvidos:** `@capacitor/local-notifications`, metas e registros locais, idioma/fuso, preferências, Android, Data Safety e testes físicos.
- **O que foi feito:** A auditoria #328 entrou na main (`e17c5e7`). O #329 (`a523181`) contém lembretes Android opcionais; o candidato local `a7f019c` integra `2e30fcf`. Não está na main. Faltam CI do candidato integrado e prova física.

### [C26-C] - Push e backend de notificações

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** manter rastreável a expansão futura para mensagens remotas sem ampliar o MVP local por inferência.
- **O que se planeja fazer:** após validar C26-B e aprovar nova Tarefa 0, avaliar FCM, tokens por dispositivo, agendamento servidor, consentimento, retenção/exclusão e relação com C17.
- **Recursos/arquivos principais envolvidos:** FCM, backend ainda não definido, tokens por dispositivo, política de privacidade, Data Safety e preferências de comunicação.

### [C30-A] - Produto e contrato de planos

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** definir a oferta comercial antes de codificar cobrança ou direitos de acesso.
- **O que se planeja fazer:** aprovar benefícios gratuitos/pagos, preços, periodicidade, teste/ofertas, tratamento dos testers e estados de entitlement sem hardcode comercial no cliente.
- **Recursos/arquivos principais envolvidos:** ROADMAP, contrato de tiers C14-F1, catálogo Play, UX de planos, termos e decisões do responsável.

### [C30-B] - Backend de entitlements

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar o backend a fonte de verdade verificável dos benefícios pagos associados à conta Trofia.
- **O que se planeja fazer:** verificar compras no servidor e manter estados idempotentes de compra/assinatura sem confiar no cliente nem armazenar dados de pagamento.
- **Recursos/arquivos principais envolvidos:** Google Play Developer API, Functions/Cloud Run a definir na Tarefa 0, Firestore canônico, Auth, App Check, IAM e testes.

### [C30-C] - Integração Android e restauração

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** permitir compra, restauração e gerenciamento transparentes pela Google Play no aplicativo Android.
- **O que se planeja fazer:** integrar Play Billing, catálogo e estados recuperáveis; restaurar direitos entre reinstalação/aparelhos sem associar compra à conta errada.
- **Recursos/arquivos principais envolvidos:** Google Play Billing, módulo nativo Android/Capacitor, Play Console, telas PT/EN/ES, lifecycle e testes com license testers.

### [C30-D] - Ciclo de vida, reconciliação e segurança

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** manter direitos corretos diante de renovação, cancelamento, falha de pagamento, reembolso e eventos duplicados.
- **O que se planeja fazer:** processar notificações em tempo real de forma idempotente, consultar o estado oficial, reconhecer compras verificadas e reconciliar divergências com observabilidade sanitizada.
- **Recursos/arquivos principais envolvidos:** RTDN/Pub/Sub, Google Play Developer API, backend de entitlements, filas/retries, monitoramento e runbooks.

### [C30-E] - Compliance, testes e rollout

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** provar a cobrança e os direitos no artefato distribuído antes de expor planos ao público.
- **O que se planeja fazer:** atualizar política/termos/Data Safety, configurar produtos e testers, validar todos os ciclos principais, rollback e AAB Play interno antes do C25.
- **Recursos/arquivos principais envolvidos:** políticas trilíngues, Play Console, license testers, Pages, AAB, Galaxy físico, CI, documentação operacional e C25.

### [DOC-RECONCILIACAO-C14] - Granularidade e gate documental da frente principal

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 15/09/2026.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** eliminar lacunas entre o resumo compartilhado e o histórico detalhado e impedir que novas fatias sejam encerradas sem documentação completa.
- **O que se planeja fazer:** separar no histórico C14-B1/B2, C14-C1–C5 e C14-F1/F2, formalizar o padrão obrigatório e torná-lo instrução operacional do repositório.
- **Recursos/arquivos principais envolvidos:** `AGENTS.md`, `documentation/PADRAO-DOCUMENTACAO.md`, `documentation/README.md`, `documentation/estado-atual/RESUMO-STATUS.md` e `documentation/historico/2026-08-31-principal-arquitetura-ia-dados.md`.
- **O que foi feito:** o PR #208 eliminou os agregados C14-B/C/F do histórico, criou uma entrada completa por fatia, registrou DOC-FORMAT-198 e tornou o padrão documental uma instrução obrigatória do repositório.
- **Alinhamento:** 100%; todas as lacunas confirmadas na reconciliação foram corrigidas sem alterar registros de outras frentes por inferência.

### Frente principal — sequências concluídas

### [C01-A] - Textos e proteção de encoding

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/08/2026.
- **Data de conclusão:** 01/08/2026.
- **Propósito:** eliminar textos corrompidos e impedir regressões de codificação nos módulos executados pelo app.
- **O que se planeja fazer:** corrigir D01/D02, ampliar o scanner de mojibake para todo o runtime e validar PT/EN/ES.
- **Recursos/arquivos principais envolvidos:** `nutrition-feedback-ai.js`, `verify-email-screen.js`, `scripts/audit-i18n.js`, `scripts/encoding-audit.js` e testes de encoding/i18n.
- **O que foi feito:** O PR #83 ampliou a auditoria de encoding e corrigiu as superfícies PT/EN/ES afetadas.
- **Alinhamento:** 100%.

### [C01-B] - Domínio de datas civis

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/08/2026.
- **Data de conclusão:** 01/08/2026.
- **Propósito:** evitar deslocamentos de data, erros de DST e divergências entre loaders e metas históricas.
- **O que se planeja fazer:** criar helpers únicos de hoje local, soma/diferença civil e migrar janelas semanais/mensais, nascimento e metas.
- **Recursos/arquivos principais envolvidos:** `date-utils.js`, `history-loaders.js`, `goal-calculator.js`, `body-metrics-model.js`, `firebase-storage.js`, controladores e testes de datas.
- **O que foi feito:** O PR #84 centralizou as operações de data civil e migrou os consumidores sem alterar chaves históricas.
- **Alinhamento:** 100%.

### [C01-C] - Virada reativa da meia-noite

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/08/2026.
- **Data de conclusão:** 01/08/2026.
- **Propósito:** trocar o dia ativo sem carregar ou salvar estado pertencente ao dia anterior.
- **O que se planeja fazer:** substituir TODAY estático, suspender autosaves durante a troca e reidratar log, água, suplementos e nota.
- **Recursos/arquivos principais envolvidos:** `autosave-scheduler.js`, `nutrition-tracker-controller.js`, `app.js`, `nutrition-tracker.jsx`, `src/App.jsx` e testes com relógio/fuso.
- **O que foi feito:** O PR #85 implementou relógio local reativo, suspensão dos autosaves e reidratação segura do novo dia.
- **Alinhamento:** 100%.

### [UX80-F1] - Tooltip semanal e centralização de Nutrientes

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** remover a duplicação do tooltip de ontem e alinhar texto/seta como um único bloco.
- **O que se planeja fazer:** corrigir os itens 1 e 3 da rodada visual sem alterar os demais gráficos.
- **Recursos/arquivos principais envolvidos:** `week-screen.js`, `diary-screen.js` e testes unitários das telas Semana/Diário.
- **O que foi feito:** O PR #80 corrigiu a composição duplicada do tooltip e centralizou o controle “Nutrientes”.
- **Alinhamento:** 100%.

### [UX80-F2] - Ajuda e navegação de data sem sobreposição

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** impedir que o botão de ajuda cubra navegação, Hoje ou o fechamento do modal.
- **O que se planeja fazer:** reposicionar a ajuda e organizar a navegação de data em duas linhas responsivas.
- **Recursos/arquivos principais envolvidos:** `app.js`, `add-screen.js`, `nutrition-tracker-controller.js` e testes de layout/navegação.
- **O que foi feito:** O PR #80 reposicionou o botão de ajuda e estabilizou a navegação de data nas superfícies afetadas.
- **Alinhamento:** 100%.

### [UX80-F3] - Horário opcional da refeição

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** permitir registrar a hora real da refeição sem tornar o fluxo mais pesado.
- **O que se planeja fazer:** adicionar “+ Informar horário”, aplicando o mesmo horário a todos os itens e mantendo agora como padrão.
- **Recursos/arquivos principais envolvidos:** `add-screen.js`, `nutrition-tracker-controller.js`, `meal-review-modal.js` e testes de registro.
- **O que foi feito:** O PR #80 adicionou o controle recolhido e persistiu o horário escolhido em todos os métodos de registro.
- **Alinhamento:** 100%.

### [UX80-F4] - Fechamento seguro do modal Adicionar

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** fechar o modal somente depois de persistência bem-sucedida e devolver o usuário à origem exata.
- **O que se planeja fazer:** capturar aba/data/scroll, restaurá-los no sucesso e manter o modal aberto em qualquer erro.
- **Recursos/arquivos principais envolvidos:** `add-screen.js`, `nutrition-tracker-controller.js`, `app.js`, navegação Android e testes.
- **O que foi feito:** O PR #80 passou a fechar após sucesso e restaurar aba, data e rolagem; validação, IA ou persistência falhas não fecham.
- **Alinhamento:** 100%.

### [UX80-F5] - Categorias do Diário somente quando preenchidas

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** reduzir ruído visual e ordenar refeições pelo horário real.
- **O que se planeja fazer:** ocultar categorias vazias, manter apenas o botão global Adicionar e ordenar por primeiro horário com fallback MEALS.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `nutrition-tracker-controller.js` e testes unitários/autenticados do Diário.
- **O que foi feito:** O PR #80 ocultou categorias vazias, removeu botões individuais e aplicou ordenação cronológica estável.
- **Alinhamento:** 100%.

### [UX80-F6] - Água em resumo colapsável

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** reduzir a altura do bloco de água sem perder nenhuma ação.
- **O que se planeja fazer:** mostrar resumo e barra fina fechados; expor rápidos, personalizado, lista e meta ao expandir.
- **Recursos/arquivos principais envolvidos:** `app.js`, `nutrition-tracker-controller.js` e testes da interface de água.
- **O que foi feito:** O PR #80 entregou o resumo colapsável preservando valores rápidos, customização, histórico e meta.
- **Alinhamento:** 100%.

### [UX80-F7] - Estado local da Trofia IA

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** informar o estado da última chamada sem criar uma consulta adicional ao Worker.
- **O que se planeja fazer:** adicionar Trofia IA ao menu, sanitizar sessionStorage e distinguir 429 por escopo/Retry-After.
- **Recursos/arquivos principais envolvidos:** `ai-client.js`, `worker/src/ai-worker.js`, `app.js` e testes do cliente/Worker.
- **O que foi feito:** O PR #80 adicionou os seis estados locais e enriqueceu respostas 429 com `scope` sanitizado.
- **Alinhamento:** 100%.

### [UX80-F8] - Documentação e validação da rodada UX

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/07/2026.
- **Data de conclusão:** 31/07/2026.
- **Propósito:** encerrar a rodada com rastreabilidade e regressão completa.
- **O que se planeja fazer:** atualizar inventário/changelog e validar unitários, smoke, Vite e cutover.
- **Recursos/arquivos principais envolvidos:** `CHANGELOG_DESIGN.md`, `bug-inventory.txt`, `STABILITY_TODO.md` e suítes de teste.
- **O que foi feito:** O PR #80 registrou a rodada e fechou os gates locais e autenticados.
- **Alinhamento:** 100%.

### [C20-A] - Contrato e matriz de calibração do score

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** definir o significado contextual da nota 0–5 antes de alterar produção.
- **O que se planeja fazer:** formalizar componentes, faixas, cobertura, confiança e casos de referência.
- **Recursos/arquivos principais envolvidos:** `NUTRITION_SCORE.md`, `tests/fixtures/meal-score-calibration.json`, i18n e testes de calibração.
- **O que foi feito:** O PR #129 estabeleceu o contrato e a matriz canônica, incluindo a correção de sal versus sódio.
- **Alinhamento:** 100%.

### [C20-B] - Algoritmo meal-score-v2

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** calibrar a nota contextual com horário real, curvas e dados opcionais completos.
- **O que se planeja fazer:** implementar v2 versionada sem recalcular snapshots históricos.
- **Recursos/arquivos principais envolvidos:** `meal-score.js`, `nutrition-feedback-ai.js`, `nutrition-tracker-controller.js`, fixture de calibração e testes.
- **O que foi feito:** O PR #131 implementou `meal-score-v2`, cobertura/confiança e componentes opcionais de carboidrato e gordura.
- **Alinhamento:** 100%.

### [C20-C] - Integração do score v2

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** usar o algoritmo calibrado no controlador e no GA preservando resultados já salvos.
- **O que se planeja fazer:** integrar v2 aos fluxos ativos e manter retrocompatibilidade de snapshots.
- **Recursos/arquivos principais envolvidos:** `meal-score.js`, `meal-ga.js`, `ga-result-card.js`, `nutrition-tracker-controller.js` e testes autenticados.
- **O que foi feito:** O PR #132 integrou a nota v2 ao GA/controlador e manteve leitura dos snapshots anteriores.
- **Alinhamento:** 100%.

### [C20-D] - Apresentação mínima da pontuação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** explicar nota, faixas, confiança e provisoriedade sem linguagem diagnóstica.
- **O que se planeja fazer:** apresentar rótulos corretos e o motivo específico da baixa cobertura.
- **Recursos/arquivos principais envolvidos:** `ga-result-card.js`, `meal-review-modal.js` e testes unitários/autenticados da apresentação.
- **O que foi feito:** O PR #134 exibiu confiança, faixas e razões específicas para nota provisória.
- **Alinhamento:** 100%.

### [C20-E] - Validação final da pontuação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** comprovar estabilidade do C20 nos idiomas e runtimes suportados.
- **O que se planeja fazer:** executar matriz PT/EN/ES, desktop/mobile e suíte autenticada completa.
- **Recursos/arquivos principais envolvidos:** `ROADMAP.md`, `tests/smoke/authenticated-flows.spec.js` e pipelines CI/Pages.
- **O que foi feito:** O PR #135 encerrou o C20 com matriz integral verde.
- **Alinhamento:** 100%.

### [C19-A] - Contrato e integridade dos snapshots

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** garantir que avaliações aceitas não sobrevivam a edições incompatíveis nem apareçam malformadas.
- **O que se planeja fazer:** definir agrupamento, invalidação conservadora, duplicação sem metadados e leitura fail-closed.
- **Recursos/arquivos principais envolvidos:** `meal-score.js`, `nutrition-tracker-controller.js` e respectivos testes unitários.
- **O que foi feito:** O PR #137 implementou contrato, invalidação do grupo e ocultação fail-closed.
- **Alinhamento:** 100%.

### [C19-B] - Avaliação opcional e retry contextual

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** eliminar loading/retry inadequado sem tornar a avaliação obrigatória.
- **O que se planeja fazer:** manter Registrar refeição e oferecer retry apenas quando a explicação de IA falhar.
- **Recursos/arquivos principais envolvidos:** `meal-review-ai.js`, `meal-review-modal.js`, `nutrition-tracker-controller.js` e testes smoke/unitários.
- **O que foi feito:** O PR #139 estabilizou o fluxo opcional, renomeou a ação e restringiu o retry à falha explicativa.
- **Alinhamento:** 100%.

### [C19-C] - Avaliação opcional no fluxo de foto

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** oferecer o mesmo motor calibrado após reconhecimento por imagem sem bloquear a confirmação.
- **O que se planeja fazer:** integrar a ação opcional à revisão C24 preservando Confirmar refeição.
- **Recursos/arquivos principais envolvidos:** `image-meal-flow.js`, `image-meal-screen.js`, `nutrition-tracker-controller.js`, `src/App.jsx` e testes.
- **O que foi feito:** O PR #140 integrou a avaliação opcional à foto e preservou o caminho direto de confirmação.
- **Alinhamento:** 100%.

### [C19-D] - Badge da avaliação aceita no Diário

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** tornar avaliações persistidas consultáveis sem permitir edição acidental.
- **O que se planeja fazer:** agrupar por `mealEvaluationId`, mostrar badge e abrir detalhe somente leitura.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `nutrition-tracker-controller.js`, entrypoints, navegação Android e testes.
- **O que foi feito:** O PR #142 entregou badge agrupado e detalhe somente leitura no Diário.
- **Alinhamento:** 100%.

### [C19-E] - Validação final da avaliação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** encerrar a integração C19 com cobertura real nos idiomas e layouts.
- **O que se planeja fazer:** executar suíte completa, CI autenticado e matriz PT/EN/ES desktop/mobile.
- **Recursos/arquivos principais envolvidos:** `ROADMAP.md`, testes smoke autenticados e pipelines CI/Pages.
- **O que foi feito:** O PR #145 fechou o C19 com toda a matriz verde.
- **Alinhamento:** 100%.

### [C08-A] - Política e matriz nutricional da IA

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** alinhar sete superfícies de IA aos critérios canônicos C20/C19.
- **O que se planeja fazer:** formalizar nutrientes, ausência, cobertura, linguagem e contratos antes de produção.
- **Recursos/arquivos principais envolvidos:** `AI_NUTRITION_POLICY.md`, `PENDENCIAS.md`, fixture `ai-nutrition-policy.json` e testes.
- **O que foi feito:** O PR #147 criou a política versionada `c08-ai-nutrition-policy-v1` e sua matriz executável.
- **Alinhamento:** 100%.

### [C08-B] - Ausente não é zero

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** impedir que dados nutricionais desconhecidos sejam tratados como zero real.
- **O que se planeja fazer:** distinguir ausência, zero declarado e cobertura nas superfícies afetadas.
- **Recursos/arquivos principais envolvidos:** `dish-description-ai.js`, `eating-patterns-ai.js`, `nutrition-feedback-ai.js`, controlador e testes.
- **O que foi feito:** O PR #149 separou ausência de zero e passou a relatar cobertura exata em PT/EN/ES.
- **Alinhamento:** 100%.

### [C08-C] - Estimativas estruturadas

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** uniformizar preenchimento de alimento, descrição textual e foto com validação estrita.
- **O que se planeja fazer:** criar endpoints estruturados e reutilizar o contrato/editor compartilhado do C24.
- **Recursos/arquivos principais envolvidos:** `food-autofill-ai.js`, `dish-description-ai.js`, `ai-client.js`, `add-screen.js`, Worker e testes.
- **O que foi feito:** O PR #151 alinhou os três fluxos, adicionou endpoints estruturados e validação fail-closed.
- **Alinhamento:** 100%.

### [C08-D] - Feedback e padrões alimentares

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** melhorar análises narrativas usando dados disponíveis sem enviar atributos pessoais desnecessários.
- **O que se planeja fazer:** incluir cobertura real, linguagem não diagnóstica e minimizar nome/idade/sexo/antropometria.
- **Recursos/arquivos principais envolvidos:** `nutrition-feedback-ai.js`, `eating-patterns-ai.js`, política/fixture e testes.
- **O que foi feito:** O PR #152 incluiu nutrientes disponíveis, cobertura e minimização de dados nos prompts narrativos.
- **Alinhamento:** 100%.

### [C08-E] - Despensa e explicação da avaliação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** garantir que sugestões usem somente itens válidos da despensa e alinhar a explicação C19.
- **O que se planeja fazer:** extrair prompts embutidos, estruturar sugestões e validar a saída contra a despensa.
- **Recursos/arquivos principais envolvidos:** `pantry-suggestions-ai.js`, `meal-review-ai.js`, `ai-client.js`, Worker, política e documentação.
- **O que foi feito:** O PR #165 criou `/v1/ai/pantry-suggestions`, validação fail-closed e alinhou a explicação de avaliação.
- **Alinhamento:** 100%.

### [C08-F] - Validação final dos critérios de IA

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** provar os contratos contra idiomas, dados adversariais e Gemini real.
- **O que se planeja fazer:** cobrir PT/EN/ES, ausentes, respostas malformadas, prompts adversariais e avaliação controlada.
- **Recursos/arquivos principais envolvidos:** workflows C08/pantry, `AI_NUTRITION_POLICY.md`, `ROADMAP.md`, testes e Worker publicado.
- **O que foi feito:** O PR #167 concluiu a matriz e a prova controlada após deploy do Worker.
- **Alinhamento:** 100%.

### [C22-F1] - Infraestrutura de Functions e emuladores

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 18/08/2026.
- **Data de conclusão:** 18/08/2026.
- **Propósito:** criar uma base administrativa separada do Worker para exclusão integral de contas.
- **O que se planeja fazer:** configurar Functions 2nd gen, Admin SDK, emuladores e contratos de infraestrutura.
- **Recursos/arquivos principais envolvidos:** `functions/`, `firebase.json`, `.firebaserc`, workflows e testes de infraestrutura.
- **O que foi feito:** O PR #99 criou a base em `europe-southwest1` e os ambientes de teste.
- **Alinhamento:** 100%.

### [C22-F2] - Motor idempotente de exclusão

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 18/08/2026.
- **Data de conclusão:** 18/08/2026.
- **Propósito:** transformar exclusão em saga retomável e segura contra repetição.
- **O que se planeja fazer:** implementar estados, idempotência, falhas/retries e testes puros.
- **Recursos/arquivos principais envolvidos:** `functions/src/account-deletion-engine.js`, testes do motor e fixtures autenticadas.
- **O que foi feito:** O PR #100 implementou o motor da saga e estabilizou fixtures relacionadas.
- **Alinhamento:** 100%.

### [C22-F3] - Lock e exclusão recursiva

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 21/08/2026.
- **Data de conclusão:** 21/08/2026.
- **Propósito:** impedir novas escritas enquanto todos os dados canônicos e subcoleções são removidos.
- **O que se planeja fazer:** adicionar lock nas rules, recursão administrativa e testes de concorrência.
- **Recursos/arquivos principais envolvidos:** `firestore.rules`, `functions/src/firestore-account-deletion.js` e testes de rules/recursão.
- **O que foi feito:** O PR #103 implementou lock, remoção recursiva e cenários concorrentes.
- **Alinhamento:** 100%.

### [C22-F4] - Fila, retries e reconciliação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 21/08/2026.
- **Data de conclusão:** 21/08/2026.
- **Propósito:** processar exclusões assincronamente sem perder jobs falhos ou duplicados.
- **O que se planeja fazer:** integrar Cloud Tasks, backoff por etapa, retenção/TTL de falhos e entrega duplicada.
- **Recursos/arquivos principais envolvidos:** `functions/src/account-deletion-jobs.js`, `account-deletion-task.js`, índices/TTL, `firebase.json` e testes.
- **O que foi feito:** O PR #104 entregou fila em `europe-west1`, reconciliação e idempotência de tarefas.
- **Alinhamento:** 100%.

### [C22-F5] - Cliente, App Check e limpeza local

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 21/08/2026.
- **Data de conclusão:** 21/08/2026.
- **Propósito:** iniciar a exclusão protegida e impedir persistência local posterior ao aceite do job.
- **O que se planeja fazer:** integrar painel, callable protegida, suspensão de autosave e limpeza mantendo idioma/tema.
- **Recursos/arquivos principais envolvidos:** `account-deletion-client.js`, `privacy-panel.js`, `app-check-client.js`, entrypoints Android/web e testes.
- **O que foi feito:** O PR #105 integrou o fluxo assíncrono, App Check e o lifecycle local seguro.
- **Alinhamento:** 100%.

### [C22-F6] - Deploy e teste destrutivo descartável

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 21/08/2026.
- **Data de conclusão:** 21/08/2026.
- **Propósito:** comprovar a saga em produção sem tocar em conta real.
- **O que se planeja fazer:** publicar Functions/Tasks e executar exclusão real com conta descartável criada dinamicamente.
- **Recursos/arquivos principais envolvidos:** Firebase Functions, Cloud Tasks, App Check Android/web, scripts de teste destrutivo e logs sanitizados.
- **O que foi feito:** O rollout do PR #105 validou aceite, lock, remoção Auth/Firestore e idempotência numa conta descartável.
- **Alinhamento:** 100%.

### [C22-F7] - Validação final, política e rollout

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 21/08/2026.
- **Data de conclusão:** 21/08/2026.
- **Propósito:** fechar operação, compliance e prova Play Integrity da exclusão administrativa.
- **O que se planeja fazer:** validar matriz final, atualizar/publicar política e Data Safety e testar AAB distribuído pela Play.
- **Recursos/arquivos principais envolvidos:** `C22_ROLLOUT.md`, políticas PT/EN/ES, `GOOGLE_PLAY_DATA_SAFETY.md`, índices/TTL e AAB Play.
- **O que foi feito:** O PR #106 e a validação física posterior encerraram o C22 em produção.
- **Alinhamento:** 100%.

### [C23-F1] - Inventário e migrador administrativo

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 22/08/2026.
- **Data de conclusão:** 22/08/2026.
- **Propósito:** classificar dados legados e conflitos antes de qualquer escrita ou exclusão.
- **O que se planeja fazer:** criar dry-run paginado, fail-closed e testável via Admin SDK.
- **Recursos/arquivos principais envolvidos:** `functions/scripts/c23-legacy-dry-run.js`, `legacy-migration-inventory.js`, `firebase.json` e testes.
- **O que foi feito:** O PR #107 entregou inventário/migrador somente leitura com classificação conservadora.
- **Alinhamento:** 100%.

### [C23-F2] - Cópia e verificação dos legados

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 23/08/2026.
- **Data de conclusão:** 23/08/2026.
- **Propósito:** migrar dados reais sem apagar a origem e parar diante de conflitos.
- **O que se planeja fazer:** copiar/mesclar os 54 documentos, verificar cada destino e manter legados intactos.
- **Recursos/arquivos principais envolvidos:** `c23-legacy-copy.js`, `legacy-migration-copy.js`, inventário e testes.
- **O que foi feito:** O PR #108 registrou a ferramenta; a execução real verificou individualmente os 54 destinos sem conflito.
- **Alinhamento:** 100%.

### [C23-F3] - Rules transitórias

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 23/08/2026.
- **Data de conclusão:** 23/08/2026.
- **Propósito:** retirar a exclusão legada do cliente antes do corte de leitura.
- **O que se planeja fazer:** negar delete legado, manter leitura temporária e testar owner/outro usuário/lock/canônico.
- **Recursos/arquivos principais envolvidos:** `firestore.rules` e testes de emulador em `functions/test/firestore-rules.emulator.test.js`.
- **O que foi feito:** O PR #109 publicou a transição que preservava leitura e removia exclusão client-side.
- **Alinhamento:** 100%.

### [C23-F4] - Corte do cliente legado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/08/2026.
- **Data de conclusão:** 27/08/2026.
- **Propósito:** parar normalização automática e exclusão client-side sem quebrar backups antigos.
- **O que se planeja fazer:** simplificar Firestore interno, remover módulo de exclusão e extrair helpers de merge retrocompatíveis.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-internal.js`, `firebase-account-data-internal.js`, módulos de backup/migração e três entrypoints.
- **O que foi feito:** O PR #110 cortou caminhos runtime legados e manteve importação de backups antigos.
- **Alinhamento:** 100%.

### [C23-F5] - Janela observacional

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/08/2026.
- **Data de conclusão:** não determinado.
- **Propósito:** detectar regressões tardias antes da exclusão física irreversível.
- **O que se planeja fazer:** distribuir build intermediária e observar Semana/dados/testers por sete dias completos.
- **Recursos/arquivos principais envolvidos:** AAB intermediário, Play Console, aba Semana e relatos dos testers.
- **O que foi feito:** A janela aprovada terminou sem duplicação, ausência de dados ou relato de erro.
- **Alinhamento:** 100%.

### [C23-F6] - Fechamento físico dos legados

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/08/2026.
- **Data de conclusão:** 27/08/2026.
- **Propósito:** eliminar somente fontes verificadas após criar uma recuperação externa.
- **O que se planeja fazer:** exportar Firestore, reconfirmar destinos, excluir legados verificados e fechar leitura nas rules.
- **Recursos/arquivos principais envolvidos:** `c23-legacy-delete.js`, `legacy-migration-delete.js`, `firestore.rules`, export gerenciado e testes.
- **O que foi feito:** O PR #111 fechou as rules e a execução administrativa confirmou contagem final de zero documentos legados.
- **Alinhamento:** 100%.

### [C23-F7] - Documentação e retenção

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 27/08/2026.
- **Data de conclusão:** 28/08/2026.
- **Propósito:** registrar o corte, a compatibilidade preservada e a retenção do export.
- **O que se planeja fazer:** marcar roadmap/bugs, manter import antigo e limpeza C22, e aplicar lifecycle de 90 dias ao export.
- **Recursos/arquivos principais envolvidos:** `ROADMAP.md`, `bug-inventory.txt`, bucket de export e documentação operacional.
- **O que foi feito:** O PR #112 encerrou C23 e registrou A01/A02/A03 como resolvidos; lifecycle de 90 dias foi aplicado.
- **Alinhamento:** 100%.

### [C24-F1] - Contrato e editor compartilhado

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/08/2026.
- **Data de conclusão:** 01/08/2026.
- **Propósito:** criar uma representação reutilizável para revisar estimativas de refeição.
- **O que se planeja fazer:** extrair domínio/editor compartilhado antes de implementar captura e IA.
- **Recursos/arquivos principais envolvidos:** `meal-estimate.js`, `meal-estimate-editor.js`, cópias ESM e testes unitários.
- **O que foi feito:** O PR #89 criou contrato/editor compartilhados por foto e descrição.
- **Alinhamento:** 100%.

### [C24-F2] - Worker multimodal

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 02/08/2026.
- **Data de conclusão:** 02/08/2026.
- **Propósito:** analisar JPEG autenticado sem persistir imagem e sob limites próprios.
- **O que se planeja fazer:** criar `/v1/ai/image-meal`, schema estruturado, limites 1,5/2,2 MB e rate limit 2 imagens/min.
- **Recursos/arquivos principais envolvidos:** `worker/src/ai-worker.js`, `image-meal.js`, `rate-limiter.js` e testes do Worker.
- **O que foi feito:** O PR #90 entregou endpoint multimodal, validação e limites acumulados.
- **Alinhamento:** 100%.

### [C24-F3] - Captura e pré-processamento

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 02/08/2026.
- **Data de conclusão:** 02/08/2026.
- **Propósito:** obter câmera/galeria com payload consistente e sem metadados persistidos.
- **O que se planeja fazer:** integrar Camera 8.x, fallback web, orientação, 1.280 px e JPEG 80%.
- **Recursos/arquivos principais envolvidos:** `meal-image-capture.js`, `@capacitor/camera`, `src/App.jsx`, Gradle/Capacitor e testes.
- **O que foi feito:** O PR #91 implementou captura, galeria, normalização, preview e descarte temporário.
- **Alinhamento:** 100%.

### [C24-F4] - Tela dedicada de reconhecimento

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 02/08/2026.
- **Data de conclusão:** 02/08/2026.
- **Propósito:** oferecer estados completos de captura, processamento, revisão e erros.
- **O que se planeja fazer:** criar tela com cancelamento, resultado editável e mensagens distintas por categoria de falha.
- **Recursos/arquivos principais envolvidos:** `image-meal-screen.js`, `image-meal-flow.js`, `image-meal-client.js`, componentes ESM e testes.
- **O que foi feito:** O PR #92 entregou a máquina de estados e a revisão editável.
- **Alinhamento:** 100%.

### [C24-F5] - Persistência da refeição reconhecida

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 08/08/2026.
- **Data de conclusão:** 09/08/2026.
- **Propósito:** registrar estimativas revisadas sem guardar a imagem e sem perder a origem da navegação.
- **O que se planeja fazer:** persistir itens individuais com `_estimated`/`_estimateSource`, categoria/horário e falha recuperável.
- **Recursos/arquivos principais envolvidos:** `image-meal-registration.js`, `nutrition-tracker-controller.js`, `src/App.jsx` e testes.
- **O que foi feito:** O PR #94 integrou `saveMealRegistration()`, preservou a tela no erro e restaurou a origem no sucesso.
- **Alinhamento:** 100%.

### [C24-F6] - Privacidade e Data Safety

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/08/2026.
- **Data de conclusão:** 09/08/2026.
- **Propósito:** tornar a coleta transitória de fotos transparente antes de expor o recurso.
- **O que se planeja fazer:** sincronizar políticas PT/EN/ES, guia do Play e publicação pública antes dos testers.
- **Recursos/arquivos principais envolvidos:** `PRIVACY_POLICY_PT-BR.md`, `PRIVACY_POLICY_EN.md`, `PRIVACY_POLICY_ES.md`, `GOOGLE_PLAY_DATA_SAFETY.md` e testes.
- **O que foi feito:** O PR #95 atualizou compliance; política, Data Safety e Cloud Billing foram confirmados antes do rollout.
- **Alinhamento:** 100%.

### [C24-F7] - Validação física e rollout

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 13/08/2026.
- **Data de conclusão:** 17/08/2026.
- **Propósito:** validar qualidade, robustez e integração real antes de liberar aos testers.
- **O que se planeja fazer:** publicar Worker, comparar High/Medium, testar fotos reais/Android e liberar navegação somente após gates.
- **Recursos/arquivos principais envolvidos:** `C24_FATIA_7_VALIDACAO.md`, Worker/Interactions API, captura, scripts de deploy e matriz Android.
- **O que foi feito:** Os PRs #96–#97 corrigiram o adaptador do provider, validaram fotos reais e liberaram Reconhecer por foto.
- **Alinhamento:** aproximadamente 90% — o contrato público permaneceu igual, mas o adaptador interno precisou migrar para a Interactions API após rejeições do schema; impacto final positivo para compatibilidade real.

### [C28-F1] - Quick wins de leitura e CI por SHA

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 28/08/2026.
- **Data de conclusão:** 28/08/2026.
- **Propósito:** reduzir imediatamente leituras redundantes e duplicação da suíte autenticada.
- **O que se planeja fazer:** coalescer leituras óbvias e executar o CI autenticado uma única vez por SHA.
- **Recursos/arquivos principais envolvidos:** `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `firebase-firestore-internal.js` e testes.
- **O que foi feito:** O PR #113 reaplicou os quick wins válidos e eliminou a duplicação entre workflows.
- **Alinhamento:** 100%.

### [C28-F2] - Firebase App, Auth modular e App Check

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 28/08/2026.
- **Data de conclusão:** 28/08/2026.
- **Propósito:** estabelecer uma instância modular compartilhada e autenticação compatível com cache protegido.
- **O que se planeja fazer:** migrar Auth, integrar reCAPTCHA web e ponte Play Integrity Android sem ativar o cutover ainda.
- **Recursos/arquivos principais envolvidos:** `firebase-app-client.js`, `firebase-auth-sdk.js`, `app-check-client.js`, cópias ESM e testes.
- **O que foi feito:** O PR #114 entregou a fundação modular e a ponte de App Check.
- **Alinhamento:** 100%.

### [C28-F3] - Adaptador Firestore SDK

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 28/08/2026.
- **Data de conclusão:** 28/08/2026.
- **Propósito:** substituir REST pelo SDK oficial sem alterar o contrato público de storage.
- **O que se planeja fazer:** implementar get/set/delete/list sobre o schema canônico C23.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-sdk.js`, cópia ESM e testes de composição/contrato.
- **O que foi feito:** O PR #115 introduziu o adaptador modular mantendo a API pública existente.
- **Alinhamento:** 100%.

### [C28-F4] - Cache persistente e lifecycle

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 28/08/2026.
- **Data de conclusão:** 28/08/2026.
- **Propósito:** oferecer cache offline protegido sem replay entre contas ou após exclusão.
- **O que se planeja fazer:** ativar IndexedDB multi-tab/100 MB e limpar cache em logout, troca de conta e exclusão.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-lifecycle.js`, Auth/Firestore SDK, runtime ESM e testes.
- **O que foi feito:** O PR #116 implementou cache persistente, escolha de confiança web e encerramento seguro.
- **Alinhamento:** 100%.

### [C28-F5] - Loaders cache-first e deduplicação

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** evitar refetches repetitivos ao navegar por dados já consultados.
- **O que se planeja fazer:** agrupar Semana/calendário/recentes/padrões/relatórios e reutilizar subscriptions.
- **Recursos/arquivos principais envolvidos:** `history-loaders.js`, `firebase-firestore-sdk.js`, `nutrition-tracker-controller.js` e testes.
- **O que foi feito:** O PR #117 entregou leituras cache-first e subscriptions reutilizáveis.
- **Alinhamento:** 100%.

### [C28-F6A] - IDs idempotentes e mutações diárias

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** criar identidade estável para escritas offline e preparar granularização concorrente.
- **O que se planeja fazer:** introduzir IDs idempotentes e transformação pura das entradas do dia.
- **Recursos/arquivos principais envolvidos:** `daily-entry-model.js`, `nutrition-tracker-controller.js`, `src/App.jsx`, baseline/fixtures e testes.
- **O que foi feito:** O PR #118 criou o domínio idempotente para entradas diárias.
- **Alinhamento:** 100%.

### [C28-F6B] - Esquema granular de alta concorrência

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** evitar que autosaves agregados sobrescrevam alterações concorrentes.
- **O que se planeja fazer:** persistir log, água e suplementos em documentos granulares aceitos pelas rules.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-sdk.js`, `firestore.rules`, runtime ESM e testes de emulador/SDK.
- **O que foi feito:** O PR #119 criou o esquema granular e suas regras.
- **Alinhamento:** 100%.

### [C28-F6C] - Leitura retrocompatível durante migração

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** manter dados antigos visíveis enquanto novos registros usam o formato granular.
- **O que se planeja fazer:** mesclar leitura agregada antiga com documentos granulares novos sem duplicação.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-sdk.js`, `firestore.rules`, runtime e testes de composição/emulador.
- **O que foi feito:** O PR #120 implementou leitura híbrida retrocompatível.
- **Alinhamento:** 100%.

### [C28-F6D] - Estados de sincronização e retries

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** tornar escritas offline observáveis e recuperáveis.
- **O que se planeja fazer:** expor pendente/sincronizado/erro, aguardar confirmações e oferecer retry seguro.
- **Recursos/arquivos principais envolvidos:** `firebase-sync-state.js`, `firebase-firestore-lifecycle.js`, SDK/runtime e testes.
- **O que foi feito:** O PR #121 implementou estados e retries sem duplicar mutações.
- **Alinhamento:** 100%.

### [C28-F6E] - Cutover final e fechamento do A09

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** eliminar a causa raiz das sobrescritas por autosave agregado.
- **O que se planeja fazer:** migrar consumidores para persistência granular e retirar autosaves concorrentes antigos.
- **Recursos/arquivos principais envolvidos:** `daily-entry-persistence.js`, `meal-ga.js`, `history-loaders.js`, controlador, entrypoints, SDK e inventário.
- **O que foi feito:** O PR #122 concluiu o cutover granular e marcou A09 como resolvido.
- **Alinhamento:** 100%.

### [C28-F7] - Backup, restauração e exclusão

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** adaptar operações globais ao cache e às escritas pendentes sem exportar estado enganoso.
- **O que se planeja fazer:** aguardar pending writes online, indicar export offline e encerrar SDK com segurança no C22.
- **Recursos/arquivos principais envolvidos:** `firebase-backup-internal.js`, Auth/lifecycle, `privacy-panel.js`, controladores/entrypoints e testes.
- **O que foi feito:** O PR #123 integrou backup/restauração/exclusão ao novo lifecycle.
- **Alinhamento:** 100%.

### [C28-F8] - Validação e rollout offline-first

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/08/2026.
- **Data de conclusão:** 29/08/2026.
- **Propósito:** comprovar o sistema em cenários reais de cache, concorrência e Android.
- **O que se planeja fazer:** validar emuladores, meia-noite, multi-aba, reconexão, encerramento, troca, backup, exclusão e leituras.
- **Recursos/arquivos principais envolvidos:** SDKs Firebase, Functions/emuladores, matriz física Android, testes e medição do Firestore.
- **O que foi feito:** O PR #124 encerrou C28 após CI, Pages e validação física/medição reais.
- **Alinhamento:** 100%.

### [DIARY-MENU-A] - Detalhes somente leitura no Diário

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** fazer a ação Detalhes mostrar informação útil sem permitir mutação.
- **O que se planeja fazer:** abrir modal com campos disponíveis, estimativa sanitizada e fechamento acessível.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, testes unitários e smoke autenticado, além da documentação desta frente.
- **O que foi feito:** O PR #182 entregou modal somente leitura com fechamento por botão, backdrop, Esc e Voltar Android.
- **Alinhamento:** 100%.

### [DIARY-MENU-B] - Editar quantidade e mover refeição

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** editar quantidade/tipo preservando identidade e integridade dos snapshots.
- **O que se planeja fazer:** criar editor único, mover pelo mesmo ID, invalidar C19 com aviso e provar aceitação das rules.
- **Recursos/arquivos principais envolvidos:** `daily-entry-model.js`, `diary-screen.js`, `nutrition-tracker-controller.js`, rules/emulador e testes.
- **O que foi feito:** O PR #184 entregou edição/movimentação em dias atuais e históricos e validou `mealKey` no emulador.
- **Alinhamento:** 100%.

### [PHOTO-03-A] - Transformação proporcional de estimativas

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** recalcular nutrientes coerentemente quando peso ou quantidade muda.
- **O que se planeja fazer:** criar função pura em que quantidade ajusta gramas/nutrientes e gramas ajustam apenas nutrientes.
- **Recursos/arquivos principais envolvidos:** `meal-estimate.js`, cópia ESM e testes unitários de domínio.
- **O que foi feito:** O PR #186 implementou a transformação, usando cada edição manual posterior como nova base proporcional.
- **Alinhamento:** 100%.

### [PHOTO-03-B] - Integração proporcional no editor

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** aplicar a regra de domínio igualmente a foto e descrição e persistir o resultado revisado.
- **O que se planeja fazer:** integrar o editor compartilhado aos dois fluxos sem guardar metadados transitórios.
- **Recursos/arquivos principais envolvidos:** `meal-estimate-editor.js`, `app.js`, `nutrition-tracker.jsx`, `src/App.jsx` e testes dos builders/persistência.
- **O que foi feito:** O PR #188 integrou quantidade, gramas e oito nutrientes aos fluxos de foto/texto e persistência.
- **Alinhamento:** 100%.

### [C29-A] - Contrato seguro de reclassificação por IA

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** permitir reavaliar somente um alimento classificado incorretamente, sem ampliar a coleta nem enfraquecer os contratos de IA já protegidos.
- **O que se planeja fazer:** definir requisição e resposta estruturadas, sanitizar e limitar a correção textual, exigir Auth/App Check, aplicar limites/rate limits, validar fail-closed e manter imagem, correção, prompt e resposta bruta estritamente transitórios.
- **Recursos/arquivos principais envolvidos:** Worker multimodal, `worker/src/ai-worker.js`, validação Firebase Auth/App Check, Durable Object/rate limiter, contratos de estimativa C24/C08, `image-meal-client.js` e testes do Worker/cliente.

### [C29-B] - Integração da reclassificação no editor compartilhado

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** oferecer correção assistida dentro da revisão por foto sem alterar outros alimentos nem retirar do usuário o controle final da estimativa.
- **O que se planeja fazer:** adicionar “Classificado incorretamente”, coletar descrição breve, substituir apenas o item escolhido após resposta válida, preservar os demais itens/edições e cobrir revisão, cancelamento, retry, erros, acessibilidade e PT/EN/ES.
- **Recursos/arquivos principais envolvidos:** `image-meal-screen.js`, `image-meal-flow.js`, `meal-estimate-editor.js`, composições legado/Vite, i18n, testes unitários/smoke e revisão de política/Data Safety.

### UI/UX — sequências aprovadas compartilhadas

### [S1] - ChoiceField reutilizável

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** substituir o seletor nativo de tipo de refeição por uma base visual e acessível reutilizável.
- **O que se planeja fazer:** criar bottom sheet One UI 8/Glass UI com seleção imediata, foco e PT/EN/ES.
- **Recursos/arquivos principais envolvidos:** React, CSS, `choice-field.js`, registro de refeição e Playwright.
- **O que foi feito:** o PR #126 entregou o componente controlado e migrou o tipo de refeição com fechamento imediato.
- **Alinhamento:** 100%.

### [S2] - ChoiceField nos seletores de refeição

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** remover pickers nativos dos demais contextos estáticos ligados a refeições.
- **O que se planeja fazer:** migrar categoria da foto, refeição alvo, refeição padrão e confiança da estimativa.
- **Recursos/arquivos principais envolvidos:** `choice-field.js`, fluxos de foto/GA/refeições salvas, CSS e Playwright.
- **O que foi feito:** o PR #130 integrou os quatro contextos, incluindo descrição e barra semântica de confiança.
- **Alinhamento:** 100%.

### [S3] - ChoiceField global em perfil, métricas e unidades

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** aplicar uma régua única aos seletores estáticos globais sem tornar decisões pequenas excessivamente pesadas.
- **O que se planeja fazer:** usar inline até cinco opções sem descrição e bottom sheet para listas maiores ou descritas.
- **Recursos/arquivos principais envolvidos:** `choice-field.js`, cadastro/perfil obrigatório, Métricas, Alimentos e testes visuais.
- **O que foi feito:** PRs #133, #136 e #138 migraram gênero/unidade de alimento inline e atividade/objetivo/suplemento em sheet.
- **Alinhamento:** 100%.

### [S4] - SearchableChoiceField dinâmico

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** tornar listas longas e dinâmicas pesquisáveis sem depender do seletor do sistema.
- **O que se planeja fazer:** criar sheet com busca fixa, filtragem sem acentos, contagem, destaque e scrollbar temática.
- **Recursos/arquivos principais envolvidos:** `searchable-choice-field.js`, refeição salva, suplemento do Diário, CSS e Playwright.
- **O que foi feito:** o PR #141 integrou os dois contextos dinâmicos com busca, resultado vazio acessível e claro/escuro.
- **Alinhamento:** 100%.

### [S5] - TemporalField de horário

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** remover o relógio Android no idioma do sistema e alinhar horário ao idioma interno do app.
- **O que se planeja fazer:** oferecer steppers e digitação direta de hora/minuto pelo keypad próprio.
- **Recursos/arquivos principais envolvidos:** `temporal-field.js`, `numeric-field.js`, registro de refeição, CSS e Playwright.
- **O que foi feito:** o PR #144 entregou horário controlado, locale independente e entrada direta com confirmação imediata.
- **Alinhamento:** 100%.

### [S6] - TemporalField de data

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 30/08/2026.
- **Data de conclusão:** 30/08/2026.
- **Propósito:** substituir a data de nascimento nativa por calendário coerente e trilíngue.
- **O que se planeja fazer:** criar calendário civil com navegação mensal e salto rápido de ano por digitação.
- **Recursos/arquivos principais envolvidos:** `temporal-field.js`, `login-screen.js`, `required-profile-modal.js`, CSS e Playwright.
- **O que foi feito:** o PR #146 migrou cadastro e perfil obrigatório preservando validação de datas e PT/EN/ES.
- **Alinhamento:** 100%.

### [S7a] - NumericField para quantidade de alimento

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** acelerar a edição frequente de quantidade sem substituir o IME Android global.
- **O que se planeja fazer:** criar keypad interno 0–9, decimal, apagar e confirmar para a quantidade principal.
- **Recursos/arquivos principais envolvidos:** `numeric-field.js`, `add-screen.js`, CSS e Playwright autenticado.
- **O que foi feito:** o PR #148 integrou o keypad e corrigiu o estado vazio para neutro até interação inválida.
- **Alinhamento:** 100%.

### [S7b] - NumericField em medidas corporais

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** reutilizar o keypad nos campos corporais de maior frequência sem quebrar overlays de Métricas.
- **O que se planeja fazer:** migrar peso, gordura, cintura e massa muscular e validar stacking/containing contexts.
- **Recursos/arquivos principais envolvidos:** `numeric-field.js`, tela/controlador de Métricas, `one-ui.css` e Playwright.
- **O que foi feito:** o PR #150 integrou quatro medidas e neutralizou o containing context do card somente com overlay aberto.
- **Alinhamento:** desvio positivo; a validação ampliou o endurecimento de stacking sem alterar o escopo funcional.

### [S8] - Checkboxes e sliders semânticos

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 31/08/2026.
- **Propósito:** alinhar controles de seleção/intervalo ao visual do app preservando semântica nativa.
- **O que se planeja fazer:** criar checkbox quadrado para seleção múltipla e slider temático com teclado, min/max e leitor de tela.
- **Recursos/arquivos principais envolvidos:** `selection-controls.js`, Configurações/sugestões/backup, CSS e Playwright.
- **O que foi feito:** o PR #166 integrou `CheckboxField`/`SliderField` e consolidou círculo exclusivo, quadrado múltiplo e toggle persistente.
- **Alinhamento:** 100%.

### [S9] - GenericDialog

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 01/09/2026.
- **Data de conclusão:** 01/09/2026.
- **Propósito:** eliminar `alert`, `confirm` e `prompt` nativos sem perder hierarquia, foco ou validação.
- **O que se planeja fazer:** criar aviso, confirmação e entrada acessíveis, com ação destrutiva distinta e PT/EN/ES.
- **Recursos/arquivos principais envolvidos:** `generic-dialog.js`, controlador/Configurações/água/refeições, CSS e Playwright.
- **O que foi feito:** o PR #172 substituiu os cinco diálogos ativos e validou claro/escuro, responsividade, foco e estados bloqueados.
- **Alinhamento:** desvio positivo; fixtures e navegação foram endurecidas durante o gate sem mudar o componente aprovado.

### [I1] - Carregamento animado

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 28/09/2026.
- **Propósito:** transformar a espera inicial em uma transição deliberada e coerente com a identidade do Trofia.
- **O que se planeja fazer:** prototipar e implementar logo pulsando/expandindo, mínimo de 800–1000 ms, claro/escuro e alternativa estática em reduced-motion.
- **Recursos/arquivos principais envolvidos:** `index.html`, fixture legado, bootstrap/loading do app, marca Trofia, CSS de animação, temporização JavaScript e Playwright visual.
- **O que foi feito:** o runtime agora apresenta a marca Trofia, aura e progresso honestamente indeterminado por no mínimo 900 ms, em PT/EN/ES, claro/escuro e com apresentação estática em movimento reduzido, preservando o erro inicial fail-closed; 8/8 unitários focados, 6/6 visuais legados e 6/6 visuais Vite passaram. O primeiro gate integral passou 1.513/1.513 unitários e todo o smoke legado, mas expôs no Vite mobile um smoke de backup que interagia durante o segundo reload sem aguardar o novo contrato de prontidão; a falha repetiu 3/3 sem espera e passou 3/3 após aguardar a remoção de `#loading`, confirmando correção somente no harness. O gate integral pós-correção ficou totalmente verde: preflight, 1.513/1.513 unitários, smoke legado com 135 aprovados e 10 skips estruturais, smoke Vite 145/145 e cutover 60/60; os dois HEADs autenticados do PR #280 também ficaram integralmente verdes nos runs `36358744468`, `36358744469`, `36363011969` e `36363011937`, e a implementação entrou na `main` pelo merge `b0e20f4`.
- **Alinhamento:** 100%; a identidade, duração mínima, localização, temas, movimento reduzido e comportamento fail-closed aprovados foram entregues sem ampliar o escopo do bootstrap.

### [I2] - Registro progressivo por campo

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** reduzir a carga cognitiva do cadastro apresentando uma decisão clara por etapa.
- **O que se planeja fazer:** reorganizar o onboarding em sete decisões progressivas com transições fluidas, revisão final e linguagem One UI 8/Glass UI, preservando somente perguntas essenciais ao cálculo nutricional.
- **Recursos/arquivos principais envolvidos:** protótipo `i2-registro-progressivo.html`, contrato `documentation/estado-atual/I2-REGISTRO-PROGRESSIVO.md`, `login-screen.js`, `required-profile-modal.js`, ChoiceField/TemporalField, i18n e Playwright.
- **O que foi feito:** o protótipo PT/EN/ES e claro/escuro foi aprovado em 26/09/2026; o runtime conduz credenciais e sete decisões progressivas — nome, nascimento, opção de cálculo, medidas, atividade, objetivo e revisão —, cria a conta somente após a confirmação final, preserva checkpoint e contratos existentes, torna progressivo o fallback de perfil obrigatório e mantém fora do escopo as perguntas adicionais não aprovadas. A branch incorporou os diagnósticos sanitizados do Principal sem alterar a função da I2; na base final, com PR #310/commit `35698f6` ancestral, os cinco recortes passaram 63/63 no legado e 63/63 no Vite. Uma primeira execução integral ficou inconclusiva por perda do executor e não foi contabilizada; a retomada e o CI real ficaram verdes, sem nova recorrência observada de `#loading`, mas sem inferir causa ou correção definitiva. O PR #293 foi mesclado na `main` em `f09ac0b`.
- **Alinhamento:** 100%; o fluxo progressivo aprovado, a revisão antes da criação, PT/EN/ES, temas, acessibilidade e recuperação de perfil foram entregues sem ampliar o contrato de backend.

### [I3] - Política e migração de tema

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 10/10/2026.
- **Propósito:** tornar o claro o padrão visual comum sem retirar do usuário o controle posterior do tema.
- **O que se planeja fazer:** adotar claro como padrão global, migrar silenciosamente uma única vez os usuários existentes para claro e, depois dessa migração, respeitar normalmente as escolhas claro, escuro ou sistema.
- **Recursos/arquivos principais envolvidos:** `documentation/estado-atual/I3-POLITICA-MIGRACAO-TEMA.md`, `theme-policy.js`, `src/leaf/theme-policy.js`, `index.html`, `app.js`, `nutrition-tracker.jsx`, `src/App.jsx`, `login-screen.js`, `settings-panel.js`, `localStorage`, `prefers-color-scheme`, Configurações e testes unitários/Playwright.
- **O que foi feito:** a política local versionada `2` aplica claro antes da primeira pintura, migra instalações antigas uma única vez sem aviso, torna inerte a antiga autoridade escura e preserva escolhas posteriores `light`, `dark` ou `system`; login e app sincronizam escolhas locais, Configurações oferece as três opções, o modo sistema observa o dispositivo e Firebase permanece inalterado. Passaram 68/68 unitários focados, 1.529/1.529 unitários completos, smoke legado com 177 aprovados e 10 skips estruturais, smoke Vite 187/187, CSP do build Vite, allowlist de 14 arquivos e cutover 60/60. Dois testes de persistência passaram a verificar o fechamento somente depois da confirmação remota já existente, e o verificador CSP foi alinhado ao novo padrão público claro; não houve aumento de timeout, retry, `force:true` nem mudança de runtime. O PR #321 foi mesclado na `main` em `76b71eb`; o AAB assinado `28 (0.11.0-beta)` foi publicado na faixa de teste interno e ficou disponível aos testadores em 10/10/2026.
- **Alinhamento:** 100%; política, migração silenciosa, controle posterior do usuário, validação legado/Vite e entrega interna foram concluídos sem persistência remota ou ampliação do escopo aprovado.

### [I4-A] - Ação principal e menu de criação

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 12/10/2026.
- **Propósito:** tornar a entrada de criação encontrável, explicar os caminhos antes da escolha e alinhar a identidade instalada à marca do carregamento.
- **O que se planeja fazer:** implementar o FAB/ação central e o menu aprovado com Tirar uma foto, Descrever a refeição, Montar manualmente e Usar refeição salva, preservando foco, Android Back, reduced motion e encaminhamento ao fluxo CAM-RED existente; no mesmo PR/gate, substituir launcher e equivalentes web pela marca “T + folha”, com variantes adaptativa, redonda, legada e monocromática, safe zones e sem texto/aura/animação no asset estático.
- **Recursos/arquivos principais envolvidos:** protótipo `i4-create-menu-prototype`, navegação/Diário, fluxo Adicionar, ícones SVG, `app-header-navigation.js`, `one-ui.css`, `mipmap-*`, adaptive/round/monochrome icon, manifest, favicon/PWA/Apple Touch Icon, verificadores Android/Vite e Playwright.
- **O que foi feito:** o protótipo e a integração da marca “T + folha” ao escopo foram aprovados em 10/10/2026; a troca de ícones foi fundida à I4-A e não terá fatia independente. A implementação faz o botão global do Diário abrir um popover desktop ou folha inferior mobile com foto, descrição, montagem manual e refeição salva; cada escolha reutiliza os contratos existentes da tela Adicionar, o fechamento cobre botão, backdrop, Escape e Android Back, a navegação Tab permanece contida e o foco retorna à ação de origem. A marca aprovada passou a ter fonte SVG determinística e variantes Web, Apple Touch, Android legada/redonda/adaptativa/monocromática, com foreground dentro da safe zone; o gerador versionado reproduz os 19 PNGs. Helpers consumidores e a matriz cutover foram adaptados para abrir o novo menu e selecionar explicitamente a entrada manual, enquanto o coordenador autenticado usa token GitHub quando disponível e continua fail-closed. Na base final integrada `74a988a4`, passaram 125/125 testes focados, preflight com 0 avisos, 1.556/1.556 unitários, smoke legado com 181 aprovados e 10 skips estruturais, smoke Vite 191/191, CSP do build Vite e cutover 60/60; o build transformou 848 módulos, a allowlist confirmou 14 arquivos e `:app:processDebugResources` compilou os recursos Android. O PR #332 foi mesclado em `b00f7e5aa5be1b74cfe7d3209a0129a3166e928f`; nenhum estado da Play foi alterado.
- **Alinhamento:** 100% — ação principal, menu aprovado, acessibilidade, integrações existentes e identidade instalada foram entregues no escopo aprovado.

### [I4-B] - Orquestração do sheet Adicionar

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 12/10/2026.
- **Data de conclusão:** 01/11/2026.
- **Propósito:** organizar destino, horário, repetição e entradas secundárias sem sobrecarregar o menu principal.
- **O que se planeja fazer:** validar e implementar chips de refeição/horário, repetição recente com Undo, entrada manual e retorno ao contexto de origem. Barcode permanece pendente por conflitar com o protótipo I4-A aprovado.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, `add-screen.js`, componentes de sheet/ChoiceField/TemporalField, i18n e Playwright.
- **O que foi feito:** proposta distribuída documentalmente em 10/10/2026. A implementação começou em 12/10/2026 numa worktree própria, priorizada explicitamente após o fechamento da I4-A e em paralelo às I8-A/I10-A. Cabeçalho com destino/horário, repetição recente com Undo persistido, entrada manual, retorno ao contexto, PT/EN/ES e geometria mobile/desktop foram implementados; Barcode continua fora. A fixture autenticada recebeu o campo obrigatório `time`, isolou escritor/verificador/UI e, no SHA final `833aea4`, passou a usar fonte D−11 e destino D−12. O cenário final exige uma cópia no destino após repetir, zero após Undo e a fonte preservada, sem alterar runtime, Auth, Firestore, rules, timeout ou retry. O PR #337 foi mesclado em `3657dde` após o preflight `41311971579` (30 s) e CI autenticado `41311971507` (51 min 21 s; preflight 0, 1.571/1.571 unitários, Worker, Functions, legado 187 + 10 skips estruturais, Vite 197/197 e `SMOKE_OUTCOME` success). O CI da main também passou: preflight `41323656496` em 28 s e pesado `41323656471` em 52 min 48 s. Nenhum deploy, IAM, Firebase, AAB ou Play foi alterado.
- **Alinhamento:** 100% — destino, horário, repetição/Undo, entrada manual e retorno ao contexto foram entregues no escopo aprovado; Barcode continua explicitamente fora.

### [I4-C] - Pesquisa e bandeja de refeição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Propósito:** permitir composição cumulativa clara sem recriar o resultado nutricional.
- **O que se planeja fazer:** implementar busca/filtros, seleção de itens e bandeja com totais, abrindo a revisão no `MealResultSheet` já entregue por CAM-RED-8.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-diary-timeline-calendar-add-sheet`, `add-screen.js`, busca/salvos, `MealResultSheet`, i18n e testes.
- **O que foi feito:** proposta distribuída documentalmente; nenhuma implementação iniciada.

### [I5] - Configurações em tela cheia

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** dar às preferências uma hierarquia própria e aproveitar melhor telas móveis e largas.
- **O que se planeja fazer:** aguardar o novo desenho de Configurações e, quando ele for recebido, auditá-lo como reabertura `I5-R`, subdividindo a implementação conforme seus contratos e coordenando estrutura/breakpoints com D7.
- **Recursos/arquivos principais envolvidos:** tela de Configurações, SelectionControls, GenericDialog, shell desktop, `one-ui.css` e Playwright.
- **O que foi feito:** somente planejamento desta revisão. Em 11/10/2026, o responsável confirmou que o menu de Configurações ainda será redesenhado; ele saiu do caminho crítico das quatro abas e não será reaberto até existir novo pacote visual. Qualquer entrega histórica anterior permanece preservada e não será reclassificada pela futura I5-R.

### [I6-A] - Cabeçalho, resumo e navegação do Diário

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** estabelecer a hierarquia principal do Diário sem misturar eventos, histórico ou edição.
- **O que se planeja fazer:** implementar título/data, Hoje contextual, avatar por iniciais abrindo Configurações, treino/descanso, resumo nutricional e encaixe da navegação/I4-A; desktop terá composição própria que preserva D2.
- **Recursos/arquivos principais envolvidos:** `app-header-navigation.js`, perfil/Configurações, `diary-screen.js`, `one-ui.css`, i18n e Playwright.
- **O que foi feito:** avatar por iniciais e direção visual foram aprovados; em 11/10/2026, os estados claro/escuro do Diário Timeline v2/V3 e seus contratos escritos foram auditados e esta fatia passou à primeira prioridade funcional após I4-A. Em 16/12/2026, a implementação foi retomada a partir dos dois pacotes visuais aprovados: a ação lateral sobreposta foi removida do Diário real, o único acionamento de registro passou ao centro da dock inferior, o retorno de foco foi preservado, o cabeçalho passou a exibir Diário e avatar por iniciais. O resumo móvel agora agrupa o contexto do dia e os três indicadores determinados pela referência (proteína, calorias e água) em um cartão contínuo de tiles tonais, sem alterar cálculos nem metas. Na mesma retomada, a folha de registro foi alinhada ao `LogSheet`: foto em destaque e caminhos reais de descrição, busca e refeições salvas em cartões compactos, sem alegar código de barras inexistente. Os contratos unitários proporcionais e o build Vite estão verdes.

### [I6-B] - Timeline diária e água

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Propósito:** representar o dia como sequência temporal legível de refeições e hidratação.
- **O que se planeja fazer:** implementar água rápida/favorita/personalizada com Undo, timeline, Agora, estado vazio e slot da próxima refeição, cobrindo listas longas e estados vazio/parcial/preenchido.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, controller, água/entradas diárias, médias existentes, i18n, `one-ui.css` e testes.
- **O que foi feito:** os estados de hoje, dia passado, água, timeline, doses e notas foram conferidos nos PNGs/READMEs em 11/10/2026. Em 16/12/2026, a hierarquia visual começou a ser aplicada sem alterar persistência: o cartão de água passou a expor a meta restante e as medidas rápidas/favorita existentes, e os cartões de refeição receberam marcador de sequência e ícone tonal por categoria. Undo, slot planejado, Agora e a composição integral de eventos permanecem pendentes.

### [I6-C] - Histórico semanal, mensal e salto de período

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Propósito:** navegar no histórico sem depender de busca linear por datas.
- **O que se planeja fazer:** implementar faixa semanal, calendário mensal e seleção mês/ano com datas civis, limites de hoje/primeiro registro e loaders agregados/cacheados.
- **Recursos/arquivos principais envolvidos:** `history-loaders.js`, `calendar-model.js`, date-utils, sheet, i18n e testes de navegação/agregação.
- **O que foi feito:** calendário mensal, salto de mês/ano, limites e navegação direta foram conferidos no pacote e mantidos separados do shell/timeline em 11/10/2026. Em 16/12/2026, foi implementada a faixa de sete dias com seleção, hoje, dias futuros desabilitados, pontos de estado derivados dos dados de calendário já carregados e navegação semanal pelos callbacks existentes. O calendário mensal existente também passou a abrir como sheet semântico e fecha ao selecionar uma data; o salto de mês/ano ainda não foi redesenhado.

### [I6-D] - Leitura nutricional e atalhos de IA

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Propósito:** aprofundar a leitura do dia sem criar novo fluxo de IA ou fingir cobertura nutricional.
- **O que se planeja fazer:** conectar atalhos aos fluxos existentes e criar sheet de macro/micronutrientes que mostre apenas dados disponíveis, metas reais e ressalva de cobertura.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `daily-nutrition-model.js`, IA existente, sheet, i18n e testes.
- **O que foi feito:** os tiles existentes de proteína, calorias e água agora são gatilhos acessíveis para a folha de nutrientes. A folha reutiliza os totais e metas reais, apresenta proteína/calorias antes dos macros já existentes, fecha pelo botão ou Escape e não inventa microdados. Atalhos de IA e a ressalva de cobertura de micronutrientes ainda estão pendentes.

### [I6-E] - Doses de suplementos e notas temporizadas

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** registrar eventos complementares no momento correto sem esconder mudança de dados como ajuste visual.
- **O que se planeja fazer:** após auditoria de persistência, adicionar ações rápidas, doses múltiplas e notas temporizadas com identidade, ordenação, Undo, offline e restauração; schema/rules/migração, se necessários, serão pré-requisito da frente Principal.
- **Recursos/arquivos principais envolvidos:** suplementos, `daily-entry-model.js`, notas, Firestore/rules se aplicável, timeline, i18n e testes.
- **O que foi feito:** proposta separada formalmente; a regra externa de migrar nota para última edição/21:00 não foi aprovada.

### [I6-F] - Detalhe expansível de refeição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 16/12/2026.
- **Data de conclusão:** não iniciado.
- **Propósito:** editar e compreender uma refeição no contexto da timeline sem duplicar contratos existentes.
- **O que se planeja fazer:** permitir uma expansão por vez com ingredientes, porções, macros, estimativa/avaliação e ações de horário, categoria, salvar e excluir, reutilizando recálculo proporcional, sincronização, Undo e `GenericDialog`.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, `meal-estimate-editor.js`, `MealResultSheet`, `DIARY-MENU-A`, `PHOTO-03`, sync state, i18n e testes.
- **O que foi feito:** o detalhe somente leitura existente foi preservado e passou a usar a linguagem de folha móvel da referência — alça visual, cabeçalho separado, metadados e nutrientes em tiles — sem alterar foco, Escape, fechamento, dados ou ações. A expansão completa de uma refeição e suas ações continuam pendentes.

### [I7] - Gamificação de metas

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar progresso e consistência mais legíveis sem impor o contador a quem não o deseja.
- **O que se planeja fazer:** adicionar contadores de meta ativos por padrão e preferência para desativá-los, sem coletar dados sensíveis novos; centralizar a classificação diária `meta atingida`/`parcial`/`sem registros`, pontos de status semanais/mensais, totais de consistência e mensagens derivadas de metas consumidas pela I6.
- **Recursos/arquivos principais envolvidos:** `documentation/estado-atual/UI-VISUALS-FATIAMENTO.md`, Diário/home, calendário/histórico I6, `daily-nutrition-model.js`, cálculo de metas existentes, médias de 30 dias, Configurações, storage/Firestore já autorizado, i18n e testes.
- **O que foi feito:** em 10/10/2026, os indicadores e agregações presentes nos dois pacotes `UI_visuals` foram atribuídos à I7 para impedir que regras de domínio fossem implementadas como simples detalhe visual da I6. Os pacotes não definem por completo o contador opcional originalmente planejado; protótipo e aprovação da I7 continuam pendentes.

### [I8-A] - Shell, abas e categorias de Alimentos/Despensa

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 11/10/2026.
- **Data de conclusão:** 03/11/2026.
- **Propósito:** redesenhar a segunda aba principal como biblioteca navegável e coerente com a nova navegação compartilhada.
- **O que se planeja fazer:** implementar cabeçalho e contagens reais, busca visível, segmentos Alimentos/Refeições/Suplementos/Categorias, filtros locais, grade/lista de categorias, estados vazios e composição responsiva, preservando os fluxos existentes de criação, scanner, edição e persistência.
- **Recursos/arquivos principais envolvidos:** pacote `UI_visuals/trofia-foods-tabs-categories`, `pantry-screen.js`, `nutrition-tracker-controller.js`, modelos atuais de alimentos/refeições/suplementos, `one-ui.css`, i18n e testes legado/Vite.
- **O que foi feito:** o pacote aprovado, com FLOW, referência interativa e 26 PNGs claro/escuro, foi auditado; o shell com contagens reais, busca, quatro segmentos, filtros locais e categorias derivadas dos dados reais foi implementado sem alterar schema ou persistência. Os três consumidores Playwright afetados foram reconciliados semanticamente com a nova navegação. Em 13/10/2026, passaram preflight com 0 avisos, 1.566/1.566 unitários, recortes corrigidos com 11/11 no legado e 11/11 no Vite, smoke legado com 185 aprovados e 10 skips estruturais, smoke Vite com 195/195, CSP, cutover com 60/60 e build Vite de 848 módulos com allowlist de 14 arquivos. O PR #340 repetiu preflight, unitários, Worker, Functions e Playwright no CI funcional real; os checks funcional e documental do SHA técnico final `83d7b2f` ficaram verdes. O run extra `38339743752`, disparado apenas pelo commit documental, atingiu o limite global de uma hora depois de 186 casos Vite aprovados e foi interrompido durante o bootstrap do caso seguinte, sem falha funcional da I8-A e sem entrar nas métricas. A `main` foi incorporada até `364eb4d` e, na retomada controlada de 30/10/2026, novamente até `04a77bc` no merge `a9aa0c5`; esse último trouxe o ajuste C14-H de manifesto/validador staging e documentação correlata, sem conflito. `git diff --check` passou no merge. Após duas interrupções externas — timeout no cutover e respostas Firestore `429` —, a nova execução serial autenticada de 31/10/2026 passou integralmente no mesmo HEAD: preflight com 0 avisos, 1.572/1.572 unitários, smoke legado com 185 aprovações e 10 skips estruturais, smoke Vite 195/195, CSP verde, cutover 60/60 e build Vite de 848 módulos com allowlist de 14 arquivos. A repetição de CI posterior expôs somente um 503 deliberadamente devolvido pelo mock da API opcional Open Food Facts como erro de console; o filtro agora ignora exclusivamente essa origem/status, com caso negativo para hosts distintos. O recorte Vite de 5 cenários, preflight, 1.572/1.572 unitários e build de 848 módulos/allowlist 14 passaram no novo SHA. O código foi mesclado na `main` pelo commit `4e72767` em 01/11/2026; esta fatia fica aberta somente para a CI pós-merge da `main`, consolidação das métricas reais e merge deste registro documental exclusivamente documental.

- **Correção pós-merge concluída:** a CI da `main` `41338160654` expôs a corrida do backup antes de a fachada Vite e a sessão autenticada estarem prontas; o teste passou a esperar a sessão exposta antes da escrita. A correção `#353` separou legado e Vite em jobs autenticados sequenciais, ampliou apenas a guarda do job para 90 minutos e alinhou seu contrato unitário, sem alterar Auth, Firestore, regras, runtime, deadlines, retry ou `force:true`. Os checks finais do PR e da `main` `41637759086` ficaram verdes: preflight sem avisos, 1.578/1.578 unitários, Worker, Functions, smoke legado 191 aprovados + 10 skips estruturais, Vite/CSP 201/201 e build Vite de 848 módulos/allowlist 14. O fechamento documental fica no PR exclusivamente documental #349.
- **Fechamento documental:** #349 aprovado no preflight 41667047892 e mesclado em 2155dc2 em 03/11/2026 às 18:00:03 UTC.

### [I8-B] - Cartões, porções e ações da biblioteca

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** permitir compreender e agir sobre cada item sem duplicar editores ou contratos nutricionais.
- **O que se planeja fazer:** implementar expansão única, stepper e recálculo de macros, favorito, editar, excluir/Undo, adicionar alimento/refeição e registrar dose, reutilizando os domínios atuais.
- **Recursos/arquivos principais envolvidos:** `pantry-screen.js`, `saved-meal-card.js`, suplementos, `food-entry.js`, componentes NumericField/GenericDialog, sync state, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria de 11/10/2026; nenhuma implementação iniciada.

### [I8-C] - Busca unificada e base aberta

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** encontrar itens locais e externos rapidamente sem confundir busca da biblioteca com montagem de refeição.
- **O que se planeja fazer:** combinar resultados locais imediatos com base aberta assíncrona/debounced, permitir salvar item externo e cobrir ausência/erro; Barcode e o redesenho de `+ Novo` permanecem fora até decisão específica.
- **Recursos/arquivos principais envolvidos:** `pantry-screen.js`, busca/base aberta existente, persistência da biblioteca, `UI_visuals/trofia-foods-tabs-categories`, i18n e testes.
- **O que foi feito:** escopo separado da I4-C em 11/10/2026; nenhuma implementação iniciada.

### [I9-A] - Contrato semanal, banco calórico e resumo

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** redesenhar a terceira aba principal com uma leitura semanal objetiva e matematicamente explícita.
- **O que se planeja fazer:** implementar janela móvel de sete dias, exclusão de hoje das médias/banco até o fim do dia, banco calórico, dias registrados e tiles de média/meta usando metas históricas por tipo de dia.
- **Recursos/arquivos principais envolvidos:** `UI_visuals/trofia-week-overview`, `week-screen.js`, `week-aggregator.js`, `history-loaders.js`, `historical-goals-model.js`, água diária, i18n e testes.
- **O que foi feito:** FLOW, 32 PNGs claro/escuro e referências interativas foram auditados em 11/10/2026; nenhum código foi iniciado.

### [I9-B] - Gráficos configuráveis e detalhe do dia

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar os dados semanais exploráveis sem criar navegação paralela ao Diário.
- **O que se planeja fazer:** implementar seis gráficos em ordem fixa, seleção persistida, metas por dia, estado sem gráficos, hit areas acessíveis e sheet que abre/loga o dia selecionado diretamente no Diário.
- **Recursos/arquivos principais envolvidos:** `week-screen.js`, Recharts, preferências do usuário, navegação `onOpenDay`, sheets, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria de 11/10/2026; nenhuma implementação iniciada.

### [I9-C] - Treino/descanso e médias de refeições

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** comparar os dois tipos de dia e mostrar padrões de refeição sem misturar IA à agregação determinística.
- **O que se planeja fazer:** implementar médias treino/descanso e médias de refeições dos últimos 30 dias, preservando loaders/agregadores e movendo a exportação semanal para Configurações.
- **Recursos/arquivos principais envolvidos:** `week-aggregator.js`, `historical-goals-model.js`, `history-loaders.js`, `settings-panel.js`, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria de 11/10/2026; nenhuma implementação iniciada.

### [I9-D] - Análise semanal consolidada

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** reunir feedback semanal e padrões de 30 dias numa leitura única sem criar endpoint novo.
- **O que se planeja fazer:** executar os dois geradores existentes em paralelo, aceitar sucesso parcial, oferecer retry/refresh e salvar o resultado combinado nas notas pelo contrato vigente.
- **Recursos/arquivos principais envolvidos:** `week-screen.js`, handlers existentes de feedback/padrões, `ai-client.js`, notas, i18n e testes de erro/sucesso parcial.
- **O que foi feito:** escopo separado durante a auditoria de 11/10/2026; nenhuma implementação iniciada.

### [I10-A] - Shell, jornada e estado atual de Métricas

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 11/10/2026.
- **Data de conclusão:** 04/11/2026.
- **Propósito:** estabelecer o núcleo visual da quarta aba principal preservando os contratos corporais já entregues.
- **O que se planeja fazer:** implementar cabeçalho, segmentos Progresso/Metas, card Jornada, progresso do plano, previsão, CTA de pesagem, tiles Peso/IMC/TMB e estados de carregamento/primeiro uso, preservando hooks tutoriais e D4.
- **Recursos/arquivos principais envolvidos:** `UI_visuals/trofia-metrics-journey`, `metrics-screen.js`, `body-metrics-model.js`, `goal-calculator.js`, `historical-goals-model.js`, `tutorial-overlay.js`, navegação compartilhada, `one-ui.css`, i18n e testes.
- **O que foi feito:** o pacote aprovado de Métricas, com 46 PNGs claro/escuro, FLOW e referência interativa, foi auditado em 11/10/2026 e dividido em I10-A–D. Em worktree isolada foram implementados cabeçalho, segmentos semânticos, jornada, progresso/previsão, CTA e tiles atuais, sem tocar na navegação ou no menu de criação da I4-A. O CTA mantém o formulário existente acessível como transição até a I10-C. Na base dos recortes `7f218c7`, passaram preflight com 0 avisos, 16/16 contratos focados, 1.565/1.565 unitários, build Vite de 848 módulos com allowlist de 14 arquivos, recortes da jornada legado 5/5 e Vite 5/5 e recortes dos helpers atualizados legado 18/18 e Vite 18/18. O gate integral preservou 184 aprovações e 10 skips estruturais no legado, mas parou antes do Vite por `auth-refresh-timeout` isolado no GenericDialog mobile; evidências foram preservadas, sem retry automático. Após incorporar a `main` até `63b7bbd`, o tutorial também foi alinhado aos nomes entregues Progresso/Progress/Progreso e protegido por contrato UMD/ESM. Na base integrada final passaram sintaxe, `git diff --check`, preflight com 0 avisos, 16/16 focados de Métricas, 11/11 do tutorial, 1.567/1.567 unitários, build Vite de 848 módulos com allowlist de 14 arquivos e o gate integral autenticado: smoke legado com 185 aprovações e 10 skips estruturais, smoke Vite 195/195, CSP verde e cutover 60/60. Em 30/10/2026, a reconciliação `453d9a2` incorporou `origin/main` em `04a77bc` sem conflitos; os dois diffs de merge passaram em `git diff --check`. Em 01/11/2026, a reconciliação `3c1784c` incorporou `origin/main` em `f025e47`, trazendo validações C08 e documentação correlata sem conflito; `git diff --check` passou. O gate autenticado permanece pendente. A fatia permanece em andamento até CI real, aprovação e merge.
- **Atualização de validação (01/11/2026):** o gate autenticado confirmou 193 cenários Vite aprovados e dois falsos negativos idênticos de precisão subpixel na altura de abas (`43.999969px` contra 44px). A asserção agora arredonda somente a medição de CSS para pixel inteiro; o contrato visual de 44px permanece obrigatório. Recorte proporcional e gate completo aguardam execução.
- **Atualização pós-merge (04/11/2026):** a CI do SHA técnico final confirmou preflight sem avisos, 1.592 unitários, Worker 48/48, Functions 77/77, smoke legado 195 aprovados + 10 skips estruturais e Vite 205/205 com CSP verde. O PR técnico #348 foi mesclado em `b23b4c4` após 22 dias 4 h 31 min 26 s; seus runs finais consumiram 2 h 10 min 52 s de CI (30 s leve + 2 h 10 min 22 s pesada), e a `main` confirmou o merge em 31 s leve + 1 h 59 min 3 s pesada. O #356 passou no preflight 41869767451 e foi mesclado em d087019 em 04/11/2026 às 16:42:13 UTC.

### [I10-B] - Gráficos, composição corporal e previsão

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar evolução e composição legíveis sem substituir os modelos já validados.
- **O que se planeja fazer:** implementar seleção/intervalo persistidos de gráficos, estados sem dados, composição corporal, meta de gordura, progresso/previsão e relatórios avançados pelos contratos atuais.
- **Recursos/arquivos principais envolvidos:** `body-metrics-charts.js`, `body-metrics-model.js`, `weeklyProgress`, `weightTrend`, preferências do usuário, Recharts, D4, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria do pacote em 11/10/2026; nenhuma implementação iniciada.

### [I10-C] - Pesagens e histórico determinístico

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** registrar, editar e restaurar medições sem depender do formulário permanente atual.
- **O que se planeja fazer:** implementar sheet de pesagem com Peso/Gordura/Cintura/Músculo, validação, data/substituição, histórico compacto, edição, exclusão, paginação, Undo e confirmação de persistência/restauração.
- **Recursos/arquivos principais envolvidos:** `metrics-screen.js`, `saveWeight`, `saveWeightEdit`, `setWeightHistory`, NumericField, date picker, toasts, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria do pacote em 11/10/2026; nenhuma implementação iniciada.

### [I10-D] - Metas, perfil e objetivos nutricionais

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** transformar os formulários sempre visíveis em edição contextual clara, sem alterar a matemática vigente.
- **O que se planeja fazer:** implementar alvos diários treino/descanso, lista de perfil, ChoiceField/NumericField para atividade/objetivo/altura/composição/plano e objetivos nutricionais Auto/Personalizado com recálculo pelos callbacks existentes.
- **Recursos/arquivos principais envolvidos:** `metrics-screen.js`, `saveNutritionPrefs`, `saveProfileHeight`, `updateBodyFatGoalTarget`, `saveBodyFatGoal`, `saveGoals`, `goal-calculator.js`, i18n e testes.
- **O que foi feito:** escopo separado durante a auditoria do pacote em 11/10/2026; nenhuma implementação iniciada.

### [D1] - Shell desktop, cabeçalho e navegação

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** remover a sobreposição global das abas sobre peso/IMC e aproveitar a largura do shell desktop.
- **O que se planeja fazer:** adotar navegação de largura total abaixo do cabeçalho em 1280/1440/1920 px sem alterar mobile.
- **Recursos/arquivos principais envolvidos:** `one-ui.css`, shell/cabeçalho, navegação e `tests/smoke/desktop-shell.visual.spec.js`.
- **O que foi feito:** o PR #187 removeu a margem negativa, centralizou a navegação no shell de 1080 px e passou no CI `34464670583`.
- **Alinhamento:** 100%.

### [D2] - Responsividade do Diário

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 27/09/2026.
- **Propósito:** eliminar a sobreposição dos cards de macros/água e a coluna móvel estreita em telas largas.
- **O que se planeja fazer:** implementar o protótipo aprovado em 1280/1440/1920 px, com quatro resumos nutricionais, área principal e trilho contextual responsivos nos estados vazio/preenchido e claro/escuro, documentando ícones e linguagem visual para futura adaptação mobile sem alterar o mobile nesta fatia.
- **Recursos/arquivos principais envolvidos:** `diary-screen.js`, controlador do Diário, cards de macros/água, `one-ui.css`, `CHANGELOG_DESIGN.md`, Node Test e Playwright visual legado/Vite.
- **O que foi feito:** o PR #270 implementou o protótipo exclusivamente no desktop, com quatro resumos nutricionais, coluna principal de refeições, trilho contextual e cobertura visual legado/Vite em 1280/1440/1920 px, claro/escuro e vazio/preenchido, sendo mesclado em `9d3eb03` após gates verdes.
- **Alinhamento:** 100%.

### [TEST-D2-FILLED-FIXTURE] - Fixture determinística do Diário preenchido

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 28/09/2026.
- **Data de conclusão:** 28/09/2026.
- **Propósito:** impedir que a matriz visual D2 dependa de refeições previamente existentes na conta descartável para validar o estado preenchido.
- **O que se planeja fazer:** diagnosticar separadamente leitura, disponibilidade de dados e navegação nas 32 datas consultadas; se confirmada a dependência externa, preparar e verificar uma refeição controlada para o estado preenchido e restaurar o estado anterior no `finally`, preservando as asserções visuais vazio/preenchido sem alterar runtime, Auth ou Firestore.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/desktop-diary.visual.spec.js`, armazenamento diário compatível legado/Vite, conta descartável, Playwright desktop, artefato do run `36341945423` tentativa 2, gate local integral e CI autenticado real.
- **O que foi feito:** o artefato remoto foi preservado e a prova sanitizada confirmou 32/32 leituras e 32/32 navegações corretas, descartando falha de persistência. A matriz antiga procurava qualquer refeição em até 31 dias e, no gate integral, alcançou 26/09/2026 com um marcador residual de “Refeição retroativa”; a configuração usa um único worker e execução não paralela, portanto não houve concorrência. O teste D2 agora reserva hoje−14 para o estado preenchido e hoje−15 para o vazio — 14/09/2026 e 13/09/2026 na prova de 28/09/2026 —, seleciona cada data diretamente pelo calendário, confirma no servidor em contexto novo, exige o marcador exato `D2 controlled visual meal` e restaura/reconfirma os snapshots no `finally`. O recorte conjunto legado mobile passou 3/3; o gate local completo passou com preflight, 1.513/1.513 unitários, legado 135 aprovados + 10 skips estruturais, Vite 145/145 e cutover 60/60; e o CI real passou integralmente nos runs `36465413429` e `36465413410`, sem alteração de runtime, Auth, Firestore ou layout D2. O PR #282 foi mesclado na `main` em `fdfab8a`.
- **Alinhamento:** 100%.

### [D3] - Responsividade de Alimentos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** usar melhor o espaço desktop em listas, busca, ações e estados da despensa.
- **O que se planeja fazer:** implementar o protótipo aprovado em 1280/1440/1920 px com biblioteca de alimentos, busca e ações no painel principal, trilhos contextuais e terceira coluna de suplementos em 1920 px, sem alterar mobile nesta fatia.
- **Recursos/arquivos principais envolvidos:** protótipo `d3-alimentos-desktop.html`, `pantry-screen.js`, `src/components/pantry-screen.js`, `one-ui.css`, shell D1, ícones SVG e Playwright visual.
- **O que foi feito:** o protótipo claro/escuro, vazio/preenchido e nas três larguras foi aprovado em 26/09/2026; hierarquia, tokens, iconografia e prioridades responsivas foram preservados como referência para eventual adaptação mobile, sem mudança de runtime.

### [D4] - Responsividade de Métricas

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** adaptar cartões, formulários e progresso/previsão sem reintroduzir conflitos de overlay.
- **O que se planeja fazer:** escopo detalhado pendente de confirmação após protótipo claro/escuro vazio/preenchido.
- **Recursos/arquivos principais envolvidos:** tela/controlador de Métricas, gráficos, NumericField/ChoiceField, `one-ui.css` e Playwright.

### [D5] - Validação responsiva de Semana

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** evitar mudança desnecessária se a tela semanal já aproveitar corretamente o desktop.
- **O que se planeja fazer:** escopo pendente de confirmação; comparar 1280/1440/1920 px e implementar apenas ganho demonstrável.
- **Recursos/arquivos principais envolvidos:** tela Semana, gráficos/resumo, `one-ui.css` e Playwright visual comparativo.

### [D6] - Responsividade de overlays

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar modais, sheets e editores proporcionais a telas largas sem quebrar composição nativa.
- **O que se planeja fazer:** escopo pendente de confirmação e coordenado com o estado final da câmera antes do protótipo.
- **Recursos/arquivos principais envolvidos:** modais/bottom sheets, GenericDialog, campos customizados, câmera e `one-ui.css`.

### [D7] - Responsividade de Configurações

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** resolver o uso de largura da tela de preferências sem duplicar a decisão estrutural de I5.
- **O que se planeja fazer:** escopo pendente de confirmação; prototipar em conjunto com Configurações em tela cheia I5.
- **Recursos/arquivos principais envolvidos:** tela de Configurações, SelectionControls, GenericDialog, `one-ui.css` e Playwright.

### [CAM-C1] - Protótipo visual da câmera embutida

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não determinada.
- **Propósito:** validar a direção visual antes de assumir o risco da integração nativa.
- **O que se planeja fazer:** prototipar estados, expansão/contração, temas, mobile/desktop e movimento reduzido.
- **Recursos/arquivos principais envolvidos:** protótipo HTML/CSS/JS externo, sem alteração do runtime.
- **O que foi feito:** protótipo interativo revisado e aprovado antes da C2.
- **Alinhamento:** 100%.

### [CAM-C2] - Prova técnica Android da câmera embutida

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** comprovar preview nativo retangular sem substituir o fluxo de produção.
- **O que se planeja fazer:** integrar o plugin atrás de um serviço Android isolado e validar geometria, captura e compilação.
- **Recursos/arquivos principais envolvidos:** Camera Preview, Capacitor, Gradle, `src/composite/embedded-camera-preview.js`.
- **O que foi feito:** prova técnica e validação física em pacote paralelo concluídas no PR #185.
- **Alinhamento:** 100%.

### [CAM-C3] - Integração visual e funcional da câmera embutida

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 12/09/2026.
- **Data de conclusão:** 12/09/2026.
- **Propósito:** substituir a câmera Android em tela cheia pelo preview aprovado dentro do fluxo C24.
- **O que se planeja fazer:** integrar `toBack:true`, controles HTML, moldura, estados e pré-processamento existente.
- **Recursos/arquivos principais envolvidos:** Camera Preview, React, `image-meal-flow.js`, `image-meal-screen.js`, `one-ui.css`.
- **O que foi feito:** composição nativa/HTML, captura e transições entregues no PR #190.
- **Alinhamento:** 100%.

### [CAM-C4a] - Robustez nativa e ciclo de vida

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 12/09/2026.
- **Data de conclusão:** 12/09/2026.
- **Propósito:** impedir sessões órfãs e estados presos em eventos e falhas reais do Android.
- **O que se planeja fazer:** cobrir permissão, timeout, cancelamento tardio, background, Voltar, orientação e limpeza.
- **Recursos/arquivos principais envolvidos:** Capacitor App/Camera, Camera Preview, fluxo C24 e testes Android.
- **O que foi feito:** lifecycle e falhas endurecidos, com prova física e CI, no PR #192.
- **Alinhamento:** 100%.

### [CAM-C4b] - Acessibilidade e acabamento resiliente

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 12/09/2026.
- **Data de conclusão:** 12/09/2026.
- **Propósito:** reconstruir na composição híbrida as garantias acessíveis esperadas de um controle nativo.
- **O que se planeja fazer:** garantir TalkBack, foco/anúncios, fonte 200%, contraste, alvos, PT/EN/ES e descarte temporário.
- **Recursos/arquivos principais envolvidos:** semântica HTML/ARIA, Android settings, `image-meal-screen.js`, `one-ui.css`.
- **O que foi feito:** acessibilidade validada no Galaxy e no CI `34710539851`, entregue no PR #194.
- **Alinhamento:** 100%.

### [CAM-INC-1] - Hotfix da câmera na build publicada

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 13/09/2026.
- **Data de conclusão:** 13/09/2026.
- **Propósito:** restaurar preview e ações que ficaram invisíveis/inacessíveis na build da Play.
- **O que se planeja fazer:** corrigir transparência escura e ordenar scroll, medição e bloqueio sem redesenhar a câmera.
- **Recursos/arquivos principais envolvidos:** `one-ui.css`, `image-meal-screen.js`, preview composto e testes unitários/Playwright/Android.
- **O que foi feito:** o PR #196/merge `13bd540` corrigiu transparência e geometria, passou no CI autenticado `34757379713` sem skips e comprovou preview, captura e cancelamento no Galaxy em release de prova claro/escuro.
- **Alinhamento:** 100%.

### [CAM-INC-2] - Validação do hotfix pela Play Store

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 14/09/2026.
- **Data de conclusão:** 21/09/2026.
- **Propósito:** impedir que diferenças entre build local e distribuição escondam novamente uma falha crítica.
- **O que se planeja fazer:** publicar AAB assinado no canal interno, instalar pela Play e validar fisicamente no Galaxy.
- **Recursos/arquivos principais envolvidos:** Gradle signing, AAB, Google Play Console e Galaxy físico.
- **O que foi feito:** depois de o v23 revelar o bloqueio D19, o PR #227 corrigiu o teardown e o AAB v24 instalado pela faixa interna confirmou preview, captura, controles e fechamento global em claro/escuro, com App Check/Play Integrity e instalador `com.android.vending` reais.
- **Alinhamento:** 100% — a validação exigida foi concluída no artefato efetivamente distribuído; os ciclos adicionais preservaram o critério original e tiveram impacto positivo.

### [CAM-RED-1] - Protótipo do redesenho centralizado

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** decidir visualmente o novo comportamento sem misturá-lo ao hotfix urgente.
- **O que se planeja fazer:** prototipar preview central, backdrop, X, flash, transições, temas, idiomas e acessibilidade.
- **Recursos/arquivos principais envolvidos:** protótipo externo Claude Design em HTML/CSS/JS, exports claro/escuro e referências One UI 8/Glass UI; nenhum arquivo de runtime foi alterado.
- **O que foi feito:** a Proposta A, “Continuidade total”, foi revisada e aprovada para câmera centralizada, análise sobre a foto capturada, sheet de resultado e reaproveitamento visual na busca manual antes de qualquer implementação real.
- **Alinhamento:** 100%.

> **Regra transversal dos gates CAM-RED:** monitorar especificamente `profile-incomplete-existing-account`; se reaparecer em qualquer execução local ou CI autenticada, parar a sequência e apresentar o padrão antes de prosseguir, sem reclassificá-lo automaticamente como falha isolada.

### [CAM-RED-2] - Prova técnica do redesenho no Android

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 15/09/2026.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** comprovar a continuidade entre preview nativo, fotografia congelada e análise antes da integração visual definitiva.
- **O que se planeja fazer:** introduzir e provar no fluxo real um estado de congelamento que exiba a foto antes de `stop()`, encerre a câmera logo após a primeira pintura confirmada, preserve cancelamento/background/timeouts e levante os modos reais de flash no Galaxy.
- **Recursos/arquivos principais envolvidos:** `image-meal-flow.js`, `src/composite/embedded-camera-preview.js`, `image-meal-screen.js`, `scripts/patch-camera-preview-android.js`, Camera Preview 8.0.1 com `toBack:true`, testes unitários e Galaxy físico em build release da Play.
- **O que foi feito:** o PR #203 foi mesclado após comprovar a fotografia congelada antes de `stop()`, os modos `off/auto/on/torch` e a eliminação dos dois crashes em três repetições físicas diretas por cenário no Galaxy com a versão 16 instalada pela Play, preservando captura sem quadro preto, permissão negada, cancelamento e orientação.
- **Alinhamento:** 100%.

### [CAM-RED-3] - Palco centralizado da câmera

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 15/09/2026.
- **Data de conclusão:** 16/09/2026.
- **Propósito:** implementar a composição centralizada da Proposta A sem voltar ao card embutido antigo.
- **O que se planeja fazer:** extrair o palco de captura, aplicar backdrop escurecido/desfoque somente ao app, bloquear scroll, separar o X da câmera do X do reconhecimento e animar expansão/contração com movimento reduzido; código de barras permanece fora do escopo.
- **Recursos/arquivos principais envolvidos:** novo componente de captura UMD/ESM, `image-meal-screen.js`, `image-meal-flow.js`, `nutrition-tracker-controller.js`, `one-ui.css`, `i18n.js` e testes visuais legado/Vite.
- **O que foi feito:** o PR #207, mesclado no commit `449ab9a`, entregou o palco centralizado e corrigiu a pintura do recorte; a versão 19 da Play concluiu 6/6 capturas, inclusive reabertura e temas escuro/claro, sem reproduzir o bloqueio intermitente da versão 18, que permanece sem causa confirmada e deve ser monitorado.
- **Alinhamento:** ~95% — desvio neutro pela investigação adicional do bloqueio intermitente pós-captura, sem redução do escopo visual aprovado.

### [CAM-RED-4] - Flash visual e funcional

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 21/09/2026.
- **Propósito:** entregar a aparência aprovada somente junto do controle real de iluminação, sem botão decorativo.
- **O que se planeja fazer:** detectar modos suportados, ligar/desligar pelo plugin, localizar e anunciar o estado e restaurar `off` em captura, cancelamento, Voltar, background, timeout e desmontagem.
- **Recursos/arquivos principais envolvidos:** `src/composite/embedded-camera-preview.js`, `image-meal-flow.js`, `image-meal-screen.js`, `nutrition-tracker-controller.js`, `one-ui.css`, `getSupportedFlashModes()`/`setFlashMode()`, testes unitários/visuais, CI autenticado e Galaxy físico.
- **O que foi feito:** comando e estado nativos de flash foram implementados; no AAB Play v24, flash real, captura, reset e fechamento global D19 passaram fisicamente em claro/escuro, assim como remoção do rótulo, raio preenchido e escala pill/X. A prova mostrou transparência residual fora das curvas; por decisão explícita, esse acabamento mínimo foi transferido para a CAM-RED-5 e não integra o merge desta fatia.
- **Alinhamento:** ~95% — desvio neutro: todo o comportamento funcional e o acabamento aprovado do flash foram entregues; somente a opacidade externa dos cantos foi transferida explicitamente para a abertura da CAM-RED-5.

### Correção técnica do App Check e da paridade visual do cutover

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 17/09/2026.
- **Propósito:** tornar a matriz de cutover confiável em contextos Playwright criados manualmente e distinguir regressão visual de antialiasing subpixel determinístico.
- **O que se planeja fazer:** instalar o token de App Check em cada contexto do cutover, comparar PNGs decodificados com tolerância estrita aprovada e provar por testes negativos que diferenças maiores continuam falhando.
- **Recursos/arquivos principais envolvidos:** `playwright.cutover.config.js`, `tests/smoke/app-check-fixture.js`, `tests/smoke/cutover-visual-matrix.spec.js`, novo comparador PNG, `pngjs` e testes unitários.
- **O que foi feito:** o PR #224, mesclado em `9f252d6`, generalizou a fixture para contextos manuais e fixou a tolerância estrita em 20 pixels/delta 5; após uma ocorrência intermitente de reload no primeiro CI, o mesmo caso passou 3/3 isolado e o rerun canônico fechou legado 103 + 8 skips esperados, Vite 111/111 e cutover 60/60 sem alteração adicional.
- **Alinhamento:** 100% — a correção técnica aprovada foi entregue sem relaxar o contrato visual nem alterar runtime do app.

### [CAM-RED-5] - Análise honesta em tela cheia

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 21/09/2026.
- **Data de conclusão:** 22/09/2026.
- **Propósito:** substituir o processamento inline pela análise contínua sobre a fotografia capturada.
- **O que se planeja fazer:** primeiro tornar completamente opacas e validar fisicamente as quatro máscaras dos cantos do preview; depois ocupar a tela com a foto sem blur, aplicar overlay translúcido, progresso indeterminado e Cancelar fixo, iniciar a análise automaticamente e usar textos honestos sem simular fases que o Worker não informa.
- **Recursos/arquivos principais envolvidos:** novo componente de análise UMD/ESM, `image-meal-screen.js`, `image-meal-flow.js`, `one-ui.css`, `i18n.js`, máscaras do preview nativo, safe areas, testes visuais e Galaxy físico.
- **O que foi feito:** o PR #244/merge `087647f` tornou opacas as máscaras dos cantos, adicionou análise UMD/ESM em tela cheia somente após pintura da foto e `stop()`, passou em 1.440/1.440 unitários, matrizes legado/Vite, cutover 60/60, CI autenticado 115/115 e prova Play v25 claro/escuro com cancelamento e liberação da câmera; a latência percebida do obturador foi atribuída explicitamente à CAM-RED-9.
- **Alinhamento:** 100% — escopo visual, continuidade segura, acessibilidade e acabamento transferido da CAM-RED-4 foram entregues integralmente; a medição de latência é requisito adicional posterior, com impacto neutro nesta fatia.

### [CAM-RED-6] - Timeout, classificação de falhas e retry

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 22/09/2026.
- **Data de conclusão:** 25/09/2026.
- **Propósito:** eliminar o carregamento infinito e permitir que o usuário saiba quando repetir ou abandonar a análise.
- **O que se planeja fazer:** impor timeout inicialmente configurável em 45 s, separar falha de transporte, timeout, Worker/IA indisponível, resposta inválida, sessão e quota, preservar a foto no retry e ignorar respostas tardias; começa por protótipo focado dos erros.
- **Recursos/arquivos principais envolvidos:** `image-meal-client.js`, `image-meal-flow.js`, componente de análise, `i18n.js`, AbortController/timers e testes unitários/smoke; nenhuma alteração em `worker/`.
- **O que foi feito:** o PR #246/merge `3b8bac0` entregou timeout, classificação acionável, retry com a mesma foto, proteção contra resposta tardia e reautenticação pelo contrato público; gate local e dois HEADs de CI autenticado ficaram verdes, sem mudanças em Worker/Auth/Firestore.
- **Alinhamento:** 100% — escopo aprovado integralmente entregue.

### [CAM-RED-7] - Resultado compartilhado e integração da foto

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** 27/09/2026.
- **Propósito:** converter o resultado aprovado em componente reutilizável sem perder validação ou edição nutricional.
- **O que se planeja fazer:** criar um sheet com encaixes em aproximadamente 68% e na altura total útil, expansível/recolhível por arraste e por alternativa acessível, coordenar gesto e rolagem interna, manter foto acima no estado inicial, CTA/refeição alcançáveis e edição de porção/ingredientes com recálculo proporcional imediato de kcal e nutrientes, cobrindo confiança, dados incompletos e listas extensas.
- **Recursos/arquivos principais envolvidos:** novo `meal-result-sheet.js` UMD/ESM, controlador de sheet/gestos e safe areas, `meal-estimate-editor.js`, `meal-estimate.js`, `image-meal-screen.js`, ChoiceField, NumericField, `one-ui.css`, ARIA/teclado e testes.
- **O que foi feito:** o PR #256 entregou o novo `MealResultSheet`; após o AAB Play v26 revelar contenção incorreta de foto/sheet e recorte do NumericField, a correção passou nos gates, no CI e na repetição física do AAB Play v27 em claro/escuro, sendo mesclada em `fc8d4d0`.
- **Alinhamento:** 100% — escopo aprovado integralmente entregue.

### [TEST-CAM-48PX] - Sincronização da medição dos alvos CAM-RED-6

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 26/09/2026.
- **Propósito:** impedir falso negativo visual ao medir o alvo de 48 px do botão de fechar durante a animação de entrada da análise.
- **O que se planeja fazer:** aguardar a animação `scale(.985) → scale(1)` terminar antes da leitura geométrica, mantendo sem tolerância a exigência final de pelo menos 48 px.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/embedded-camera-hotfix.visual.spec.js`, Playwright mobile, estado CAM-RED-6 com fonte a 200% e temas claro/escuro.
- **O que foi feito:** o PR #259/merge `39903c7` passou a aguardar a animação antes da geometria e ficou verde em 4/4 casos focados no legado, 4/4 no Vite, 1.457/1.457 unitários e CI real, sem alterar o PR #257 nem reduzir 48 px.
- **Alinhamento:** 100% — corrida do roteiro eliminada com o requisito visual preservado.

### [CAM-RED-8] - Busca manual com o mesmo resultado

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 27/09/2026.
- **Data de conclusão:** 27/09/2026.
- **Propósito:** eliminar a duplicação visual e comportamental entre alimento pesquisado e estimativa por foto.
- **O que se planeja fazer:** modernizar resultados dos alimentos salvos e abrir o mesmo `MealResultSheet` com origem verificada, porção e nutrientes recalculados; busca textual em base aberta permanece fora do escopo.
- **Recursos/arquivos principais envolvidos:** `add-screen.js`, adaptador de resultado manual, `meal-result-sheet.js`, `nutrition-tracker-controller.js`, NumericField, ChoiceField, `one-ui.css`, `i18n.js` e testes.
- **O que foi feito:** adaptador UMD/ESM, lista modernizada e `MealResultSheet` compartilhado conectam alimento salvo, porção proporcional, avaliação, registro direto e montagem em lote; após incorporar a `origin/main` `4537403` sem reescrever o histórico, o gate local final ficou verde com preflight sem avisos, 1.505/1.505 unitários, smoke legado com 129 aprovados + 10 skips estruturais, Vite 139/139 e cutover 60/60; o primeiro HEAD funcional/documental do PR draft #277 também passou no CI autenticado real, leve e pesado.
- **Alinhamento:** 100%. O resultado manual reutiliza o mesmo sheet aprovado, preserva procedência, edição proporcional, registro direto e montagem em lote, sem incluir busca em base aberta ou código de barras; impacto final positivo.

### [CAM-RED-9] - Robustez, acessibilidade e estados extremos

- **Status:** concluído — **Chat:** Trofia-UIUX.
- **Data de início:** 10/10/2026.
- **Data de conclusão:** 11/10/2026.
- **Propósito:** preservar integralmente CAM-C4a/C4b e os contratos nutricionais após a mudança estrutural.
- **O que se planeja fazer:** revalidar permissão/Configurações/galeria, TalkBack, foco, 200%, contraste, 48 px, PT/EN/ES, reduced-motion, lifecycle, descarte temporário, baixa confiança, dados parciais, nomes/listas longos e zero ingredientes; medir toque no obturador → retorno nativo → primeira pintura → `stop()` → análise, dar feedback visual imediato e reduzir somente atrasos comprovadamente evitáveis sem enfraquecer a serialização anticrash.
- **Recursos/arquivos principais envolvidos:** componentes CAM-RED, `image-meal-flow.js`, `image-meal-screen.js`, `meal-image-capture.js`, `src/composite/embedded-camera-preview.js`, trace temporizado do fluxo de captura, Camera Preview/Capacitor, ARIA/TalkBack, CSS responsivo, Playwright legado/Vite e Galaxy físico.
- **O que foi feito:** a auditoria estática confirmou que o toque já publica `camera-capturing`, mas a primeira fotografia visível aguardava sequencialmente captura nativa, decodificação, canvas e recompressão. O trace passou a anexar duração monotônica total/delta sem conteúdo do usuário. A correção cria a prévia congelada diretamente da captura bruta e processa em paralelo a versão normalizada usada pela IA; qualidade 100 na captura, JPEG 80%, 1280 px, 1,5 MB, dois frames, `stop()` e lifecycle permanecem intactos. Passaram build Vite/allowlist, 125/125 unitários focados e 8/8 recortes visuais mobile em cada runtime. O gate local integral válido também ficou verde: preflight com 0 avisos, 1.533/1.533 unitários, smoke legado com 177 aprovados + 10 skips estruturais, smoke Vite 187/187, CSP browser verde e cutover 60/60. Uma queda isolada de sessão no NumericField Vite não se repetiu no recorte exato nem no gate integral e não motivou alteração de timeout ou expectativa. Todos os jobs efetivamente iniciados no PR somaram 2 h 33 min 53 s de CI, repetindo os contratos verdes nos três HEADs validados. O AAB release v29 foi publicado na faixa interna e instalado pela Play no Galaxy SM-S938B. A prova física corrigida executou três capturas em claro e três em escuro sem registrar refeição; a fotografia permaneceu contínua entre captura e análise, o cliente nativo foi liberado, o resultado sobreviveu a background/retorno e cancelamento, e erro recuperável, contraste, alvos e limpeza foram revalidados. Em uma medição conservadora por quadros ADB, o feedback “Mantenha firme” ainda estava visível em 1,256 s e a análise já exibia a fotografia em 2,099 s, delimitando a transição sem inventar precisão por estágio. A mudança física para fonte Android a 200% reiniciou o app na tela inicial e revelou sobreposição preexistente nos rótulos da navegação inferior, fora do fluxo da câmera; os recortes específicos da câmera a 200% continuam verdes, e o achado transversal foi preservado para o trabalho de layout responsável. A conta descartável, a água criada acidentalmente durante a navegação e todas as configurações temporárias do Galaxy foram restauradas; a tela final ficou no login claro. O PR #323 foi mesclado em `9537a9d` após o HEAD final ficar integralmente verde.
- **Alinhamento:** 100% funcional — a latência evitável do pré-processamento saiu do caminho da primeira pintura sem enfraquecer qualidade, lifecycle ou serialização anticrash; a instrumentação automatizada comprova os deltas internos e a prova física delimitou o resultado percebido de ponta a ponta.

### [CAM-RED-10] - Validação final do redesenho pela Play Store

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** concluir o redesenho somente com evidência do mesmo artefato entregue ao usuário.
- **O que se planeja fazer:** executar gates completos, gerar AAB fail-closed e assinado, publicar no canal interno, instalar pela Play e validar fisicamente câmera, flash, captura, análise, retry, resultado, registro, temas e lifecycle.
- **Recursos/arquivos principais envolvidos:** Gradle/Capacitor, `google-services.json` fail-closed, AAB assinado, CI autenticado, Google Play Console e Galaxy físico.

### Atalho de código de barras dentro da câmera — avaliação futura

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** avaliar separadamente se o scanner já existente deve compartilhar a nova superfície da câmera de refeição.
- **O que se planeja fazer:** auditar UX e conflito de ciclo de vida entre Camera Preview e o scanner ML Kit antes de qualquer integração; o atalho está excluído de CAM-RED-2–10.
- **Recursos/arquivos principais envolvidos:** fluxo de código de barras existente, `@capacitor-mlkit/barcode-scanning`, Camera Preview e Galaxy físico.

### Busca textual em base aberta — avaliação futura

- **Status:** não iniciado — **Chat:** Trofia-UIUX.
- **Data de início:** não determinado.
- **Data de conclusão:** não iniciado.
- **Propósito:** avaliar uma fonte de busca além dos alimentos salvos sem introduzir dependência de dados dentro do redesenho visual.
- **O que se planeja fazer:** definir provedor, contrato, privacidade, disponibilidade e UX em coordenação própria; CAM-RED-8 continuará restrita à fonte local já existente.
- **Recursos/arquivos principais envolvidos:** fonte de alimentos ainda não definida, camada de dados, busca manual e coordenação com Trofia-Principal.

## Estado detalhado das fatias C14

### [C14-A] - Integridade fail-closed e encerramento documental

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/09/2026.
- **Data de conclusão:** 01/09/2026.
- **Propósito:** impedir que falhas de leitura/listagem pareçam ausência legítima e que backup incompleto seja declarado bem-sucedido.
- **O que se planeja fazer:** propagar erros em fetch/list, exigir completude comprovada do backup e registrar o incidente da build 12.
- **Recursos/arquivos principais envolvidos:** `firebase-firestore-sdk.js`, `firebase-backup-internal.js`, testes UMD/ESM, histórico e este resumo.
- **O que foi feito:** O PR #174 (`bd62a32`, merge `141da412`) tornou leituras/listagens recuperáveis e exportações fail-closed.
- **Alinhamento:** 100%.

### [C14-B1] - Proteção inicial das rules

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/09/2026.
- **Data de conclusão:** 01/09/2026.
- **Propósito:** negar exclusão client-side da raiz e proteger envelopes canônicos sem fechar o schema prematuramente.
- **O que se planeja fazer:** remover delete do cliente, limitar raiz/data e preservar a exclusão administrativa C22.
- **Recursos/arquivos principais envolvidos:** `firestore.rules`, testes de emulador, workflow CI e documentação.
- **O que foi feito:** O PR #175 publicou a negação de exclusão, limite de 128 campos e envelope `{value: string}` até 900.000 caracteres.
- **Alinhamento:** 100%.

### [C14-B2] - Schema completo das rules

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 01/09/2026.
- **Data de conclusão:** 07/09/2026.
- **Propósito:** restringir campos, tipos e tamanhos com base em inventário real sem rejeitar escrita legítima.
- **O que se planeja fazer:** inventariar dados via Admin SDK, aplicar allowlists e validar owner, lock, entradas e score.
- **Recursos/arquivos principais envolvidos:** `firestore.rules`, `C14_B2_FIRESTORE_SCHEMA_INVENTORY.md`, Admin SDK, testes de emulador/cliente e documentação.
- **O que foi feito:** O PR #178 fechou B2 após rollback do primeiro deploy: `diff().affectedKeys()` passou a validar só mudanças, nutrientes duplicados foram removidos de `foodSnapshot` e um teste Admin comprova leitura fail-closed de componente malformado; run pós-deploy `33575611133` verde.
- **Alinhamento:** divergiu do desenho estrito original — a validação profunda dos seis componentes passou ao leitor C20/C19 porque as rules excediam o orçamento de 1.000 expressões; impacto final positivo para compatibilidade e segurança observável.

### [C14-C1] - Observação do App Check no Worker

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 10/09/2026.
- **Propósito:** medir tokens App Check válidos/inválidos antes de bloquear clientes.
- **O que se planeja fazer:** validar criptograficamente o token no Worker em modo observe, com métricas sanitizadas e apps permitidos.
- **Recursos/arquivos principais envolvidos:** `worker/src/firebase-app-check-token.js`, `worker/src/ai-worker.js`, `worker/wrangler.jsonc`, testes e rollout C14-C.
- **O que foi feito:** O modo `observe` foi publicado e o smoke externo confirmou validação sem enforcement.
- **Alinhamento:** 100%.

### [C14-C2] - Clientes enviam token App Check

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 12/09/2026.
- **Propósito:** anexar atestação a todas as chamadas de IA sem enviar conteúdo quando ela falhar.
- **O que se planeja fazer:** obter token real e enviar `X-Firebase-AppCheck` nas sete superfícies web/Android.
- **Recursos/arquivos principais envolvidos:** `app-check-client.js`, `ai-client.js`, `image-meal-client.js`, demais clientes IA, entrypoints e testes.
- **O que foi feito:** O PR #189 integrou o cabeçalho em todos os clientes e falha sanitizada antes da transmissão.
- **Alinhamento:** 100%.

### [C14-C3] - Debug provider no CI

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 10/09/2026.
- **Data de conclusão:** 12/09/2026.
- **Propósito:** manter o CI autenticado compatível com App Check sem usar atestação de produção.
- **O que se planeja fazer:** configurar provider/token de debug no pipeline e validar chamadas reais.
- **Recursos/arquivos principais envolvidos:** workflows autenticados, secrets de debug App Check, clientes Firebase/IA e testes.
- **O que foi feito:** O run autenticado `34478874949` do PR #189 validou o provider de debug e todas as superfícies.
- **Alinhamento:** 100%.

### [C14-C4] - Validação Pages e AAB real

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 12/09/2026.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** provar web e Play Integrity reais antes de tornar o Worker obrigatório.
- **O que se planeja fazer:** validar login e três fluxos de IA no Pages; depois gerar/distribuir AAB e repetir no aparelho físico.
- **Recursos/arquivos principais envolvidos:** `profile-validation.js`, `firebase-firestore-sdk.js`, `app-check-client.js`, ponte nativa `@capacitor-firebase/app-check`, Worker em modo `observe`, Pages, AAB Play versionCode 16, Galaxy SM-S938B, ADB/logcat e `C14_C_APP_CHECK_WORKER_ROLLOUT.md`.
- **O que foi feito:** O Pages e os três fluxos de IA passaram após o PR #191; em 15/09, a mesma instalação versionCode 16 da CAM-RED-2, distribuída pela Play (`installerPackageName=com.android.vending`), validou com conta descartável login sem modal indevido, Descrever prato, Reconhecer por foto e Avaliar refeição com explicação, sem persistir refeição nem registrar falhas fatais, de Firestore ou transporte de IA.
- **Alinhamento:** 100%; a reutilização do AAB real já instalado evitou outro upload sem reduzir a prova aprovada, e a confirmação criptográfica definitiva do bloqueio permanece corretamente reservada à C14-C5.

### [C14-C5] - Enforcement obrigatório no Worker

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 15/09/2026.
- **Data de conclusão:** 15/09/2026.
- **Propósito:** rejeitar chamadas de IA sem atestação válida somente depois dos gates web/Android.
- **O que se planeja fazer:** registrar a versão `observe`, ativar `APP_CHECK_MODE = "enforce"`, exigir `401 app-check-required` sem token, repetir via ADB os três fluxos legítimos no AAB versionCode 16 e reverter imediatamente ao primeiro erro inesperado do cliente real.
- **Recursos/arquivos principais envolvidos:** `worker/wrangler.jsonc`, `scripts/verify-ai-worker-app-check-mode.js`, workflow `c14-c5-app-check-gate.yml`, Firebase App Check, Worker, AAB Play versionCode 16, Galaxy SM-S938B e documentação de rollout.
- **O que foi feito:** o PR #210 publicou a preparação; o Worker `cf6f8d82-566c-483f-9fb0-2a587dda0dab` entrou em `enforce`, o run `35024249874` comprovou `401` sem App Check e a matriz ADB confirmou descrição, foto e avaliação com explicação no cliente Play legítimo, sem persistência de refeição nem rollback; a rotação automática ficou ativada no encerramento e foi corrigida manualmente pelo usuário.
- **Alinhamento:** ~95%; o objetivo de segurança foi integralmente atingido, mas a restauração do aparelho divergiu porque a rotação não foi capturada/verificada; impacto operacional negativo e limitado, com checklist permanente corrigido.

### [C14-D] - Android e cadeia de release

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 16/09/2026.
- **Propósito:** proteger dados locais e tornar o AAB fail-closed e verificável.
- **O que se planeja fazer:** desligar Auto Backup, revisar FileProvider/cleartext e reforçar validação de google-services/manifesto/hash.
- **Recursos/arquivos principais envolvidos:** AndroidManifest, `file_paths.xml`, Gradle, scripts/testes de release, AAB assinado e aparelho físico.
- **O que foi feito:** o PR #213 negou backup, transferência de dados de conta e cleartext, limitou o compartilhamento ao cache privado e tornou configuração Firebase, manifesto, assinatura, versão e hash do AAB verificáveis de forma fail-closed; CI autenticado final verde no run 35109617209.
- **Alinhamento:** 100%; o escopo Android aprovado foi entregue, sem alterar `versionCode` nem gerar AAB fora de autorização.

### [C14-E] - Auth, sessão e onboarding recuperável

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 16/09/2026.
- **Data de conclusão:** 16/09/2026.
- **Propósito:** evitar cadastro parcialmente salvo e controlar credenciais/sessão com política explícita.
- **O que se planeja fazer:** aplicar senha mínima 12, checkbox Manter logado (`LOCAL`/`SESSION`) e fluxo recuperável PT/EN/ES.
- **Recursos/arquivos principais envolvidos:** `login-screen.js`, `profile-validation.js`, Firebase Auth modular, i18n, testes e Firebase Console.
- **O que foi feito:** o PR #215, merge `b307d29`, passou a usar `SESSION` por padrão e `LOCAL` apenas com “Manter logado” na web, preservou a sessão Android, elevou senhas novas para 12 caracteres em PT/EN/ES e tornou o onboarding recuperável; CI final verde e Firebase configurado em **Notificar**, com enforcement futuro registrado como P11.
- **Alinhamento:** 100%; o escopo aprovado foi entregue e a compatibilidade temporária de contas antigas ficou explícita e rastreável.

### [C14-F1] - Worker, tiers e observabilidade

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 25/09/2026.
- **Data de conclusão:** 26/09/2026.
- **Propósito:** preparar limites comerciais e monitoramento sem dados pessoais antes da distribuição pública.
- **O que se planeja fazer:** modelar tiers com enforcement desligado, pseudonimização, timeouts/saída e métricas sanitizadas por 30 dias.
- **Recursos/arquivos principais envolvidos:** Worker, Durable Object, rate limiter, Cloudflare Workers Logs/Analytics Engine, contratos, testes e configuração Wrangler.
- **O que foi feito:** o PR #257 (merge `6293899`) implementou HMAC, tiers em observação, limite Gemini de 40 s/128 KB e métricas sanitizadas por até 30 dias. Em 26/09, o segredo foi instalado sem exposição, a versão `179df5a8` chegou a 100% em produção, texto/imagem passaram com conta descartável e App Check, o smoke de despensa ficou verde e a métrica customizada sanitizada foi confirmada; a falha visual de câmera do primeiro CI segue em triagem separada.
- **Alinhamento:** 100%; o rollout e os gates operacionais concluíram o escopo aprovado, mantendo enforcement comercial desligado.

### [C14-F2] - IAM, invocadores e dependências

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** reduzir privilégios e dependências somente após conhecer o estado administrativo real.
- **O que se planeja fazer:** reconfirmar IAM, invocadores, Functions/Tasks, segredos e lockfiles; preparar grants mínimos, validar primeiro a identidade do processador isoladamente e depois cada consumidor restante. Na etapa autorizada de 04/10, migrar controladamente a identidade de build das três Functions e provar um retry com falha induzida apenas em conta nova descartável, preservando baseline e rollback antes de qualquer revogação.
- **Recursos/arquivos principais envolvidos:** Google Cloud IAM/Run/Scheduler/Tasks/Artifact Registry, Firebase Functions, Cloudflare Wrangler, `functions/src/config.js`, `functions/test/infrastructure.test.js`, manifests/lockfiles e inventário administrativo.
- **O que foi feito:** PRs #258/#265/#288 prepararam IAM/dependências; #292 isolou o processador e #298 isolou o callable, ambos publicados e comprovados com conta descartável. O #299 foi mesclado em `a763951` com CI autenticado verde também na `main` (`37204746549`). O reconciliador foi publicado seletivamente na revisão `00003-zip` com runtime `trofia-del-reconcile`, e o Scheduler usa `trofia-scheduler-oidc`; os invocadores da baseline foram restaurados após efeito colateral do deploy. A execução natural de 04/10 às 15:26 UTC respondeu HTTP 200, sem 401/403 nos metadados; o registro documental #300 foi mesclado em `55a45c9`. Nova busca Cloud Asset/IAM encontrou 139 recursos pesquisáveis e um `run.invoker` residual da conta padrão no reconciliador. As três Functions passaram para `trofia-functions-build`, com runtimes, tráfego e invocadores preservados; uma conta descartável comprovou falha induzida, retry automático, exclusão e limpeza. Outra conta nova comprovou a chamada legítima do callable pós-build com Auth recente/App Check e limpeza completa. O Scheduler invocou a revisão pós-build às 22:26 UTC com HTTP 200 e sem 401/403. Em 05/10, foi retirado somente o invocador Compute residual do reconciliador; a primeira agenda natural posterior, às 19:26 UTC, retornou HTTP 200 na revisão `00004-kaf`, zero 401/403, com apenas `trofia-scheduler-oidc` como invocador. `roles/editor` permanece intacto e sua revogação exige decisão separada. Métricas de #296 e #298 reconciliadas no histórico e no inventário C14-F2.

- **Fechamento em 09/10:** o rollout das três Functions, o build/runtime dedicados, invocadores, retry descartável, callable e Scheduler foram comprovados; a revisão das dependências em produção consta em `C14-F2-DEPLOY-DEPENDENCIAS`. O PR #311 foi mesclado em `75c5c0e`, com registro pós-merge nesta atualização. A possível retirada de `roles/editor` foi movida para `SEC-IAM-EDITOR-RESIDUAL`, sem revogação ou atestado de risco eliminado.

### [DOC-C14-F2-287] - Métricas pós-merge das dependências

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 29/09/2026.
- **Propósito:** preservar as métricas exatas e o limite da entrega do PR #265.
- **O que se planeja fazer:** atualizar resumo, histórico e inventário após o merge funcional, sem mudar IAM nem runtime.
- **Recursos/arquivos principais envolvidos:** `RESUMO-STATUS.md`, histórico principal e `C14_F2_PRE_INVENTARIO_IAM_DEPENDENCIAS.md`.
- **O que foi feito:** PR documental #287 mesclado em `4a9d8cc`, com preflight verde e métricas do #265 idênticas no histórico e no PR; o próprio #287 levou 3 min 5 s e 25 s de CI leve.
- **Alinhamento:** 100%; os três documentos registram o estado real, mantendo a parte IAM da F2 em andamento.

### [DOC-C14-F2-288] - Simulação e preparação IAM autorizada

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 29/09/2026.
- **Propósito:** registrar o limite dos replays e a preparação IAM sem confundi-la com migração concluída.
- **O que se planeja fazer:** documentar inventário, simulações, grants aprovados e rollback, sem trocar identidades nem retirar Editor.
- **Recursos/arquivos principais envolvidos:** `RESUMO-STATUS.md`, histórico principal, inventário IAM C14-F2 e PR #288.
- **O que foi feito:** PR documental #288 mesclado em `41a5817` após 11 h 9 min 28 s; 11 preflights leves somaram 5 min 37 s, e as métricas idênticas constam na descrição do PR. Cinco contas e 12 grants preparados por autorização separada; serviços ativos e Editor preservados.
- **Alinhamento:** 100%; o registro descreve a preparação efetiva e mantém a C14-F2 em andamento.

**Métricas do PR documental #291, incorporadas neste próximo registro substantivo conforme combinado:** merge `c88b91b`; tempo decorrido de 19 min 11 s; CI de 1 min (1 min leve + 0 min pesado). A descrição do #291 já contém os mesmos valores. Esse PR apenas registrou métricas do #288, sem trocar identidades ou encerrar C14-F2.

### [C14-F2-PRE] - Inventário preparatório de IAM e dependências

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 26/09/2026.
- **Data de conclusão:** 26/09/2026.
- **Propósito:** deixar uma baseline administrativa comprovada para a C14-F2 sem antecipar mudanças de privilégio ou dependência.
- **O que se planeja fazer:** consultar IAM, invocadores, Scheduler, Cloud Tasks, Artifact Registry, auditorias npm e inventário de segredos somente em leitura.
- **Recursos/arquivos principais envolvidos:** Google Cloud IAM/Run/Scheduler/Tasks/Artifact Registry, Firebase CLI, Wrangler, manifests/lockfiles e `C14_F2_PRE_INVENTARIO_IAM_DEPENDENCIAS.md`.
- **O que foi feito:** confirmou `roles/editor` na identidade compartilhada das três Functions, retenção de imagens em 7 dias, zero vulnerabilidades de produção na raiz/Worker e sete moderadas nas Functions; a listagem de segredos do Worker ficou bloqueada por perfil Wrangler autenticado em outra conta.
- **Alinhamento:** 100%; o inventário foi concluído sem alterar infraestrutura, e a lacuna Cloudflare ficou explicitamente registrada para o início da F2.

### [C14-G] - CSP e superfícies de debug

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 04/10/2026.
- **Propósito:** reduzir impacto de XSS e impedir diagnósticos globais desnecessários em produção.
- **O que se planeja fazer:** aplicar CSP via meta compatível com Firebase/reCAPTCHA/Worker e restringir globals de debug.
- **Recursos/arquivos principais envolvidos:** `index.html`, `firebase-storage.js`, `src/firebase/firebase-storage.js`, verificador de build, Firebase/reCAPTCHA/Worker, Pages e testes PT/EN/ES.
- **O que foi feito:** CSP restrita e helpers de debug condicionados passaram o CI autenticado; PR #294 mesclado em `5dfff2a` e Pages publicado. A prova final no domínio real passou em desktop/mobile: login/perfil, leitura Firestore, troca App Check e marcador do token no transporte WebChannel, sem violação CSP ou erro de página. As capturas anteriores de cabeçalho HTTP eram falso negativo, pois o SDK codifica os cabeçalhos iniciais na mensagem POST.
- **Alinhamento:** 100%; a política e a prova publicada cumprem o escopo de G sem alteração especulativa de Auth/App Check.

### [C14-H] - Staging, validação final e rollout

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** validar o endurecimento completo fora da produção e preparar o gate de lançamento.
- **O que se planeja fazer:** criar Firebase staging e executar matriz cross-account, App Check, payloads, rate limit, cache, backup, exclusão, IAM e rollback.
- **Recursos/arquivos principais envolvidos:** projeto Firebase staging, emuladores, CI, Pages, Worker, Functions, AAB Play e runbooks.
- **O que foi feito:** Em andamento: o ambiente privado foi exercitado com artefatos próprios; `codex/c14-h-isolation-gates` em `b7e9566` não está integrada à main. Ver [evidências e limites](C14_H_STAGING_AUDITORIA.md).
- **Gate documental:** PRs #315, #317, #318, #319, #320, #325, #327, #330 e #331 mesclados. O #327 integrou manifesto staging ainda incompleto e verificador fail-closed em `5190239` após preflights `38142982636`/`38150520859` e CI autenticados `38142982607`/`38150520819` verdes; **tempo decorrido 5 h 19 min 18 s; CI 1 h 48 min 45 s (57 s leve + 1 h 47 min 48 s pesado)**, idênticos à descrição do PR. Seu CI da `main` também passou. O #330 integrou o recorte Web em `74a988a` após preflight `38168186082` e CI autenticado `38168186248` verdes; **tempo decorrido 1 h 47 min 25 s; CI 46 min 0 s (28 s leve + 45 min 32 s pesado)**, idênticos à descrição do PR. O #331 registrou essas métricas em três documentos: **tempo decorrido 5 h 52 min 19 s; CI 0 min 30 s (30 s leve + 0 s pesado)**, idênticos à descrição do PR, com preflight da `main` verde. Restam parametrização dos demais consumidores, apps/recursos isolados, lane de CI staging, matriz funcional e decisão do artefato Android antes do rollout. Nenhum deploy de staging foi feito.
- **Recorte Web integrado (11/10):** o resolver Firebase recusa alvo desconhecido, staging sem projeto/chave Web válidos e divergência build/runtime; o Vite lê a configuração Web do manifesto validado no build. Testes focados 22/22, build de produção e suíte integral final passaram: preflight 0 avisos, 1.549/1.549 unitários, smokes locais com skips autenticados esperados e cutover 60/60. O CI autenticado do PR #330 também passou. O teste negativo confirmou que o manifesto ainda incompleto bloqueia staging. Web app/chave e os demais consumidores ainda faltam; não houve publicação de staging. O usuário autorizou os merges necessários da C14-H, condicionados aos gates verdes.
- **Recorte Functions em preparação (12/10):** `.firebaserc` ganhou alias explícito de staging e o código de Functions passou a selecionar contas de serviço locais ao projeto somente quando alvo e `GCLOUD_PROJECT` concordam. Divergência, alvo inválido ou Firebase Admin inicializado para outro projeto abortam antes dos handlers; produção e emulador permanecem preservados. Passaram infraestrutura 8/8, Functions puros 65 com 12 skips exclusivos de emulador, emuladores finais 77/77 e `npm test` completo com preflight sem avisos, 1.549 unitários, smokes locais verdes com skips autenticados esperados e cutover 60/60. CI remoto pende. Contas, IAM, fila e Scheduler OIDC staging ainda não foram criados nem publicados.
- **Gate Functions na base integrada:** após merge local da `main` com I4-A (#332), `npm test` foi repetido sem edições e passou com preflight sem avisos, 1.556 unitários, smokes locais com skips autenticados esperados e cutover 60/60. Depois de integrar o Worker #334 no merge local `26bc9e4`, nova execução integral sem edições passou com código 0, preflight sem avisos, 1.559 unitários, smokes locais sem falha funcional com skips autenticados esperados e cutover 60/60. O merge local `db3fd58` incorporou apenas AGENTS.md e documentação do PR #335, sem alterar runtime. Publicação do PR Functions e CI real pendem; não houve deploy.
- **Gate remoto Functions:** o PR draft #336 no SHA funcional `435a092` passou o preflight `38252123912` em 25 s e o CI autenticado `38252124030` em 53 min 17 s de job: preflight 0 avisos, 1.559/1.559 unitários, Worker 47 Node + 9 runtime, Functions emuladas 77/77, legado 181 aprovados + 10 skips estruturais, Vite 191/191, `SMOKE_OUTCOME: success`. O SHA documental final ainda requer checks próprios antes do merge. Staging continua fail-closed, sem deploy ou alteração de IAM.
- **Recorte Worker em preparação (12/10):** `wrangler.jsonc` declara ambientes explícitos de produção e staging, com Worker e binding de Durable Object de staging separados; IDs de app e origem staging permanecem vazios por não terem sido provisionados. O runtime rejeita alvo ausente/desconhecido, configuração incompleta, origem web de produção e App ID de outro projeto antes de autenticação/IA. O `https://localhost` do Capacitor só será aceito com App Check Android do projeto staging. Passaram 32 testes focados, Worker 47 Node + 9 runtime, dry-runs dos dois ambientes e `npm test` final com preflight sem avisos, 1.552 unitários, smokes locais verdes com skips autenticados esperados e cutover 60/60. O CI remoto ainda pende. Não houve deploy.
- **Gate remoto Worker:** após integração da `main` com I4-A (#332), `npm test` local repetiu código 0 e cutover 60/60. O PR #334 passou no SHA técnico `194367e` (preflight `38214046402`, CI `38214046415`, 1.559 unitários, Worker 47+9, Functions 74, legado 181+10 skips estruturais, Vite 191) e no SHA documental `f3b0e95` (preflight `38220060253`, CI `38220060401`), ambos com `SMOKE_OUTCOME: success`; os gates App Check/Pantry de produção também passaram. Merge `6499845` em 12/10/2026 às 08:53:26 UTC: tempo decorrido 3 h 12 min 53 s; CI 1 h 53 min 35 s (48 s leve + 1 h 52 min 47 s pesado), valores idênticos ao PR. CI da `main` `38226381055` passou. Staging segue bloqueado, sem deploy; a C14-H continua em andamento.

### [C14-H-CSP] - Política CSP separada para staging

- **Status:** concluído após o fechamento documental pós-merge — **Chat:** Trofia-Principal.
- **Data de início:** 12/10/2026.
- **Data de conclusão:** 13/10/2026, condicionada ao merge deste registro pós-merge.
- **Propósito:** impedir que o artefato staging permita conexões ao Worker, callable ou domínio Auth de produção.
- **O que se planeja fazer:** derivar a CSP staging de destinos validados no manifesto, recusar valores ausentes ou misturados, preservar hashes e diretivas restritivas, verificar o HTML gerado e acrescentar testes negativos; manter o build staging bloqueado até todos os outros contratos de ambiente estarem completos.
- **Recursos/arquivos principais envolvidos:** `index.html`, `vite.config.js`, `scripts/verify-csp-policy.js`, `scripts/verify-staging-boundaries.js`, manifesto staging e testes unitários/CSP browser.
- **O que foi feito:** o Vite substitui os três destinos CSP por origens exatas do manifesto validado e recusa valores vazios, misturados ou wildcard; o verificador examina o HTML transformado sem ignorar vínculos de produção fora da CSP. Passaram 12 testes focados de CSP/fronteira, os 12 cenários de cutover Adicionar, build de produção e `npm test` final com preflight 0, 1.564 unitários, smokes locais sem falha funcional (skips autenticados esperados) e cutover 60/60. A comparação visual transitória foi estabilizada aguardando o aviso natural; uma execução intermediária colidiu com porta alheia e não foi tratada como gate verde. O PR #341 foi mesclado em `364eb4d` após preflight `38344621291` e CI `38344621290` verdes (Worker 47+9, Functions 77, legado 181+10 skips, Vite 191, CSP Chromium, `SMOKE_OUTCOME: success`); preflight main `38357274453` e CI main `38357275685` passaram. Tempo desde `06d7121` ao merge: **11 h 31 min 42 s**; CI do PR: **53 min 36 s (24 s leve + 53 min 12 s pesado)**, idênticos ao corpo do #341. Staging segue bloqueado por manifesto incompleto, sem deploy ou alteração de IAM.
- **Alinhamento:** 100% do recorte CSP aprovado; a C14-H geral segue em andamento e exige isolamento remoto antes de qualquer rollout.

### [C14-H-APPS] - Apps Firebase e App Check de staging

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 13/10/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** estabelecer identidades de app Web e Android exclusivas do projeto staging antes de qualquer publicação.
- **O que se planeja fazer:** inventariar o projeto `trofia-staging`, registrar ou confirmar apps Web/Android, Auth e provedores App Check próprios; preencher no manifesto apenas IDs e valores públicos comprovados, preservar campos de recursos ainda ausentes e validar que o build staging continue fail-closed.
- **Recursos/arquivos principais envolvidos:** Firebase staging, Auth, App Check, `config/staging-environment.json`, `scripts/verify-staging-manifest.js` e documentação C14-H.
- **O que foi feito:** O #343 (`04a77bc`) registrou os apps Web e Android separados. A configuração Android de App Check avançou no #350. Não confundir cadastro dos apps com atestação física completa.

### [C14-H-ANDROID] - Artefato Android staging separado

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 01/11/2026.
- **Data de conclusão:** não concluído; a prova física/Play Integrity permanece pendente.
- **Propósito:** produzir artefato distinguível sem enfraquecer a validação release da produção.
- **O que se planeja fazer:** introduzir variante Android de staging com `applicationId` exclusivo, configuração Firebase local segregada e validações de mistura; registrar o provedor Play Integrity somente depois de obter a impressão SHA-256 do certificado de staging e aceitar explicitamente seus termos; prova física/Play Integrity e qualquer distribuição ou envio à Play permanecem gates separados.
- **Recursos/arquivos principais envolvidos:** `android/app/build.gradle`, manifesto staging, `google-services.json` de staging quando provisionado, testes e Galaxy.
- **O que foi feito:** O #350 (`7b8d202`) isolou a identidade nativa. Em 20/12, o APK segregado abriu o Diário no Galaxy após a recusa inicial de App Check. O acesso não comprova emissão nova de token Play Integrity nem valida o pacote Play.

### [C14-H-ISOLAMENTO] - Recursos, CI e matriz staging

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 04/11/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** comprovar isolamento remoto antes de qualquer rollout público.
- **O que se planeja fazer:** provisionar apps/host, Worker/DO, Functions/Tasks/Scheduler/IAM mínimos e lane de CI isolados; executar matriz cross-account, App Check, payloads, rate limit, cache, backup, exclusão e rollback, sem reutilizar dados/credenciais de produção.
- **Recursos/arquivos principais envolvidos:** projeto `trofia-staging`, Firebase Hosting/Auth/App Check, Cloudflare, Functions, CI, runbooks e Android.
- **O que foi feito:** O #357 (`0c2628e`) registrou apenas preparação em 04/11. Na sequência de staging, Worker, fila e Functions foram exercitados; a Web privada recusou anônimos nos 16 arquivos, validou a sessão QA e bloqueou o cookie revogado. A prova de duas contas remotas, cache, restauração e reversão continua pendente.

### [DOC-C14-H-315] - Métricas e preparação de staging pós-auditoria

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 09/10/2026.
- **Data de conclusão:** 09/10/2026.
- **Propósito:** registrar as métricas do merge da Tarefa 0 e transformar os achados em escolhas explícitas de custo e hospedagem.
- **O que se planeja fazer:** conciliar os três registros documentais e a descrição do #315; recomendar controles de billing e host isolado sem criar projeto, aceitar termos ou vincular pagamento.
- **Recursos/arquivos principais envolvidos:** PR #315, resumo, histórico Principal e `C14_H_STAGING_AUDITORIA.md`.
- **O que foi feito:** o #315 levou 18 min 1 s até o merge, com 52 s de CI leve e nenhum pesado. O #317 foi mesclado em `eccce92` após 22 min 30 s, com 59 s de CI leve e nenhum pesado. O usuário aprovou Firebase Hosting no novo projeto staging, com domínio padrão e sem alterar Pages; Worker/DO separados seguem propostos. Nenhum site foi criado. Conta pagadora, limite monetário, identificador do projeto e política de acesso seguem pendentes de verificação/decisão.
- **Alinhamento:** 100% da preparação documental; a C14-H funcional segue aberta.

### [DOC-PR170-CLOSEOUT] - Encerramento de PR documental obsoleto

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/08/2026.
- **Data de conclusão:** 16/09/2026.
- **Propósito:** retirar um PR duplicado sem regredir a documentação atual da S8/S9.
- **O que se planeja fazer:** confirmar que o PR #170 estava superado e sem trabalho exclusivo antes de fechar e limpar seus resíduos.
- **Recursos/arquivos principais envolvidos:** PR #170, histórico UI/UX, RESUMO-STATUS, branch `codex/docs-s8-completion` e worktree `.codex-ui-s8-status`.
- **O que foi feito:** o PR #170 foi fechado sem merge porque os PRs #169, #172 e #196 já incorporavam informações mais atuais; worktree limpo e branches foram removidos sem tocar no produto.
- **Alinhamento:** 100%; limpeza administrativa concluída sem perda de conteúdo.

## Organização do repositório — sequência ORG aprovada

### [DOC-ORG-285] - Registro aprovado da sequência e preparação ORG

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 29/09/2026.
- **Propósito:** fixar o fatiamento e os gates documentais antes de criar diretórios ou mover arquivos.
- **O que se planeja fazer:** registrar ORG-PREP e ORG-0 a ORG-7 no resumo, histórico, roadmap e plano específico.
- **Recursos/arquivos principais envolvidos:** `RESUMO-STATUS.md`, histórico do Principal, `ROADMAP.md`, cópia controlada e plano ORG.
- **O que foi feito:** PR #285 mesclado em `86f79e3` com quatro preflights leves verdes; nenhum arquivo do produto foi movido.
- **Alinhamento:** 100%; o registro inclui a preparação adicional de README aprovada antes do merge.

### [ORG-PREP] - Diretórios-alvo e README de responsabilidade

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** 29/09/2026.
- **Propósito:** preparar uma hierarquia compreensível antes de continuar a migração.
- **O que se planeja fazer:** criar apenas pastas-alvo aprovadas e README de responsabilidade na raiz e nas pastas novas ou existentes; impedir que o README de `public/` entre no build até ORG-2.
- **Recursos/arquivos principais envolvidos:** `README.md`, `public/`, `src/`, `firebase/`, `scripts/`, `tests/`, `documentation/`, `android/`, `functions/`, `worker/`, `vite.config.js` e seus README.
- **O que foi feito:** PR #286 mesclado em `50a7ba6`: onze destinos e README de responsabilidade criados, `publicDir: false` preservou o build, e o CI final passou com 1.514 unitários, Worker, Functions, 135 testes legado + 10 skips estruturais e 145 Vite; o run anterior cancelado no teto de 45 min motivou apenas elevar o teto global a 60 min.
- **Alinhamento:** 100%; preparação entregue sem mover arquivos de produto nem relaxar testes.

### [ORG-0] - Inventário final e mapa de dependências

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 29/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** definir destinos e exclusões com evidência antes de modificar a estrutura.
- **O que se planeja fazer:** mapear cada arquivo da raiz, referências, duplicações, branches/worktrees e riscos em uma matriz de migração.
- **Recursos/arquivos principais envolvidos:** raiz, `src/`, `documentation/`, `tests/`, configs Vite/Firebase/Capacitor, Git e `ORG_PLANO_REORGANIZACAO_REPOSITORIO.md`.
- **O que foi feito:** O inventário do #289 (`48b495d`, preflight `36534452251`) foi preservado em `ORG_0_INVENTARIO_RAIZ.md` e `ORG_0_BRANCHES.md` (184 referências históricas). Em `cd97e61` são 131 arquivos na raiz: 129 originais mais README e política de tema. Revisar consumidores antes de movimentar; nenhuma exclusão autorizada.

### [ORG-1] - Documentação, README, scripts e worktrees

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** tornar a entrada do projeto clara e reduzir documentos/scripts soltos sem perder histórico.
- **O que se planeja fazer:** criar README, definir fontes documentais canônicas, mover guias/scripts com referências e padronizar novas worktrees fora do checkout principal.
- **Recursos/arquivos principais envolvidos:** `README.md`, `documentation/`, `scripts/`, guias da raiz, `bug-inventory.txt` e Git worktree.

### [ORG-2] - Ativos estáticos e estilos

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** separar ativos publicados e estilos do código mantendo saída idêntica.
- **O que se planeja fazer:** migrar manifest/ícones e `one-ui.css` preservando URLs, CSS, Pages em subcaminho e pacote Android.
- **Recursos/arquivos principais envolvidos:** `public/`, `src/styles/`, `vite.config.js`, `index.html`, `manifest.json`, ícones e testes visuais.

### [ORG-3] - Configuração Firebase

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** agrupar rules e índices sem alterar acidentalmente a política publicada.
- **O que se planeja fazer:** mover regras/índices para `firebase/`, atualizar caminhos, validar emuladores/CI e separar qualquer deploy.
- **Recursos/arquivos principais envolvidos:** `firebase.json`, `firestore.rules`, `firestore.indexes.json`, Functions, emuladores e workflows.

### [ORG-4] - Módulos da raiz e compatibilidade UMD/ESM

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** reduzir JavaScript solto na raiz sem perder o runtime legado ou o Vite.
- **O que se planeja fazer:** migrar módulos por grupos para `src/compat/` e destinos canônicos com ordem de scripts/imports preservada.
- **Recursos/arquivos principais envolvidos:** módulos JS da raiz, `src/`, fixture legado, adaptadores ESM, Vite e Playwright.

### [ORG-5] - Organização interna de src

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** substituir agrupamentos transitórios por fronteiras de responsabilidade compreensíveis.
- **O que se planeja fazer:** consolidar app, features, domínio, serviços, plataforma e componentes após mapear o grafo de imports.
- **Recursos/arquivos principais envolvidos:** `src/leaf/`, `src/composite/`, `src/firebase/`, `src/components/`, imports e testes UMD/ESM.

### [ORG-6] - Controlador e estilos extensos

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** reduzir pontos de manutenção arriscados sem mudar semântica observável.
- **O que se planeja fazer:** caracterizar e extrair responsabilidades do controlador e dividir CSS em PRs pequenos preservando hooks, hidratação e cascata.
- **Recursos/arquivos principais envolvidos:** `nutrition-tracker-controller.js`, `app.js`, `nutrition-tracker.jsx`, `src/App.jsx`, `one-ui.css` e testes de caracterização/visuais.

### [ORG-7] - Limpeza e verificação final

- **Status:** não iniciado — **Chat:** Trofia-Principal.
- **Data de início:** não iniciado.
- **Data de conclusão:** não iniciado.
- **Propósito:** retirar resíduos comprovados e encerrar a migração sem perda de trabalho.
- **O que se planeja fazer:** revisar duplicatas, artefatos, refs/branches e worktrees, remover apenas itens comprovadamente dispensáveis e validar web/Android/documentação.
- **Recursos/arquivos principais envolvidos:** Git worktrees/branches, arquivos ignorados/rastreados, `dist`, Pages, Android e documentação operacional.

### [TEST-CI-1] - Evitar repetição de CI por evidência documental em PR técnico

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 12/10/2026.
- **Data de conclusão:** 12/10/2026.
- **Propósito:** reduzir execuções integrais repetidas sem retirar testes do código.
- **O que se planeja fazer:** quando o SHA técnico de um PR já tiver todos os gates aplicáveis verdes, registrar o resultado no corpo do PR e levar métricas e evidências finais aos documentos em PR exclusivamente documental após o merge; repetir CI integral sempre que código, configuração, infraestrutura, base relevante ou resultado exigirem nova prova.
- **Recursos/arquivos principais envolvidos:** `AGENTS.md`, `documentation/PADRAO-DOCUMENTACAO.md`, fluxo de PR, checks do GitHub Actions, resumo e histórico da frente.
- **O que foi feito:** a auditoria somente de leitura identificou o Playwright como custo dominante e os PRs #334/#336 como exemplos de segundo CI pesado disparado por commit final apenas documental. O PR #338 mesclou a regra em `a040787` após preflight `38306747953` verde em 25 s; o preflight da `main` `38307094535` também passou. O tempo do primeiro commit até o merge foi 3 min 33 s, com 25 s de CI leve e 0 s pesado no PR, valores idênticos à descrição. Nenhum teste, workflow ou runtime foi alterado; a economia futura ainda não foi medida.
- **Alinhamento:** 100% do fluxo documental aprovado; impacto de recursos ainda não mensurado.

### [BUG-DISH-DESCRIPTION-BOUNDARY] - Descrição longa de prato não deve virar indisponibilidade genérica

- **Status:** concluído — **Chat:** Trofia-Principal.
- **Data de início:** 31/10/2026.
- **Data de conclusão:** 01/11/2026.
- **Propósito:** evitar que uma estimativa válida de prato seja rejeitada pelo limite de itens da foto.
- **O que se planeja fazer:** reproduzir a rejeição com dados sintéticos e corrigir a restrição comprovada, mantendo a validação de respostas inválidas.
- **Recursos/arquivos principais envolvidos:** `worker/src/structured-estimates.js`, `worker/src/image-meal.js` e testes unitários de estimativas e do Worker.
- **O que foi feito:** o #345 (`f025e47`) separou os limites de prato (24) e foto (12), pediu consolidação de duplicatas e cobriu 13 itens válidos, com CI da main verde (`41259920526`) e fechamento no #346 (`6f796b1`).
- **Alinhamento:** 100% da correção contratual, com impacto positivo e sem atribuir causa exclusiva à ocorrência no Galaxy.

### [BUG-DESCREVER-PRATO-GALAXY] - Aviso de falha no painel Descrever prato

- **Status:** em andamento — **Chat:** Trofia-Bugs.
- **Data de início:** 12/10/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** permitir que o usuário perceba e consiga tratar uma falha sem fechar o painel.
- **O que se planeja fazer:** distinguir falhas de estimativa com segurança e oferecer aviso PT/EN/ES e nova tentativa manual no painel.
- **Recursos/arquivos principais envolvidos:** Worker, `ai-client.js`, `nutrition-tracker-controller.js`, `add-screen.js` e Galaxy.
- **O que foi feito:** o trabalho local permanece pausado no snapshot `682fc77` e a validação física no Galaxy após o #345 continua pendente para descrições complexas e visibilidade do aviso.

### [C08-PRODUCTION-APPCHECK-GATE] - Validação C08 compatível com App Check enforce

- **Status:** concluído, condicionado ao merge deste registro pós-merge — **Chat:** Trofia-Principal.
- **Data de início:** 31/10/2026.
- **Data de conclusão:** 01/11/2026, condicionada ao merge deste registro pós-merge.
- **Propósito:** restaurar a validação controlada dos contratos Gemini em produção sem enfraquecer o App Check enforce.
- **O que se planeja fazer:** trocar o debug token registrado por token curto de App Check, enviá-lo somente no header da execução efêmera, cobrir a configuração do workflow e validar por CI; não alterar Worker, Firebase, IAM, regras ou deploy.
- **Recursos/arquivos principais envolvidos:** `scripts/validate-c08-production.mjs`, `tests/smoke/app-check-ci.js`, workflow `c08-production-validation.yml`, teste unitário e documentação da frente principal.
- **O que foi feito:** o run `41207278187` criou a conta descartável e falhou com `401` no primeiro endpoint porque o workflow não injetava App Check após o enforcement. O segredo e o helper de troca já existem e foram confirmados por leitura sem expor valores. A correção passou a trocar o debug token por token curto e enviá-lo no header efêmero de cada chamada; o run C08 `41233601327` passou em 22 s, e o CI da `main` `41259920526` passou após o merge #345, sem alterar Worker, Firebase, IAM, regras ou deploy.
- **Alinhamento:** 100% da correção de validação; impacto positivo, com enforcement preservado.

## Observações não confirmadas sob acompanhamento

### [AUT-CLOUD-2] - Separação das métricas de CI no relatório semanal

- **Status:** em andamento — **Chat:** Trofia-Automacoes.
- **Data de início:** 20/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** manter o relatório semanal centrado em produto e concentrar métricas de execução no relatório especializado de CI.
- **O que se planeja fazer:** remover minutos e classes de CI do relatório semanal, confirmar a cobertura do relatório dedicado e reduzir a entrada enviada ao modelo para respeitar o limite operacional.
- **Recursos/arquivos principais envolvidos:** `scripts/trofia-cloud-automation.mjs`, workflows cloud, OpenAI Responses API, GitHub Actions e Gmail API.
- **O que foi feito:** o relatório semanal deixou de calcular e apresentar minutos de CI no HTML, texto simples e fontes enviadas ao modelo; o relatório dedicado preserva consumo acumulado, CI leve/pesado, runs, jobs, média, projeção, cotas, excedente, custo simulado e composição por workflow; a documentação de entrada semanal foi limitada a 80.000 caracteres para permanecer abaixo do limite observado da API.
- **Alinhamento:** pendente de validação e merge.

### [INV-RELOAD-SESSAO] - Sessão e loading após reload/troca de idioma

- **Status:** em investigação — **Chat:** Trofia-UIUX.
- **Data de início:** 01/09/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** monitorar uma possível inconsistência de restauração da sessão e do bootstrap após reload durante ciclos PT/EN/ES.
- **O que se planeja fazer:** aguardar recorrência reproduzível e então isolar estado de autenticação, término do loading e consumidores do contrato de leitura, coordenando qualquer correção fora de UI com o chat principal.
- **Recursos/arquivos principais envolvidos:** `tests/smoke/auth.setup.js`, `setAppLanguage`, `pantry-choice-field.visual.spec.js`, `searchable-choice-field.visual.spec.js`, Firebase Auth/App Check, Playwright e CI autenticado.
- **O que foi feito:** além das ocorrências de reload dos runs `33488032008`/`33497924576`, em 17/09/2026 o setup local da CAM-RED-4 ficou em “Processando...” por mais de 20 s; a investigação `INC-AUTH-BOOTSTRAP-20260917` do Principal executou 6/6 logins limpos, três instrumentados, sem request pendente ou erro, não confirmou relação com câmera/App Check e não aplicou correção especulativa. A ocorrência permanece intermitente e exige nova parada se reaparecer.

## Onde aprofundar

- Plano de reorganização estrutural: [`ORG_PLANO_REORGANIZACAO_REPOSITORIO.md`](ORG_PLANO_REORGANIZACAO_REPOSITORIO.md).
- Estado por item: [`ROADMAP.md`](ROADMAP.md).
- Releases: [`VERSIONING.md`](VERSIONING.md).
- Decisões adiadas: [`PENDENCIAS.md`](PENDENCIAS.md).
- Bugs e riscos: [`BUG-INVENTORY.md`](BUG-INVENTORY.md).
- História da frente principal: [`../historico/2026-08-31-principal-arquitetura-ia-dados.md`](../historico/2026-08-31-principal-arquitetura-ia-dados.md).

## Revisão visual Android · RV-00 a RV-35

Plano aprovado de Trofia-UIUX. Ver [critérios por bloco](UI-VISUALS-FATIAMENTO.md) e [matriz](Matriz-blocos.csv).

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

### [RV-01] - Navegação inferior e botão +

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Liberar o conteúdo coberto pelo botão e identificar cada destino por ícone e legenda.
- **O que se planeja fazer:** Recompor a barra com quatro ícones e legendas, seleção, centro e área de gesto. Tirar o + de cima do conteúdo.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html e PNGs dos dois temas.
- **O que foi feito:** A barra de 72 px usa quatro ícones de 20 px, legenda e ação central de 58 px. O botão deixou de herdar a posição fixa global. O menu foi compartilhado entre abas. Duas falhas iniciais de contrato de desktop foram resolvidas incorporando a regra à seção existente. Validação final com 165 testes focados aprovados, 48 combinações móveis em Chromium isolado e checagem de desktop a 1024 px. Centro em 198 px na largura de 396 px. Faltam prova física no Android e validação integrada. Comparativos locais em Auditoria-integral/RV-01. O Capacitor usa dist e o versionCode versionado é 2, inferior ao 31 auditado. Rever a numeração antes de empacotar.

### [RV-02] - Conteúdo próprio de cada aba

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar que um resumo de outra aba desloque o início da tela.
- **O que se planeja fazer:** Isolar o resumo e a saudação do Diário. Definir o início da rolagem em Alimentos, Semana e Métricas sem refazer seus cartões.
- **Recursos/arquivos principais envolvidos:** app-header-navigation.js, nutrition-tracker-controller.js, pantry-screen.js, week-screen.js, metrics-screen.js, one-ui.css, referências DiaryTimeline, FoodsScreen, WeekScreen e MetricsScreen em HTML e PNG nos dois temas.
- **O que foi feito:** No layout móvel, Alimentos, Semana e Métricas abrem com título próprio, sem data, saudação, progresso ou resumo do Diário. O limite inicial passou a coincidir com o de redimensionamento abaixo de 1024 px. Ajuda e configurações permanecem ao lado do título como adaptação funcional. Corrigidos o parâmetro ausente em Métricas e a margem anulada pela cascata na Semana (14 px entre topo e conteúdo). Passaram 222/222 testes focados e 64 cenários no Chromium isolado (4 abas × 2 temas × 8 larguras de 320 a 1024 px), com remontagem, troca, retorno e restauração simulada de rolagem. Regressão RV-01 aprovada nas 48 combinações móveis e em desktop. Comparativos locais em Auditoria-integral/RV-02 com dados sintéticos e área superior simulada de 28 px. A posição de + Novo, o período semanal e os cartões seguem em RV-16, RV-22 e RV-25. Validação integrada pendente, prova física após RV-08.

### [RV-03] - Diário · Cabeçalho e semana

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Tornar inequívoco o dia escolhido e recuperar os sete dias visíveis.
- **O que se planeja fazer:** Título, data, avatar, Hoje, semana antes do resumo, desenho do marcador, cor da letra, número e ponto. Preparar o encaixe do treino no resumo.
- **Recursos/arquivos principais envolvidos:** vendor/inter-latin-wght-normal.woff2, diary-screen.js, app-header-navigation.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html e PNGs 4a e 4b nos dois temas.
- **O que foi feito:** No Diário móvel, a data abre o calendário, Hoje só aparece em outra data e a faixa única antecede o resumo. Setas e gesto navegam sem trocar o registro até o toque. O treino permanece acessível uma vez e a composição do cartão fica em RV-04. Comparação local em Auditoria-integral/RV-03. Android após RV-08, integração autenticada e CI pendentes.

### [RV-04] - Diário · Resumo e treino

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Concentrar o balanço numa só leitura com indicadores alinhados.
- **O que se planeja fazer:** Integrar treino, retirar a saudação duplicada, alinhar os três cartões, unidades e barras. Separar estado histórico e sugestão.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, app-header-navigation.js, nutrition-tracker-controller.js, history-loaders.js, one-ui.css, DiaryTimeline.dc.html e PNGs 4a e 4b nos dois temas.
- **O que foi feito:** Revisados oito apontamentos de 4a e 4b nos dois temas. O resumo móvel reúne treino, proteína, calorias e água sem repetir a saudação. O histórico lê a água da data escolhida. A sugestão só aparece hoje, depois das refeições. Chromium isolado com 288 combinações do resumo e 354/354 testes focados verdes. Android após RV-08.

### [RV-05] - Diário · Água e linha do tempo

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Garantir leitura cronológica e acesso às últimas ações sem sobreposição.
- **O que se planeja fazer:** Gota, saldo, volumes, notas, estado vazio, horários, eixo, refeições e ação de análise. Reservar o acesso ao suplemento.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, history-loaders.js, nutrition-tracker-controller.js, one-ui.css, DiaryTimeline.dc.html, DiaryTimelineV3.dc.html e PNGs claro e escuro.
- **O que foi feito:** Refeições, água e suplementos em ordem de horário no Diário móvel, com detalhes expansíveis, estado vazio, notas e análise. As ações ficam acessíveis no fim da rolagem. Chromium isolado com 336 cenários e 360/360 testes focados verdes. Android após RV-08.

### [RV-06] - Calendário e primeira folha inferior

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir seleção, situação diária e retorno ao dia atual.
- **O que se planeja fazer:** Ajustar moldura, alça, mês, setas, células, indicadores, legenda e Hoje. Validar o comportamento da folha localmente antes de reutilizá-lo.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css, tests/unit/diary-screen.test.js, DiaryTimeline.dc.html e PNGs 03-calendar-month e 04-calendar-jump-to-month.
- **O que foi feito:** Calendário móvel 4c e seletor de mês e ano 4d conferidos nos dois temas. Grade, pontos, legenda, totais, retorno a Hoje e foco validados em Chromium isolado. Passaram 252 verificações de layout e 364/364 testes focados. Android após RV-08.

### [RV-07] - Nutrientes do dia

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Expor o progresso por nutriente e evitar confundir ausência com zero.
- **O que se planeja fazer:** Cabeçalho com data, fechamento independente, agrupamento, barras, subtipos, micronutrientes e explicação de dados ausentes.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, one-ui.css, nutrition-tracker-controller.js, android-back-navigation.js, DiaryTimelineV3.dc.html e PNGs 03-all-nutrients.
- **O que foi feito:** Folha de nutrientes no Diário móvel, com data, fechamento independente, barras, subtipos e distinção entre zero e ausência. Chromium isolado com 252 cenários de layout e 366/366 testes focados verdes. Prova física após RV-08.

### [RV-08] - Dose de suplemento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 17/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Separar tomada, cadastro e análise alimentar.
- **O que se planeja fazer:** Separar registro e cadastro, dose, unidade, hora e última tomada. Reusar só o comportamento já validado da folha.
- **Recursos/arquivos principais envolvidos:** diary-screen.js, nutrition-tracker-controller.js, pantry-screen.js, one-ui.css, android-back-navigation.js, DiaryTimelineV3.dc.html e PNGs 04-log-supplement-dose.
- **O que foi feito:** Folha de doses separada do cadastro, com hora, última tomada, edição da dose, busca em listas longas e unidade UI. Chromium isolado com 336 cenários da folha e 36 do cadastro. Passaram 370 testes focados e 1.636/1.636 unitários em instalação isolada. Próxima revisão no Android antes de RV-09.
- **Prova Android RV-00 a RV-08:** AAB de teste assinada em 17/12/2026 a partir de `89d339c`, versão `0.11.0-beta`, código 32. Teste interno instalado pela Play Store. Prova física em 17/12/2026 com 18 estados em claro e escuro, 36 PNGs distintos e 148 comparações de regiões. Relatório local em UI_visuals/auditoria-device/2026-12-17-v32-RV00-08/Trofia-v32-auditoria-Android.pdf (76 páginas). Configurações restauradas e conferidas. Pendências de revisão incluem avisos na troca de dia, áreas do sistema durante a rolagem, ajuda isolada, detalhes da refeição, água, notas e horário da dose. Comparações parciais identificadas no relatório. Sem alteração do aplicativo. Na data dessa captura, RV-09 ainda não havia começado.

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
- **O que foi feito:** Quatro testes de refeição registram a restauração antes da primeira alteração de dados. Na conta descartável, foram removidos 13 registros sintéticos de refeição e um alimento de teste. A leitura de 10 datas não encontrou resíduos das quatro famílias verificadas.

### [RV-15.34.1] - Falha de abertura e recuperação

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Impedir encerramento do app.
- **O que se planeja fazer:** Proteger abertura nativa e trazer aviso e saídas para a área visível.
- **Recursos/arquivos principais envolvidos:** plugin camera-preview, image-meal-screen.
- **O que foi feito:** O plugin Android rejeita a abertura quando o serviço recusa Camera.open. A recuperação mostra aviso e alternativas sem recentes ou formulário à frente. Compilação Java de depuração aprovada. Contraprova física pendente.

### [RV-15.34.2] - Atalho de foto

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar formulário intermediário.
- **O que se planeja fazer:** Ir ao visor por toque explícito e validar retorno.
- **Recursos/arquivos principais envolvidos:** Diário, controlador e câmera.
- **O que foi feito:** O atalho de foto solicita o visor diretamente quando o adaptador nativo está disponível. O navegador apresenta as opções de foto e galeria sem abrir automaticamente o seletor de arquivos.

### [RV-15.34.3] - Revisão e acabamento

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 18/12/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** contabilizado no #368 em RV-35.11.
- **Minutos de CI:** incluídos no total do #368 em RV-35.11, sem soma por etapa.
- **Propósito:** Evitar caminhos de edição divergentes.
- **O que se planeja fazer:** Conferir porção individual e lote, quantidade, espaços e ações nos dois temas.
- **Recursos/arquivos principais envolvidos:** add-screen, meal-result-sheet, Diário e referências.
- **O que foi feito:** A bandeja usa o teclado de quantidade compartilhado e preserva destino, horário, avaliação e modelo. No Diário móvel, várias notas passam a exibir contagem e botões individuais. Uma nota mantém o painel detalhado.
- **Segunda rodada local de 18/12/2026.** A revisão de um alimento exibe porção ajustável e quatro indicadores. O lote mantém edição por item. Retirar o último alimento preserva cabeçalho e retorno à busca. Ajustados nomes e ações das refeições salvas, espaço para energia no Diário, setas e rótulos do menu, fundo da descrição e prioridade do leitor na entrada por código. Mantidos horário, destino, modelo e digitação manual.
- **Validação local.** Chromium móvel e desktop nos temas claro e escuro, 48 cenários de revisão individual e lote e 24 de revisão vazia em PT/EN/ES. Recorte Vite autenticado com 11 aprovações incluindo preparação, lock e quatro portas liberados. O ajuste posterior do cabeçalho vazio foi conferido no Chromium e nos unitários. Total de 1.678/1.678 unitários e preflight sem avisos. Sem publicação. A contraprova no aparelho pertence ao RV-15.34.4.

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
- **O que foi feito:** estrutura móvel com título, contagens, Novo, lupa, leitor, quatro abas e filtros. Desktop D3 com resumo, navegação, barra de ações e colunas de prévias reais. Preservados tutorial, configurações e acesso às quatro abas. O filtro oculto deixa de restringir a busca e volta selecionado ao limpar.
- **Validação local:** 120 combinações no Chromium com componentes reais e dados simulados em PT, EN e ES, temas claro e escuro, fontes de 16 e 20 px. Mais 24 verificações de busca com filtro oculto. 1.684/1.684 unitários, build Vite de 852 módulos e allowlist de 16 arquivos, preflight sem avisos. Sem execução autenticada, publicação ou validação física nesta etapa.

### [RV-17] - Alimentos · Lista e favoritos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 19/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Recuperar densidade e separar consulta de edição destrutiva.
- **O que se planeja fazer:** Densidade, estrela, macros, expansão, porção, estado vazio e separação das ações destrutivas. Validar o registro e a opção de desfazer, com comparação no Chromium móvel e desktop nos temas claro e escuro.
- **Recursos/arquivos principais envolvidos:** pantry-screen.js, nutrition-tracker-controller.js, one-ui.css, FoodsScreen.dc.html, FLOW.md, PNGs dos dois temas e D3 desktop.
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
- **Registro local (20/12/2026):** Decisão do usuário para RV-22 a RV-24. Mostrar sete dias anteriores e hoje parcial em oito colunas. Saldo, médias e cumprimento usam apenas os sete anteriores com registro. Hoje entra após a mudança de data. Manter as barras, com 45% de opacidade para hoje. Validar também a virada de dia.
- **O que foi feito:** Semana móvel e desktop nos temas claro e escuro. Saldo e metas verificados na troca de data por dados simulados. Acesso a ontem pelo gráfico e persistência de refeição conferidos no Vite autenticado.

### [RV-23] - Semana · Gráficos

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Distinguir falta de registro, zero e progresso parcial.
- **O que se planeja fazer:** Barras, metas, cores, iniciais, médias e espaço para o quadro seguinte.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Registro local (20/12/2026):** Oito colunas conforme decisão do usuário. Leitura de água junto ao histórico da semana e preferência local por usuário, sem mudança das regras remotas.
- **O que foi feito:** Barras, seletor, metas, água, detalhe diário, seleção vazia e parcial. Testes UMD e ESM distinguem ausência e zero. A preferência de gráficos é local por conta neste navegador.

### [RV-24] - Semana · Comparações e refeições

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Permitir comparar tipos de dia e contribuição das refeições.
- **O que se planeja fazer:** Treino e descanso, participação por refeição e ação de análise no fim da rolagem.
- **Recursos/arquivos principais envolvidos:** week-screen.js, one-ui.css, WeekScreen.dc.html e PNGs dos dois temas.
- **Registro local (20/12/2026):** Treino e descanso somente em dias fechados, médias de refeições de 30 dias e análise conjunta. Gráficos validados em Chromium nas larguras 360, 384, 396 e 1280 nos dois temas.
- **O que foi feito:** Comparação de treino, descanso e semana mista. Médias de refeições e nota combinada com respostas simuladas, inclusive falha ao atualizar. Revisão em Chromium a 360, 384, 396 e 1280 px em ambos os temas. Prova física e análise externa não realizadas nesta etapa.

### [RV-25] - Métricas · Progresso

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Exibir evolução e entrada de peso sem competir com o resumo diário.
- **O que se planeja fazer:** Completar o topo do bloco 02, peso, progresso, ação de pesagem, indicadores e períodos do gráfico.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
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
- **O que foi feito:** Cartão de previsão em PT, EN e ES com meta semanal assinada, déficit, superávit, tendência, aderência e ajuda expansível. Estimativa pelo peso restante, sem prazo inventado se não houver tendência compatível. Manutenção sem meta semanal nem aderência. Sem dias completos, orientação para registrar. Escala limitada visualmente a 150% com valor real preservado. A faixa de 80–120% segue FLOW.md e começa a 53,33% da largura, corrigindo o início a 66,7% do protótipo.
- **Validação local (20/12/2026):** Preflight sem avisos e 1.727 unitários aprovados, zero falhas ou pulos. Referências 03 e 04 de trofia-metrics-journey. Chromium isolado com dados sintéticos, 126 capturas em RV-27 nos temas claro e escuro, 320, 360, 384, 396, 768, 1024 e 1280 px. Ajuda fechada e aberta, 0%, 84%, 175%, manutenção, sem dias, pesagem única, ganho e meta atingida. A 396 px, cartão 368 × 295 ou 368 × 521, botão 32, células 164 × 53 e barra 336 × 8. Ajuda começa 1 px acima do PNG. Corrigida quebra da unidade a 320 px. Desktop adaptado sem PNG próprio, cartão de 992 px a 1280. Sem prova física, CI ou publicação desta etapa.

### [RV-28] - Métricas · Histórico e relatórios

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Dar acesso cronológico a medidas e identificar indisponibilidade.
- **O que se planeja fazer:** Sequência, lista completa, datas, variações, expansão e indisponibilidade dos relatórios.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, body-metrics-charts.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **O que foi feito:** Cartão com cinco registros recentes, comparação com o anterior por direção da meta, medidas ou IMC, lista expansível e lotes de 30 acima de 60. A linha abre edição. Relatórios desativados ficam indisponíveis e os ativos usam o callback existente.
- **Validação local (20/12/2026):** 1.730 unitários aprovados. Referências 05 e 06, 84 capturas sintéticas no Chromium, 320 a 1280 px em sete larguras, PT/EN/ES e dois temas. Conferidas listas de 0, 1, 26 e 95 registros, expansão, retorno, abertura do registro e relatórios. Ajustados divisores curvos, tipografia e margem desktop. A 396 px, histórico de 368 × 366, linhas de 56, botão de 48 e relatórios em inglês de 368 × 90. Desktop de 1280 px com cartão de 992. Edição em painel e exclusão protegida no RV-30.

### [RV-29] - Pesagem · Inclusão e erro

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Preservar rascunho e validar o campo certo antes de salvar.
- **O que se planeja fazer:** Data, rascunho, peso, teclado, unidade, valor anterior e ação de salvar. Reutilizar somente a grade validada em 12.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
- **O que foi feito:** Painel de pesagem com seletor de data, quatro campos e grade numérica compartilhada em modo de rascunho. A seleção de campo não grava. O peso válido é obrigatório. A inclusão usa apenas o registro da mesma data para preservar medidas, evitando copiar valores de outro dia.
- **Validação local (20/12/2026):** 168 capturas em Chromium nos dois temas, sete larguras e PT/EN/ES, referências 07–10. A 396 px, quatro campos de 58, teclado e ação de 50. Corrigidos o reinício do buffer a cada dígito e a cor transitória da ação desabilitada. Testados zero, 77,8, troca de campo, gordura 75%, fechamento e confirmação sem envio. Callback simulado, sem dados reais.

### [RV-30] - Pesagem · Medidas e edição

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 20/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** Evitar sobrescrever medidas ou excluir o registro errado.
- **O que se planeja fazer:** Medidas opcionais, altura existente, edição histórica, cancelar, salvar e exclusão protegida.
- **Recursos/arquivos principais envolvidos:** metrics-screen.js, temporal-field.js, one-ui.css, MetricsScreen.dc.html e PNGs dos dois temas.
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

### [CI-OPT-UI] - Preparação dos campos em dois temas

- **Status:** em andamento — **Chat:** Trofia-UIUX.
- **Data de início:** 22/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar uma recarga redundante na preparação visual dos campos sem perder validações.
- **O que se planeja fazer:** comparar a preparação original e a combinada em NumericField, TemporalField e Métricas, conferir localmente as duas sequências e depois medir com autenticação em janela coordenada. Integração e CI integral pendentes.
- **Recursos/arquivos principais envolvidos:** três specs de campos, Playwright, Chromium e preparação local de idioma e tema.
- **O que foi feito:** piloto local opcional em quatro cenários. No Chromium com página simulada, 36 recargas na preparação original e 28 na combinada somando duas larguras. Sem medição de tempo autenticado e sem ativação na CI. Ver [protocolo](CI_OPT_UI_CAMPOS.md).
- **Dupla conferência de 22/12:** listas de 221 casos idênticas entre base e piloto em cada configuração, segunda simulação de 36 para 28 recargas e inventário estático de 28 specs em CI_OPT_UI_CAMPOS.md. Ainda faltam comparação autenticada, medição de tempo e integração coordenada.

### [CI-OPT-UNICA] - Uma matriz por conteúdo integrado

28/12/2026 — #406 integrado em 1b174ef às 12:35:22 UTC. SHA 5dd5d43 sobre 4495c87: preflight 52281414193 verde em 29 s e CI 52281414168 verde na primeira tentativa em 1 h 25 min 50 s. Checkout 34fb068, árvore be5f178. Legado 211 aprovados e 10 pulos (36,1 min), Vite 221/221 (45,7 min), CSP e integral verdes. Sem prova de ganho por reuso ou recuperação autenticada. Árvore da main idêntica à testada. Main 52296159127 verde na primeira tentativa em 1 h 25 min 30 s: legado 211 aprovados e 10 pulos (35,6 min), Vite 221/221 (45,2 min), CSP e integral verdes. Preflight 52296159147 verde em 22 s e advisory 52310418556 verde. Sem dispensa de integral para alteração da própria CI. Pages 52310418616 verde. E8: o agendamento 52287715894 em 4495c87 disparou, mas o plano emitiu Review full CI history e não iniciou a integral; não comprova a decisão de cadência.

- 28/12/2026 — Complemento B5/E5 após #405 (4495c87, preflight main 52281030857 verde). Sessão Vite via SDK e legado via campos REST na origem própria, rejeitando identidade duplicada ou divergente antes da concorrência. Repetição limitada à primeira espera de sessão em RV-36 e dois fluxos de medições, antes das mutações. Prazo global esgotado ou timeout sem causa confirmada: repetir para diagnóstico, não aprovar automaticamente. Timeout específico do waitForFunction só recuperável com evidência exclusiva 502/503/504 do Firestore no bootstrap, sem erro crítico. Preservados limite de quatro, autorização única, restauração e bloqueio de falhas funcionais. Provas sintéticas não substituem recuperação remota ou comparação A/B. Reversão: remover chamadas initialSession e manter piloto desligado.

- **Diagnóstico B5:** recusa de repetição sem permissão agora aponta para a falha original no candidato local. Sem novo retry nem mudança de limite.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** evitar repetir uma integral comprovada, inclusive em C26-B.
- **O que se planeja fazer:** validar equivalência no ready e no merge, medir tempo, ampliar paralelismo sob isolamento comprovado, reduzir duplicações onde houver equivalência e integrar.
- **Recursos/arquivos principais envolvidos:** ci.yml, ci-main-integration, ci-merge-evidence, seleção e provas Playwright, testes de contrato.
- **O que foi feito:** seleção, verificação de integral no ready e na main, duração anterior e ensaio manual da matriz em paralelo integrados. 1.943 unitários locais sem pulos. Medição real e promoção pendentes; 47/53.
- **Ensaio integral:** descoberta offline confirmou que --no-deps isolado ainda selecionava auth-setup. Projetos explícitos: 110 desktop e 110 mobile em cada ambiente após preparação separada, sem segundo login.

### [CI-OPT-B5-SESSION] - Recuperação seletiva antes de alterações de dados

- **Integração:** #408 em 9aabfff às 15:46:28 UTC de 28/12/2026. SHA bb39102 sobre a37d0cb: preflight 52313267418 verde em 27 s e CI 52313267359 verde na primeira tentativa em 1 h 27 min 27 s. Checkout 45496a5, árvore 4f399a6. Legado 211 aprovados e 10 pulos (35,1 min), Vite 221/221 (47,1 min), CSP e integral verdes. Controle remoto de sessão aprovado; ensaio entre processos 219 preservados e 2 repetidos sem aprovação por soma. Sem falha real recuperada nesta execução. Árvore da main idêntica à testada. Main 52329404208 verde na primeira tentativa em 1 h 30 min 36 s (legado 211 aprovados e 10 pulos em 34,8 min, Vite 221/221 em 51,4 min, CSP e integral verdes). Preflight 52329404180 verde em 30 s. CI_OPT_INTEGRATION_FALLBACK scope: mudança na infraestrutura. Comparação dos artefatos e jobs: 221 IDs pareados, 211 limpos em comum e dez pulos modulares conferidos. Dos 94 candidatos com posições de asserção coincidentes, 32 diretos e 62 indiretos, 969.202 ms acumulados no legado; não é economia medida. B5 permanece em observação. Pages 52345709857 e advisory 52345709961 verdes. O advisory informou pr-legacy-log-read (unknown): sem prova remota de equivalência.


- **E5, 28/12/2026:** Ensaio 52310620107 em 1b174ef: as duas preparações e a verificação de identidades passaram, Vite 4/4; no legado serial 4/4 falharam em 90 s por caso ao clicar em Metas com um div interceptando eventos. Sem etapa paralela, sem CI_OPT_AB ou medição válida. openTab (nutrition-tracker-controller.js) agenda o tutorial após leitura assíncrona + 120 ms e tutorial-overlay.js cria um bloqueador. Mecanismo reproduzido offline, sem prova de que era a camada remota. Handler restrito a metrics-choice-field: dispensar apenas tutorial visível pelo botão exato PT/EN/ES, sem forçar Metas, ignorar camada desconhecida ou mudar limites. scripts/ci-metrics-first-visit.cjs: 10/10 controles offline em 390/1280, inclusive bloqueio desconhecido preservado. Descoberta em cada ambiente: 4 casos + setup. Rastreado consumo em ci-auth-benchmark, ci-auth-lanes, ci-field-batch, ci-impact e helpers. Sem mudança no aplicativo. Repetir piloto curto após integração; E5 aberto.

- **Complemento E8 (28/12):** após #407 (a37d0cb), conferidos schedule, decide, partialRetry, ci-cadence, consumidores do workflow e testes. O cron 52287715894 em 4495c87 avisou revisão. A reanálise com dados de 52252729457 e 52215116448 disponíveis após o evento devolveu recent, sem isolar a causa original. CI_OPT_PERIODIC agora distingue fase e exceção sem registrar dados da API, mantendo revisão em erro. Sem mudar cadência ou permissões. 1.948 unitários verdes, 187 focados. E8 pendente de prova remota.

- **28/12/2026:** base sincronizada com #406 (1b174ef) em 3d8fe14. Controle remoto preparado no job legado da integral de PRs que alterem o contrato, antes da sessão real e sem segredos do aplicativo. O diff acumulado seleciona os ensaios de 219+2 e a contraprova entre processos, sem acréscimo na main ou em PRs alheios ao contrato. Erro de controle bloqueia a integral. Busca por session_contract, steps.chromium, steps.smoke e consumidores de nomes dos jobs. 1.947 unitários, incluindo 186 focados, verdes. Não comprova recuperação em conta autenticada.

- **Status:** em andamento — **Chat:** Trofia-Principal.
- **Data de início:** 28/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** recuperar falhas isoladas da sessão inicial na integral, preservando casos limpos sem misturar aprovações.
- **O que se planeja fazer:** acompanhar uma recuperação real e confirmar isolamento, evidência e duração. Não declarar B5 encerrado por simulação.
- **Recursos/arquivos principais envolvidos:** auth-retry.cjs, app-check-fixture.js, authenticated-flows, ci-session-resume, ci-retry-local e controles offline.
- **O que foi feito:** o reporter confere prazo dinâmico, assinatura, primeira página, erros e encerramento da fixture. Uma repetição por caso, até quatro por job. Chromium offline: 219 limpos + 2 recuperados (flaky), 0 inesperados. Erro 403 simulado, limpeza, asserção e segunda falha continuaram bloqueantes. 1.946 unitários verdes, 185 focados na primeira etapa. Prova separada em processos Playwright: 219 preservados, 2 repetidos, sem aprovação. Sem alteração do produto.

### CI-OPT-E5-ISOLAMENTO - Aptidão e restauração das duas contas

- **Status:** em andamento — **Chat:** Trofia-QA.
- **Data de início:** 29/12/2026.
- **Data de conclusão:** não concluído.
- **Propósito:** impedir escrita do piloto sem prova de isolamento e restauração das duas contas.
- **O que se planeja fazer:** investigar 52347965376, implementar bloqueio e verificação antes e depois do piloto, testar sinteticamente e propor distribuição entre PRs ao Principal. Sem ativação ou acesso real.
- **Recursos/arquivos principais envolvidos:** scripts/ci-auth-lanes.cjs, scripts/ci-auth-benchmark.cjs, testes unitários, CI_OPT_POLITICAS.md e histórico QA.
- **O que foi feito:** diagnóstico, leitor local de provas assinadas e retorno serial em ci-focused.js com 71 testes sintéticos verdes. Piloto inativo, sem emissor nem prova real da restauração. Integração e gates pendentes. Ver [histórico QA](../historico/2026-12-29-trofia-qa.md).
- **Complemento aprovado em 29/12/2026:** preparar leitor real de evidência independente com referência confiável, preservar execução serial primária quando faltar prova antes do início e recusar benchmark explícito. Em andamento, apenas testes sintéticos, sem alterar workflows.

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
