# Wear OS — experiência e funcionalidades

[Roteiro](WEAR_OS_ROADMAP.md) · [Arquitetura](WEAR_OS_ARQUITETURA.md) · [Validação](WEAR_OS_VALIDACAO.md)

**Especificação proposta, não implementada.** O relógio serve para agir ou consultar em poucos segundos. Configurar conta, alterar metas, cadastrar alimentos e corrigir o histórico completo continuam sendo tarefas do celular.

## Primeira versão: W02 a W07

| Superfície | O que aparece | O que acontece ao tocar |
| --- | --- | --- |
| Primeiro acesso | Nome do Trofia e situação do vínculo. Sem sessão: “Conecte pelo celular”. | Orienta abrir ou obter o app Android. Não solicita a senha no relógio. |
| Cartão de água | Volume registrado, progresso e três volumes favoritos. | Um toque registra o volume. “Outros” abre o seletor no relógio. |
| Tela de água | Meta, total, último registro e volumes disponíveis. | Ajustar a quantidade, confirmar ou desfazer o último lançamento próprio. |
| Cartão nutricional | Energia consumida e meta do dia, com indicação de dados pendentes. | Abre o resumo no relógio. |
| Resumo diário | Energia, proteínas, carboidratos, gorduras e água; data e última atualização. | Mostra detalhes curtos. Edição completa fica no telefone. |
| Complicação (indicador no mostrador) | Progresso de água ou atalho discreto, conforme preferência e compatibilidade. | Abre a tela de água. Não grava pelo toque acidental no mostrador. |
| Lembrete de água | Mensagem curta, volume explícito, adiar e dispensar quando suportados. | Registrar uma vez, adiar conforme regra autorizada ou dispensar sem alterar o Diário. |

## Fluxo principal: beber um copo

**Exemplo ilustrativo:** o telefone informou 1.650 ml de uma meta de 2.500 ml. A pessoa desliza até o cartão e toca em **+250 ml**. O relógio mostra **1.900 ml · 76%**, vibra se permitido e oferece **Desfazer**. A confirmação visível não depende da vibração.

| Situação | Resposta esperada |
| --- | --- |
| Sem conexão, vínculo válido | “Salvo no relógio · aguardando celular”. Separar pendentes do total confirmado. |
| Falha ao salvar localmente | Não somar nem sinalizar sucesso. Manter a quantidade para nova tentativa. |
| Envio pendente ou interrompido | Manter a operação e seu identificador; repetir o envio não é beber outro copo. |
| Desfazer | Mostrar quantidade e horário do item escolhido. Cancelar se não enviado ou solicitar reversão vinculada se enviado. |
| Lançamento já alterado em outro aparelho | Não remover o item alterado em silêncio. Indicar que a revisão deve ocorrer no celular. |
| Sem meta, acima da meta ou sem resumo | Mostrar ml sem percentual se não houver meta. Não truncar o volume real. Ausência de dados não significa zero. |
| Dia mudou sem rede | Não exibir o total de ontem como se fosse de hoje. Identificar a data da última atualização. |

**Preferências:** sugerir 200, 250 e 500 ml como exemplo inicial, não como recomendação de consumo. Permitir escolher três favoritos no celular entre os volumes do Diário e o personalizado. Validar quantidades pelo mesmo contrato do telefone. Se o mostrador for pequeno, priorizar alvos legíveis e levar as alternativas à tela de água.

## Lembretes sem duplicidade

1. Observar primeiro o comportamento da notificação Android espelhada com e sem permissão. Essa observação não comprova ações interativas.
2. Manter o telefone como único agendador na primeira versão. Não introduzir push, ampliar categorias ou programar um segundo alerta por padrão.
3. Propor ações de água apenas quando C26-B estiver integrada e validada. A dispensa não registra consumo. Se a ação não for suportada, abrir o fluxo explícito em vez de afirmar que registrou.
4. Respeitar opt-in, horários, preferências do sistema, privacidade da tela bloqueada e mudança de sessão. O lembrete diário não deve inventar uma refeição.

## Evoluções opcionais

| Etapa | No relógio | Limites |
| --- | --- | --- |
| W08 · suplementos | Exibir nome, dose usual, unidade e último registro; confirmar antes de salvar. | Não recomendar doses nem usar cadastro removido. |
| W08 · favoritos | Escolher alimento ou refeição predefinida, revisar quantidade e destino sugerido por horário. | A decisão manual prevalece. Itens e receitas são mantidos no celular. |
| W08 · peso | Ajustar o último valor em seletor circular, revisar unidade, data e confirmar. | Não exibir no mostrador por padrão. Não inferir composição corporal. |
| W09 · voz | Falar, revisar texto, autorizar estimativa, revisar itens e confirmar. | Cancelar sem gravar; oferecer correção no celular. Não enviar áudio à IA por padrão. |
| W10 · saúde | Consultar dados autorizados e identificar sua origem. | Apenas tipos efetivamente disponíveis. Sem ajuste automático de metas ou coleta indiscriminada. |

Histórico detalhado, gráficos extensos, câmera, edição da Despensa e administração da conta ficam fora do relógio. Um futuro indicador de jejum depende de N09 e de decisão específica. Não faz parte da primeira versão.

## Desenho e acessibilidade

Validar PT, EN e ES, unidades legíveis, leitor de tela, texto ampliado, contraste, redução de movimento e uso com som e vibração desligados. Mostrar números e rótulos, não só anéis coloridos. Seguir o idioma do Trofia quando disponível. Voltar deve cancelar uma edição não confirmada sem gerar registro.

Referências oficiais (01/01/2027): [superfícies do Wear OS](https://developer.android.com/training/wearables/user-interfaces), [interação com cartões](https://developer.android.com/training/wearables/tiles/interactions) e [espelhamento de notificações](https://developer.android.com/training/wearables/notifications/bridger).
