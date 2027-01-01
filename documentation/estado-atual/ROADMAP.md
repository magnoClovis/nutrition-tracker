> **Cópia documental — conteúdo misto.** Fonte: `/ROADMAP.md`, sincronizada nesta atualização documental em 01/01/2027. Itens marcados como **Concluído** já estão implementados; itens **Parcial** podem estar em andamento ou conservar trabalho residual; itens **Não iniciado** e todo o grupo B não concluído são planejamento. O original da raiz continua sendo a fonte operacional.

# Roadmap consolidado do Trofia

Base histórica de 25/09/2026. Decisão de 20/12/2026: a primeira versão pública será 100% gratuita, sem cartão, assinatura ou conversão automática. A gratuidade não implica uso ilimitado de IA. Este documento reúne os itens C01–C30 e N01–N09 em uma única sequência de 39 posições. A ordem considera o estado real da `main`, dependências técnicas e recomendadas, segurança, conformidade, complexidade e participação externa necessária.

Os itens concluídos permanecem no início como registro histórico. C24 aparece entre os concluídos porque foi implementado fora da ordem anterior por decisão explícita do responsável. C22, C23 e C28 também estão concluídos e formam o checkpoint operacional `0.10.0-beta`.

A sequência está dividida em dois grupos: **A — indispensável para lançamento público**, que reúne os gates de segurança, estabilidade, responsabilidade nutricional e manutenção que devem fechar antes da abertura ao público geral; e **B — pode ser lançado depois**, que reúne funcionalidades e expansões desejáveis, mas não bloqueantes para um lançamento seguro. A ordem numérica continua única entre os dois grupos.

## Engenharia de desenvolvimento — 29/12/2026

Frente transversal, sem renumerar as 39 posições. A [organização em nove frentes](ORGANIZACAO_DESENVOLVIMENTO.md) separa coordenação, produto e integrações. Restam duas transferências de ambiente. O trabalho de QA prioriza verificações independentes em paralelo e reuso comprovado; a [política de CI](CI_OPT_POLITICAS.md) distingue o piloto local da operação validada.

Android e Web mantêm prioridade. Nativo pode estudar a portabilidade para iOS em paralelo; a implementação da C12 continua no grupo B após C15. Segurança e Monetização atuam sob demanda, sem antecipar alterações externas ou cobrança.

## Wear OS — planejamento complementar de 01/01/2027

O [roteiro do relógio](WEAR_OS_ROADMAP.md) organiza W01–W10 em uma sequência própria, sem alterar as 39 posições nem condicionar o lançamento Android/Web. Primeiro fluxo: registrar água offline e desfazer. Ações em lembretes dependem de C26-B e integrações de saúde de C18; C12 e C27 não são pré-requisitos para hidratação. Apenas a documentação foi autorizada. Ver [estado por etapa](WEAR_OS_STATUS.md).

## Gate concluído — G01

> **G01 — Backup restaurado sobrescrito silenciosamente por autosave pendente no mobile**
>
> **Status:** Concluído.
>
> **Origem:** run autenticado do PR #80.
>
> **Resolução:** PR #82, com suspensão dos autosaves durante a restauração e reidratação segura; round-trip autenticado estabilizado no PR #88 e fixture histórica isolada no PR #93.
>
> **Resultado:** o backup restaurado não é mais sobrescrito por estado pendente. C05 e C07 foram fechados após execução autenticada integralmente verde.

G01 continua fora da numeração porque é um defeito resolvido, não uma entrega de produto. Ele não bloqueia mais C05 ou N05.

## Fases sugeridas

As fases acrescentam uma camada de planejamento sobre a sequência. Elas não transformam uma fase em uma única versão ou em um único PR.

| Fase | Posições | Objetivo | Sugestão de PRs/fatias |
|---|---:|---|---|
| Fase 0 — Fundação entregue | 1–10 | Registrar bases, gates e C24 já concluídos. | Nenhum PR novo; os itens permanecem como referência histórica. |
| Fase 1 — Integridade e lançamento gratuito | 11–17 | Concluir segurança, notificações locais, documentação e validação pública. | C14 e C26-A/B precedem C16. C25 fecha o grupo A. |
| Pós-lançamento — Monetização | 18 | Avaliar a oferta Premium depois da estreia gratuita. | C30-A–E, com aprovação comercial e técnica própria. |
| Fase 2 — Comunicação e motor nutricional Beta | 19–23 | Entregar voz e porções e preservar score, avaliação e prompts já concluídos como recursos Beta. | N01 próprio; C20/C19/C08 preservam sua ordem histórica; C21 depende de C20. |
| Fase 3 — Entradas e serviços | 24–30 | Reaproveitar C24 em correção assistida e rótulos e preparar comunicação, feedback, relatórios e compartilhamento. | C29 em contrato seguro e integração no editor; N03 pode reutilizar seu padrão de correção; N09 e C17 separados; C13 próprio; C10 pode exigir várias fatias; N07 somente após C10. |
| Fase 4 — Dados e inteligência adaptativa | 31–32 | Ampliar a base nutricional e recalibrar metas com histórico confiável. | N02 em fonte/licença, normalização, cache e integração; N05 em cálculo, UX e validação longitudinal. |
| Fase 5 — Arquitetura, widgets, receitas e planejamento | 33–36 | Consolidar manutenibilidade antes de novos domínios e componentes nativos mais acoplados. | C15 em vários PRs pequenos; C27 entrega apenas o widget de atalho; N04 e N06 permanecem faseados. |
| Fase 6 — Plataformas, saúde e atividade | 37–39 | Expandir para iOS e integrações de saúde antes de ligar exercícios às metas. | C12 e C18 separados por plataforma; N08 somente após N05 e C18. |

> **Aviso de planejamento:** as fases e sugestões de PRs/fatias são apenas uma estrutura de planejamento. A divisão real continua sendo decidida item a item, durante a Tarefa 0 correspondente, considerando a auditoria do código, os riscos, as dependências e os critérios de validação.

## Sequência única de implementação

| Posição | ID | Item | Estado atual | Motivo da posição |
|---:|:---:|---|---|---|
| 1 | C02 | Higiene de secrets | Concluído | Base de segurança entregue e preservada. |
| 2 | C03 | Startup seguro e loading estável | Concluído | Fundação de inicialização entregue. |
| 3 | C04 | Preflight/release check integrado ao CI | Concluído | Gate automatizado sustenta as entregas seguintes. |
| 4 | C11 | Layout mobile de Métricas | Concluído | Ajuste mobile entregue e mantido. |
| 5 | C09 | Backend gerenciado de IA | Concluído | Worker Gemini entregue no PR #79 e ampliado para multimodal em C24. |
| 6 | C01 | Textos, datas, mojibake e bugs visuais do escopo aprovado | Concluído | Encoding, datas civis e virada reativa da meia-noite concluídos nos PRs #83–#85. D03, D05 e D10 permanecem itens separados. |
| 7 | C06 | Política pública de privacidade e exclusão | Concluído | Política trilíngue publicada nos PRs #86–#87 e atualizada para fotos no PR #95; Data Safety e região do Firestore confirmados. |
| 8 | C05 | Backup seguro e round-trip real | Concluído | G01 corrigido no PR #82; round-trip autenticado estabilizado nos PRs #88 e #93. |
| 9 | C07 | Testes autenticados e CI verde | Concluído | Suite autenticada estabilizada no PR #88 e mantida verde nas entregas posteriores. |
| 10 | C24 | Reconhecimento de refeição por imagem | Concluído fora de ordem | Priorizado explicitamente; PRs #89–#97 cobrem contrato, Worker, captura, revisão, persistência, compliance, validação física e navegação real. |
| 11 | C22 | Exclusão completa e idempotente da conta | Concluído | Saga administrativa idempotente, App Check, fila/reconciliação e validação destrutiva em produção concluídas nos PRs #99–#106. |
| 12 | C23 | Corte da migração legada e fechamento das rules | Concluído | Inventário e migração administrativos, corte do cliente, observação de 7 dias, export de segurança, exclusão verificada e fechamento definitivo das rules concluídos nos PRs #107–#111. |
| 13 | C28 | Arquitetura offline-first e cache local | Concluído | SDK modular, App Check, cache persistente, lifecycle, loaders cache-first, escrita offline, granularização do A09, backup e rollout concluídos nos PRs #113–#124; fecha o checkpoint `0.10.0-beta` com C22 e C23. |
| 14 | C14 | Revisão geral de segurança | Parcial — indispensável | Consolida autenticação, exclusão, rules, Worker e superfícies nativas sobre a arquitetura estabilizada por C28. C14-H: provas privadas parciais, integração técnica e matriz remota pendentes. |
| 15 | C26 | Sistema de notificações | Parcial — indispensável no escopo C26-A/B | Toast seguro e lembretes locais foram promovidos ao pré-lançamento por decisão explícita; C26-C (push/backend) permanece pós-lançamento. |
| 16 | C16 | Documentação técnica e de manutenção | Parcial — indispensável | Consolidar arquitetura, segurança, notificações, cotas de IA e operação da versão gratuita. |
| 17 | C25 | Gate da versão pública gratuita | Parcial — indispensável | Exigir C14, C26-A/B e C16, cadastro recuperável, isolamento, restauração, Android real e comportamento seguro ao atingir cotas. |
| 18 | C30 | Assinaturas, cobranças e direitos de acesso | Não iniciado — pós-lançamento | Revisar a viabilidade da oferta cerca de 30 dias após a abertura pública efetiva. Não bloqueia C25. |
| 19 | N01 | Registro por voz | Não iniciado — pós-lançamento | Reutiliza C09 e o pipeline de descrição; baixa/média complexidade. |
| 20 | C20 | Fechar e calibrar motor de pontuação 0–5 | **Concluído** — PRs #129, #131, #132, #134 e C20-E | Motor `meal-score-v2` calibrado, integrado e validado em PT/EN/ES; base estabilizada para C19 e C21. |
| 21 | C19 | Concluir avaliação de refeição e aceite UX | **Concluído** — PRs #137, #139, #140, #142 e C19-E | Avaliação opcional estabilizada nos fluxos manual e por foto; snapshots aceitos têm integridade conservadora, aparecem agrupados no Diário e foram validados em PT/EN/ES, desktop/mobile e legado/Vite. |
| 22 | C08 | Revisar prompts e critérios nutricionais da IA | **Concluído** — PRs #147, #149, #151, #152, #165 e C08-F | As sete superfícies compartilham critérios canônicos, contratos versionados, validação fail-closed, minimização de dados e matriz final PT/EN/ES contra fixtures e Gemini real. |
| 23 | C21 | Porções fracionadas no GA | Não iniciado — pós-lançamento | Depende de C20 e de passos unitários coerentes. |
| 24 | C29 | Reclassificação assistida de alimento reconhecido por foto | Não iniciado — pós-lançamento | Depende de C24 e C08 concluídos e do App Check obrigatório fechado em C14-C; cria um padrão de correção visual reutilizável por N03 sem reabrir C24. |
| 25 | N03 | Leitura de rótulo nutricional por foto | Não iniciado — pós-lançamento | Pode reutilizar captura, pré-processamento, Worker multimodal e revisão criados em C24, além do padrão corretivo planejado em C29. |
| 26 | N09 | Jejum intermitente | Não iniciado — pós-lançamento | Sem dependência bloqueante; complexidade média. Futuramente informa C26 sobre lembretes a suprimir durante o jejum. |
| 27 | C17 | E-mails automáticos por idioma | Parcial — pós-lançamento | Pode reutilizar preferências, idioma, consentimento e horários definidos em C26, embora notificações locais não dependam de e-mail. |
| 28 | C13 | Feedback nativo com anexos | Não iniciado — pós-lançamento | C06 está concluído; permanece depois de C22 por envolver novos dados e anexos. |
| 29 | C10 | Relatórios Python/HTTPS em produção | Parcial — pós-lançamento | Exige infraestrutura e operação documentadas; prepara N07. |
| 30 | N07 | Compartilhamento profissional mínimo | Não iniciado — pós-lançamento | Depende de C10; C06 já está satisfeita. |
| 31 | N02 | Banco nutricional mais profundo | Não iniciado — pós-lançamento | Exige fonte/licença, normalização, cache e integração; aprimorará C24 e N03 sem reabrir suas primeiras versões. |
| 32 | N05 | Recalibração dinâmica do gasto calórico | Não iniciado — pós-lançamento | G01, C01 e C05 já estão concluídos; resta modelagem, UX e validação longitudinal. |
| 33 | C15 | Refatoração, modularização e limpeza do legado | Parcial — pós-lançamento | C28 já estabilizou a arquitetura de dados, mas a limpeza é uma entrega de manutenibilidade extensa e não bloqueia um lançamento público seguro. Permanece antes de C27, N04, N06, C12, C18 e N08. |
| 34 | C27 | Widgets de tela inicial | Não iniciado — pós-lançamento | O escopo atual entrega apenas a versão A, widget de atalho. A versão funcional depende da consolidação concluída em C15 e do contrato de reagendamento de C26. |
| 35 | N04 | Sistema de receitas | Não iniciado — pós-lançamento | Depende de N02, C21 e da consolidação de C15. |
| 36 | N06 | Planejamento alimentar e lista de compras | Não iniciado — pós-lançamento | Depende do sistema de receitas N04. |
| 37 | C12 | Aplicativo iOS via Capacitor | Parcial — pós-lançamento | A base Capacitor está madura no Android; iOS permanece após C15 por exigir nova plataforma, assinatura e publicação. |
| 38 | C18 | Health Connect, HealthKit e Samsung Health | Não iniciado — pós-lançamento | HealthKit depende de C12; integrações devem evitar fontes duplicadas. |
| 39 | N08 | Exercícios, rotinas e hábitos | Não iniciado — pós-lançamento | Depende de N05 e C18 para não duplicar gasto vindo de atividade declarada, sensores e integrações. |

## C23 — Fechamento concluído e compatibilidade preservada

O corte do armazenamento legado foi concluído administrativamente, sem depender do login dos usuários. O inventário paginado e fail-closed classificou todos os documentos; 54 documentos legados foram copiados ou mesclados e tiveram seus destinos canônicos verificados individualmente. Depois da janela de observação de 7 dias, um export gerenciado completo foi confirmado antes da exclusão transacional desses mesmos 54 documentos. A verificação final encontrou zero documentos legados, e as rules de produção passaram a negar leitura e escrita nos caminhos antigos.

O export de segurança está em `gs://trofia-firestore-exports-128834310181/c23-before-legacy-delete-20260827T163200Z`. O bucket dedicado fica em Madrid (`EUROPE-SOUTHWEST1`) e possui lifecycle de exclusão automática para objetos com 90 dias.

A compatibilidade necessária permanece deliberadamente isolada dos caminhos ativos:

- novos backups exportam somente as seções canônicas `root` e `data`;
- a importação continua aceitando backups históricos em formato plano e backups versionados que contenham a seção `legacy`, promovendo seu conteúdo aos destinos canônicos;
- a exclusão administrativa do C22 continua procurando, removendo e verificando documentos órfãos no padrão legado `nutrition/{uid}_*`, como defesa para contas ou resíduos fora do inventário conhecido;
- essas garantias não reabrem leitura, escrita, migração automática nem exclusão legada pelo cliente.

## C15 — Decisões já aprovadas para o futuro

C15 permanece no grupo B e não deve ser iniciado por inferência. Quando sua Tarefa 0 de implementação for retomada, duas decisões de encerramento já estão aprovadas:

1. a suíte legado — loader clássico e matriz visual legado/Vite — será aposentada definitivamente assim que o cutover do C15 fechar; ela não continuará como referência congelada depois disso;
2. a importação retrocompatível de backups antigos será mantida por duas versões públicas após o fechamento do C15 e então removida em uma mudança explicitamente anunciada e testada.

Até o cutover final do C15, ambos continuam ativos para proteger a paridade observável e a recuperação de dados históricos.

## C26 — Escopo aprovado de notificações

### C26-A — Toast interno

Primeira entrega, de baixa complexidade:

- respeitar a safe area do notch/barra de status;
- revisar posição e animação do toast de conquista;
- aumentar o volume do som dentro de limite seguro e respeitando o volume do dispositivo;
- usar `@capacitor/haptics` para vibração nativa no Android, com fallback silencioso onde não houver suporte;
- preservar a fila atual de conquistas e o comportamento web.

### C26-B — Lembretes locais

**Posição em 21/12/2026:** A auditoria #328 entrou na main (`e17c5e7`). O #329 (`a523181`) contém lembretes Android opcionais; o candidato local `a7f019c` integra `2e30fcf`. Não está na main. Faltam CI do candidato integrado e prova física.

Segunda entrega, de complexidade média/alta, usando `@capacitor/local-notifications` e sem servidor:

- consentimento explícito e preferências por tipo de lembrete;
- período ativo e janela silenciosa;
- lembrete de água distribuído conforme déficit, meta e horário restante;
- mensagem motivacional no início do dia;
- check-ins de meio e fim do dia com o último progresso conhecido;
- cancelamento e reagendamento quando água, meta, idioma, fuso ou preferências mudarem;
- abertura da área correta do app ao tocar na notificação;
- preferência por agendamento inexato para não exigir alarmes exatos em lembretes não críticos.

### C26-C — Push/backend adiado

Push remoto, FCM, tokens por dispositivo e agendamento em servidor não fazem parte do MVP. Essa fase fica deliberadamente adiada até a validação de C26-B. Se retomada, exige nova Tarefa 0 para infraestrutura, consentimento, política de privacidade, Data Safety, retenção/exclusão de tokens e relação com C17.

## C30 — Assinaturas, cobranças e direitos de acesso

C30 formaliza a monetização do Trofia após o lançamento público gratuito. A referência de 30 dias é um objetivo, não uma data de cobrança. Medir antes retenção, uso e custo da IA. O programa de fundadores, vagas, benefícios e preços permanecem propostas sem autorização de implantação. A implementação começa somente após a conclusão de C14, porque depende do hardening, da auditoria IAM e da infraestrutura de tiers preparada em C14-F1. O checkout inicial recomendado é Android/Google Play; o direito de acesso deve pertencer à conta Trofia no backend, e não apenas ao aparelho, para que o mesmo estado possa ser reconhecido com segurança nas demais superfícies autenticadas.

### C30-A — Produto e contrato de planos

- definir o que permanece gratuito e quais benefícios pertencem a cada plano pago;
- decidir preços, periodicidade, teste gratuito, ofertas e tratamento dos testers/usuários existentes;
- especificar direitos, limites, estados de assinatura e comportamento fail-closed sem codificar preços ou limites comerciais no cliente;
- revisar a relação dos tiers com limites de IA, notificações e futuras expansões do produto.

### C30-B — Backend de entitlements

- verificar compras no servidor antes de conceder benefícios;
- associar o direito à conta autenticada sem armazenar dados de pagamento;
- manter estados idempotentes para compra pendente, ativa, cancelada com acesso remanescente, grace period, on hold, pausada, expirada, revogada e reembolsada;
- impedir concessão duplicada, troca indevida de conta e confiança exclusiva em sinal informado pelo cliente.

### C30-C — Integração Android e restauração

- integrar Google Play Billing ao módulo nativo Android e expor ao app somente um contrato mínimo de catálogo, compra, restauração e gerenciamento;
- apresentar preço, periodicidade, renovação e benefícios de forma transparente em PT/EN/ES;
- restaurar compras após reinstalação, troca de aparelho e novo login sem vincular uma compra silenciosamente à conta errada;
- tratar cancelamento do usuário, pagamento pendente, indisponibilidade da Play e produto incompatível sem liberar acesso indevido.

### C30-D — Ciclo de vida, reconciliação e segurança

- receber notificações de ciclo de vida e consultar a API oficial para obter o estado completo antes de alterar direitos;
- tornar entrega duplicada, reordenação e retry idempotentes;
- reconhecer compras dentro do prazo exigido somente depois da verificação e da concessão correta;
- reconciliar periodicamente divergências, compras anuladas e falhas permanentes com métricas sanitizadas e operação documentada.

### C30-E — Compliance, testes e rollout

- atualizar política, termos, Data Safety, suporte e documentação operacional conforme o produto pago aprovado;
- configurar produtos e license testers no Play Console sem registrar segredos no repositório;
- cobrir compra, restauração, pendência, renovação, cancelamento, grace period, hold, expiração, reembolso, troca de conta e exclusão;
- validar backend, Pages e AAB pela faixa interna antes do candidato público e incluir rollback que preserve direitos legítimos.

### Critérios de aceite de C30

1. Nenhum benefício pago é concedido apenas porque o cliente informou uma compra; a verificação e a fonte de verdade ficam no backend.
2. O direito acompanha a conta correta entre reinstalação, troca de aparelho e superfícies autenticadas, sem expor token de compra ao armazenamento geral do app.
3. Eventos duplicados, atrasados ou fora de ordem não concedem nem removem acesso incorretamente.
4. Os estados de compra e assinatura têm mensagens recuperáveis, transparentes e trilíngues, sem dark patterns.
5. Logout, troca de conta e exclusão limpam estado local de cobrança sem cancelar ou transferir silenciosamente a assinatura da Play.
6. O rollout comprova compras de teste e os ciclos principais no artefato distribuído pela Play antes da liberação pública.
7. C30 não é iniciado até uma Tarefa 0 confirmar planos, preços, benefícios, teste gratuito, tratamento dos testers e disponibilidade do direito comprado fora do Android.

## C27 — Escopo aprovado de widgets

### Versão A — Widget de atalho

Única versão autorizada por enquanto:

- widget Android nativo simples;
- abre o Trofia diretamente em uma área específica;
- implementação com `AppWidgetProvider`/`RemoteViews`, recursos Android e contrato mínimo de navegação com o app Capacitor;
- sem leitura ou gravação de dados nutricionais fora da WebView.

### Versão B — Widget funcional adiado

A ação direta `+250 ml` sem abrir o app não faz parte do escopo atual. Ela fica deliberadamente adiada até:

1. C15 estabilizar a fronteira entre controlador, persistência JS/Firebase e módulos nativos;
2. C26 definir o contrato de reagendamento dos lembretes de água;
3. uma Tarefa 0 aprovar uma fonte de verdade compartilhada que impeça duplicação, perda ou divergência de registros.

A futura versão B exigirá módulo nativo Android, persistência compartilhada e sincronização segura; não deve ser tratada como simples extensão visual da versão A.

## C29 — Reclassificação assistida de alimento reconhecido por foto

C29 é uma evolução pós-lançamento do fluxo C24 e não altera o estado concluído daquela entrega. O trabalho só começa por autorização explícita depois dos gates do grupo A e reutiliza os critérios canônicos do C08, o editor compartilhado do C24 e o App Check obrigatório encerrado em C14-C.

### C29-A — Contrato seguro de reclassificação

- criar um contrato estruturado para reavaliar somente o alimento selecionado;
- tratar a descrição curta do erro como entrada não confiável, com sanitização e limite explícito;
- enviar apenas a imagem transitória, o contexto estritamente necessário do resultado atual e a correção do usuário;
- exigir Firebase Auth e App Check antes de transmitir conteúdo ao Worker/Gemini;
- validar a resposta de forma estrita, aplicar limites e rate limits de imagem e preservar a política de não registrar nem persistir imagem, correção textual, prompt ou resposta bruta;
- falhar sem modificar a estimativa atual diante de timeout, cancelamento, resposta tardia, schema inválido, quota, sessão ou indisponibilidade.

### C29-B — Integração no editor compartilhado

- oferecer “Classificado incorretamente” em cada item durante a revisão por foto;
- coletar uma descrição breve e informar claramente que a nova resposta substituirá apenas o item selecionado;
- manter os demais alimentos e suas edições manuais inalterados;
- permitir revisar, editar, excluir ou confirmar normalmente o novo resultado;
- manter imagem e texto corretivo fora do Diário, backups e logs;
- cobrir PT/EN/ES, acessibilidade, cancelamento/retry, respostas tardias e malformadas, Auth/App Check ausentes, limites e smoke legado/Vite;
- revisar política e Data Safety antes da exposição; sem persistência nova, não se espera uma nova categoria de coleta, mas essa conclusão deve ser confirmada na implementação.

### Critérios de aceite de C29

1. Somente o item escolhido pode mudar após uma resposta válida; todos os demais permanecem inalterados.
2. Nenhuma falha ou cancelamento pode apagar ou substituir silenciosamente a estimativa em revisão.
3. A resposta reclassificada usa o mesmo contrato/editor de C24/C08 e continua totalmente editável antes do registro.
4. Chamadas sem Auth ou App Check são rejeitadas antes de alcançar o provedor de IA.
5. A reclassificação conta nos limites específicos de imagem e nos limites globais definidos para o Worker.
6. Imagem, descrição corretiva e resposta bruta permanecem transitórias e não entram no armazenamento, backup ou observabilidade.
7. A matriz final comprova os fluxos PT/EN/ES, web/Android aplicável e os estados de sucesso, retry, cancelamento, timeout, quota e resposta inválida.

## ORG — Reorganização estrutural do repositório

Sequência aprovada em 29/09/2026 para planejar e executar, em PRs separados, uma organização profissional sem perda do runtime legado, do Vite ou dos contratos de publicação. **ORG-PREP prepara diretórios e README; ORG-0 está em andamento somente como inventário documental; ORG-1 a ORG-7 não foram iniciadas.** Este registro não autoriza movimentação ou exclusão imediata nem altera a ordem de C14, C16 ou dos itens necessários ao lançamento.

| Fatia | Escopo aprovado | Estado atual |
|---|---|---|
| ORG-PREP | Criar diretórios-alvo e README na raiz/pastas; impedir que o README de `public/` entre no build antes de ORG-2. | Em andamento; sem arquivos movidos. |
| ORG-0 | Inventário de arquivos, consumidores, duplicações, branches/worktrees e matriz de migração com risco e prova. | Inventário histórico no #289; revalidar antes de mover arquivos. |
| ORG-1 | README, fontes documentais canônicas, guias/scripts e convenção de worktrees. | Não iniciado. |
| ORG-2 | Ativos estáticos e estilos, preservando URLs, cascata e artefatos web/Android. | Não iniciado. |
| ORG-3 | Organização de rules e índices Firebase com caminhos, emuladores e deploy separados. | Não iniciado. |
| ORG-4 | Migração em grupos dos módulos da raiz e manutenção explícita da ponte UMD/ESM. | Não iniciado. |
| ORG-5 | Fronteiras internas de `src/` por app, feature, domínio, serviço e plataforma. | Não iniciado. |
| ORG-6 | Extração controlada do controlador e dos estilos extensos, com caracterização e equivalência visual. | Não iniciado. |
| ORG-7 | Limpeza apenas de resíduos comprovados e verificação final web/Android/documentação. | Não iniciado. |

O mapa de destino, os riscos e os gates estão em [`documentation/estado-atual/ORG_PLANO_REORGANIZACAO_REPOSITORIO.md`](ORG_PLANO_REORGANIZACAO_REPOSITORIO.md). O estado por fatia está no `RESUMO-STATUS.md` e as evidências de planejamento, no histórico do Trofia-Principal.

## Decisões de ordenação

- **Linha de lançamento público:** grupo A nas posições 1–17; grupo B nas posições 18–39, começando pela C30.
- **C26-A/B antes de C16:** toast seguro e lembretes locais passam a integrar o produto público inicial; C16 documenta suas permissões, preferências e operação. C26-C continua pós-lançamento.
- **C30 após C25:** validar a cobrança separadamente antes de disponibilizá-la e atualizar C16 com os contratos pagos nessa etapa. O lançamento gratuito não exige checkout nem dispensa controle de custos.
- **C28 antes de C15:** a arquitetura offline-first está concluída; C15 pode agora remover pontes e duplicações sem limpar código que ainda seria reescrito.
- **C24 concluído fora de ordem:** C19 e N02 passam a ser melhorias futuras de critérios e cobertura nutricional, não condições para reabrir C24.
- **C29 estende C24 sem reabri-lo:** a reclassificação assistida é uma evolução pós-lançamento, depende dos contratos C24/C08 e do App Check obrigatório concluído em C14-C e fica antes de N03 para que a leitura de rótulos possa reutilizar seu padrão corretivo.
- **N03 antecipado por reutilização:** a infraestrutura difícil de imagem já existe em C24.
- **C26 antes de C17:** notificações locais entram no lançamento sem depender de e-mail, mas preferências de comunicação podem ser compartilhadas depois.
- **C26-C não está implícito em C26-B:** push/backend só volta ao plano após validação do MVP local e nova aprovação.
- **C27 entrega apenas a versão A:** a versão B não começa junto e não é necessária para considerar o primeiro widget entregue.
- **C15 permanece no pós-lançamento:** a estimativa de 6–10 semanas e 8–12 PRs caracteriza uma entrega ampla de manutenibilidade, não um bloqueador equivalente a C22, C23 ou C28.
- **C20, C19 e C08 permanecem no pós-lançamento:** a cadeia de dependência interna é preservada, mas os três evoluem publicamente como recursos Beta e não bloqueiam C14, C16 ou C25.
- **N04 espera N02, C21 e C15; N06 espera N04.**
- **N08 espera N05 e C18:** a ordem evita dupla contagem de gasto calórico.

## Participação externa e itens a reavaliar

- **Dependem de ação ou decisão do responsável:** C10 (infraestrutura HTTPS), C12 (conta, certificados e publicação Apple), C17 (domínio/provedor/consentimento), C18 (contas e configuração das plataformas), C26 (horários, textos, intensidade e opt-in), C30 (planos, benefícios, preços, periodicidade, ofertas e tratamento dos testers) e qualquer fase que introduza custo, credenciais ou novos termos.
- **Podem avançar tecnicamente após seus gates:** C08, C13–C16, C19–C23, C25–C27, C29–C30 e N01–N09, ressalvadas aprovações de UX, conteúdo, fornecedores e escopo.
- **Decisões deliberadamente adiadas:** C26-C e C27 versão B permanecem visíveis neste documento e não devem ser iniciados por inferência durante as fases anteriores.
- **Itens de valor a revalidar:** C12 pode continuar parcial sem decisão de publicação iOS; C17 deve avançar apenas com necessidade transacional clara; N08 deve evitar transformar o Trofia em uma plataforma fitness genérica.
