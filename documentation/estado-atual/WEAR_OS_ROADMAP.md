# Trofia para Wear OS — roteiro de implementação

**Plano de 01/01/2027 · responsável pela coordenação: Trofia - Principal.** A autorização cobre apenas documentação. Nenhum módulo de relógio foi iniciado. Este roteiro complementa o [roadmap geral](ROADMAP.md) sem renumerar as 39 posições nem criar requisito para o lançamento gratuito de Android e Web.

**Objetivo:** permitir que uma pessoa registre um copo de água no Galaxy Watch 7, mesmo sem o celular por perto, e depois encontre exatamente aquele lançamento no Diário. A primeira versão será complementar ao Android. Não é uma reprodução da interface do celular.

| Pergunta | Onde consultar |
| --- | --- |
| O que está em andamento e qual a próxima decisão? | [Painel de status](WEAR_OS_STATUS.md) |
| O que aparece no relógio e o que permanece no celular? | [Funcionalidades](WEAR_OS_FUNCIONALIDADES.md) |
| Como um toque chega ao Diário sem duplicar dados? | [Arquitetura proposta](WEAR_OS_ARQUITETURA.md) |
| Como aprovar cada etapa? | [Validação e prova física](WEAR_OS_VALIDACAO.md) |

## Fases e ordem de execução

| Fase | Etapas | Resultado que libera o avanço |
| --- | --- | --- |
| 1. Decidir | W01 | Limites da versão complementar, critérios de sucesso e riscos aceitos. |
| 2. Construir a base | W02 → W03 → W04 | Interface simulada, vínculo seguro e fila demonstrada antes de registrar dados reais. |
| 3. Provar valor | W05 e W06 | Água de ponta a ponta e resumo fiel ao celular. Priorizar a água se houver disputa por recursos. |
| 4. Fechar a primeira versão | W07 | Cartões e mostrador; lembretes condicionados à C26-B; prova física e decisão sobre distribuição. |
| 5. Ampliar | W08, W09 e W10 | Liberar cada extensão por mérito próprio. A numeração sugere prioridade, não impõe dependência entre voz e saúde. |

**Momento recomendado.** Depois da aprovação técnica, pode-se estudar W01 e desenhar W02 sem disputar a conta com Android. Só iniciar o protótipo com dados do celular após estabilizar os contratos de sessão e Diário. A produção do relógio não deve atrasar o lançamento Android. Não é preciso esperar por iOS (C12) nem por Health Connect (C18) para registrar água. O cartão do relógio não é o widget de celular C27.

## Plano por etapa

A primeira frente indicada coordena a etapa. As demais revisam seus contratos. São atribuições propostas, não tarefas disparadas. Para cada código, a linha correspondente no [painel](WEAR_OS_STATUS.md) registra o estado e na [matriz](WEAR_OS_VALIDACAO.md) define os testes.

### W01 — Viabilidade e decisões

Validar a experiência mais útil antes de assumir custos de uma nova plataforma.

- **Entrega:** Inventariar o fluxo de água e o ciclo de sessão. Mapear o que funciona com celular bloqueado, processo encerrado, app interrompido à força ou sem conexão. Definir o limite aceitável para a sincronização.
- **Pré-requisitos:** Autorização para iniciar a frente técnica; revisão de C14 e do estado do #329. Observar C26-B no relógio é opcional nesta fase.
- **Responsáveis:** Principal + Nativo, Segurança e QA.
- **Prioridade · complexidade · esforço:** Alta · média · 4–8 h.
- **Risco e controle:** Confundir notificação espelhada com registro de água. Isolar essa observação da prova de escrita.
- **Conclui quando:** Diagrama de responsabilidades, critérios de latência e privacidade, compatibilidade mínima proposta e decisão registrada sobre dependência do celular.

### W02 — Interface circular e base nativa

Garantir que um registro rápido não exija navegar pelo aplicativo inteiro.

- **Entrega:** Prototipar cartão e tela de água, simular confirmação, erro e desfazer. Aprovar as telas antes de criar o módulo nativo isolado e a navegação mínima.
- **Pré-requisitos:** W01; aprovar o desenho e a alteração futura do projeto Android antes do módulo.
- **Responsáveis:** UIUX + Nativo e QA.
- **Prioridade · complexidade · esforço:** Alta · média · 12–24 h.
- **Risco e controle:** Cortar conteúdo nas bordas ou afetar o build do celular. Usar prévias circulares e isolar a compilação.
- **Conclui quando:** Protótipo aprovado e navegação nativa com dados fictícios verificada nos dois tamanhos; Android e Web preservados.

### W03 — Vínculo seguro com o Android

Associar o relógio à sessão correta sem copiar credenciais.

- **Entrega:** Negociar versões e capacidades, vincular a instalação após confirmação no celular, reconhecer indisponibilidade e revogar o vínculo ao trocar de conta.
- **Pré-requisitos:** W01 e módulo de W02; separar teste e produção.
- **Responsáveis:** Nativo + Segurança e Principal.
- **Prioridade · complexidade · esforço:** Alta · alta · 8–16 h.
- **Risco e controle:** Enviar operações à conta errada. Exigir vínculo válido a cada aceite e negar versões incompatíveis.
- **Conclui quando:** Pareamento, revogação e nova associação demonstrados com dados sintéticos; ausência de celular ou sessão não gera escrita.

### W04 — Fila offline e reconciliação

Não perder nem duplicar registros após uma desconexão.

- **Entrega:** Persistir uma operação por toque, confirmar por identificador, distinguir recebimento de gravação e reconciliar desfazer, conflitos, horários e mudanças de dia.
- **Pré-requisitos:** W03 e revisão das regras de persistência diária.
- **Responsáveis:** Principal + Nativo, QA e Segurança.
- **Prioridade · complexidade · esforço:** Alta · alta · 12–24 h.
- **Risco e controle:** Reenvio duplicado, troca de dia ou perda de alterações simultâneas. Aplicar mutações individuais e guardar recibos duráveis.
- **Conclui quando:** Queda antes e depois da gravação, reenvio, reinício e edição concorrente deixam um único efeito por intenção, sem sobrescrever o dia.

### W05 — Hidratação e desfazer

Entregar o primeiro fluxo completo que vale usar no pulso.

- **Entrega:** Registrar água por três volumes favoritos ou quantidade ajustável, mostrar progresso, confirmar localmente e desfazer só o último lançamento próprio.
- **Pré-requisitos:** W04; validar o fluxo em ambiente isolado antes de usar conta de teste.
- **Responsáveis:** Nativo + UIUX, Principal e QA.
- **Prioridade · complexidade · esforço:** Alta · média · 6–12 h.
- **Risco e controle:** Mostrar sucesso remoto prematuro ou remover outro copo. Associar cada confirmação e desfazer ao ID original.
- **Conclui quando:** No Galaxy Watch 7, registrar sem celular, reconectar e conferir no Diário e na Web. Desfazer preserva os demais registros.

### W06 — Resumo nutricional

Permitir uma consulta em segundos, sem replicar cálculos no relógio.

- **Entrega:** Exibir calorias, proteínas, carboidratos, gorduras e água com metas, data e última sincronização; distinguir valor ausente de zero.
- **Pré-requisitos:** W04; pode avançar junto com W05 após estabilizar o contrato de leitura.
- **Responsáveis:** UIUX + Nativo, Principal e QA.
- **Prioridade · complexidade · esforço:** Alta · média · 6–12 h.
- **Risco e controle:** Exibir dados antigos como atuais. Identificar a data do resumo e ocultá-lo quando o vínculo expirar.
- **Conclui quando:** Resumo confere com o Diário para o mesmo dia, inclusive sem meta, offline, após edição e na virada do dia.

### W07 — Cartões, mostrador e lembretes

Usar o Trofia sem procurar o aplicativo na lista do relógio.

- **Entrega:** Disponibilizar cartões de água e nutrição, indicador opcional no mostrador e ações seguras nos lembretes. Finalizar a validação da primeira versão.
- **Pré-requisitos:** W05 e W06; ações de notificação dependem de C26-B integrada e validada. Distribuição exige decisão própria.
- **Responsáveis:** Nativo + UIUX, QA, Segurança e Principal.
- **Prioridade · complexidade · esforço:** Alta · alta · 30–56 h.
- **Risco e controle:** Alertas duplicados ou informação exposta. Manter um emissor, respeitar opt-in e testar com a tela bloqueada.
- **Conclui quando:** Ações sem duplicidade, cartões e indicador consistentes e bateria aferida. Aprovar o checklist físico antes de propor o teste interno.

### W08 — Atalhos personalizados

Poupar digitação de registros frequentes com escolhas já cadastradas.

- **Entrega:** Entregar em ordem: suplementos, favoritos e refeições predefinidas, depois peso. Revisar quantidade, unidade, horário e destino antes de salvar.
- **Pré-requisitos:** W07 estabilizada; validar separadamente cada tipo de dado e a fonte de favoritos.
- **Responsáveis:** Principal + UIUX, Nativo e QA.
- **Prioridade · complexidade · esforço:** Média · alta · a estimar após W07.
- **Risco e controle:** Usar uma dose antiga ou duplicar um registro. Conferir revisão do item, histórico recente e confirmação explícita.
- **Conclui quando:** Cada tipo passa por edição no telefone, conflito, confirmação, reenvio e reversão sem alterar outras entradas.

### W09 — Descrição alimentar por voz

Reduzir o esforço de registrar uma refeição não predefinida.

- **Entrega:** Avaliar reconhecimento de fala, revisão do texto e estimativa pelo serviço existente no celular. Exigir confirmação da composição antes do registro.
- **Pré-requisitos:** W07 e revisão de privacidade, custo e cotas de IA; reutilizar W08 se o fluxo de confirmação for comum.
- **Responsáveis:** Principal + Nativo, Segurança, UIUX e QA.
- **Prioridade · complexidade · esforço:** Futura · alta · a estimar após estudo de voz.
- **Risco e controle:** Transcrição equivocada ou envio sem consentimento. Permitir cancelar antes da IA e nunca salvar uma estimativa automaticamente.
- **Conclui quando:** Negativa de microfone, ausência de rede, erro de transcrição, cota e cancelamento não criam lançamentos.

### W10 — Saúde e atividade

Integrar outras fontes sem contar duas vezes o mesmo evento.

- **Entrega:** Avaliar Health Connect no celular, inclusive dados disponibilizados pelo Samsung Health. Começar por leitura autorizada e mapear origem, revogação e deduplicação.
- **Pré-requisitos:** W07 e C18 para integrar. Ajustes de gasto e metas aguardam N05 e N08. Não depende de W09.
- **Responsáveis:** Principal + Nativo, Segurança e QA.
- **Prioridade · complexidade · esforço:** Futura · alta · a estimar por fonte após C18.
- **Risco e controle:** Duplicação ou alteração inadequada de metas. Começar sem escrita de retorno e sem alterar metas.
- **Conclui quando:** Matriz de dados disponíveis, consentimento por finalidade, revogação e reconciliação de origens verificadas por tipo.

## Esforço e replanejamento

A faixa inicial de **78–154 horas de trabalho para W01–W07** é a hipótese discutida no planejamento, não uma medição nem uma data de entrega. W02 combina design (6–12 h) e base nativa (6–12 h); W03 e W04 dividem comunicação e sincronização (20–40 h). W07 reúne cartões e mostrador (8–16 h), lembretes (6–12 h) e estabilização global (16–30 h, incluindo integração das etapas anteriores). Não somar esses subtotais outra vez.

Recalcular após W01 e após provar a fila em W04. A faixa não inclui esperas externas, revisão da loja, novos serviços ou uma eventual arquitetura autônoma. W08–W10 não têm orçamento defensável antes das decisões indicadas. A saída de W07 é um candidato avaliado, não autorização de publicação.
