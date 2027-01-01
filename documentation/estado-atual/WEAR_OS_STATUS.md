# Wear OS — painel de acompanhamento

**Referência inicial: 01/01/2027 · Chat: Trofia-Principal.** Apenas planejamento autorizado. Não há app Wear em teste ou publicado. O Galaxy Watch 7 é o aparelho proposto para prova física, não uma evidência de compatibilidade.

**Implementação:** 10 etapas previstas · 0 concluídas · 0 em andamento · 10 não iniciadas. A documentação W00 não entra nessa contagem.

**Próxima decisão:** revisar o plano e autorizar, quando oportuno, apenas W01. Não é preciso ativar Health Connect, iniciar um projeto Gradle ou publicar uma versão do celular para revisar o roteiro.

| Código | Entrega | Responsável proposto | Estado | Evidência de execução |
| --- | --- | --- | --- | --- |
| W01 | Viabilidade e decisões | Principal | não iniciado | — |
| W02 | Interface circular e base nativa | UIUX | não iniciado | — |
| W03 | Vínculo seguro com o Android | Nativo | não iniciado | — |
| W04 | Fila offline e reconciliação | Principal | não iniciado | — |
| W05 | Hidratação e desfazer | Nativo | não iniciado | — |
| W06 | Resumo nutricional | UIUX | não iniciado | — |
| W07 | Cartões, mostrador e lembretes | Nativo | não iniciado | — |
| W08 | Atalhos personalizados | Principal | não iniciado | — |
| W09 | Descrição alimentar por voz | Principal | não iniciado | — |
| W10 | Saúde e atividade | Principal | não iniciado | — |

## Como manter o painel

- O [roteiro](WEAR_OS_ROADMAP.md) define ordem, esforço e dependências. Este painel registra avanço e prova por etapa. Na mesma mudança, manter o [resumo geral](RESUMO-STATUS.md) coerente e registrar a cronologia no histórico da frente executora.
- Ao iniciar, preencher data, responsável, base e referência ao trabalho. Em caso de impedimento, conservar o estado e anotar causa, responsável e condição de retomada. Não somar cenários aprovados como etapas concluídas.
- Ao encerrar, vincular PR, SHA integrado, resultados da [matriz de validação](WEAR_OS_VALIDACAO.md), data e histórico com métricas reais. Atualizar contagens e próxima decisão. Não armazenar identificadores pessoais.
- [Principal](../historico/2026-08-31-principal-arquitetura-ia-dados.md) coordena dependências e autorizações; Nativo cuida da integração, UIUX do desenho, QA das provas e Segurança dos dados. Bugs investiga reproduções, Docs consolida fontes e Automações apoia acompanhamento quando necessário. Sem novo chat, cobrança ou alteração das [responsabilidades atuais](ORGANIZACAO_DESENVOLVIMENTO.md).

## Decisões em aberto

| Antes de | Decisão | Quem prepara |
| --- | --- | --- |
| W02 | Definir versões e aparelhos suportados, política offline, tempo de sincronização aceitável e telas aprovadas. | Nativo, UIUX e Principal |
| W04 | Aprovar retenção, revogação, recibos, recuperação e resolução de conflito. | Segurança e Principal |
| W07 | Conferir situação real da C26-B, limites de privacidade no mostrador e resultados no aparelho. | Nativo e QA |
| Distribuição | Decidir se o candidato será disponibilizado para teste interno e, depois, se haverá publicação. | Principal e responsável pelo produto |
| Expansões | Escolher quais atalhos, uso de voz e fontes de saúde valem o custo e as permissões adicionais. | Responsável pelo produto com apoio das frentes |

Ver também [experiência de uso](WEAR_OS_FUNCIONALIDADES.md) e [arquitetura proposta](WEAR_OS_ARQUITETURA.md).
