# Wear OS — arquitetura proposta

[Roteiro](WEAR_OS_ROADMAP.md) · [Controle das etapas](WEAR_OS_STATUS.md) · [Validação](WEAR_OS_VALIDACAO.md)

## O que já existe

Base consultada: main `70e1a124`, em 01/01/2027. Estes contratos orientam W01; nenhum deles comprova sincronização com relógio.

| Evidência | Consequência para o projeto |
| --- | --- |
| [Gradle do projeto](../../android/settings.gradle) e [identidade do app](../../android/app/build.gradle) | O Android já tem um módulo de telefone e variante de staging. Não há módulo Wear. Separar instalação e ambiente também no relógio. |
| [Diário](../../diary-screen.js) e [controlador](../../nutrition-tracker-controller.js) | O telefone oferece 150, 200, 250, 330, 500 ml e volume personalizado. Hoje a ação cria ID e horário locais. Importar uma operação atrasada não pode gerar outro ID nem usar a hora da recepção. |
| [Modelo de entradas](../../daily-entry-model.js) e [persistência](../../daily-entry-persistence.js) | Operações por entrada já existem. A fila entre dispositivos e os recibos persistentes ainda precisam ser projetados. |
| [Sessão e onboarding](C14_E_AUTH_SESSION_ONBOARDING.md) e [auditoria de lembretes](C26_B_LEMBRETES_LOCAIS_AUDITORIA.md) | Revalidar sessão e preferências vigentes. O [#329](https://github.com/magnoClovis/nutrition-tracker/pull/329) em 21c86ea é candidato separado da main consultada. |

## Decisão recomendada para W01

Começar com um **aplicativo complementar Android**, que aceite operações offline depois do vínculo inicial. O celular controla conta, permissões e integração com os dados do Trofia. A alternativa autônoma permitiria falar diretamente com a nuvem, mas exigiria autenticação, proteção de API e tratamento de conflito adicionais. Reavaliar somente se o uso sem celular por longos períodos for indispensável.

| Parte proposta | Responsabilidade | Limite |
| --- | --- | --- |
| Relógio, possível módulo `android/wear` | Kotlin e Compose for Wear OS; Tiles/ProtoLayout para cartões; indicador de mostrador opcional; persistência local a avaliar com Room e DataStore. | Não embutir a WebView, duplicar o motor nutricional nem copiar tokens do telefone. |
| Contrato versionado, possível `android/wear-protocol` | Tipos, capacidades, unidades, versões, recibos e exemplos compartilhados entre dispositivos. | Não manter duas definições independentes de sessão ou nutrientes. |
| Telefone Android | Receber operações por componente nativo, persistir antes de confirmar recebimento e comunicar com Capacitor. | Uma mensagem entregue não significa que o Diário foi atualizado. |
| Aplicação e persistência existentes | Validar vínculo e dados, aplicar a mutação por entrada, devolver o resultado e recalcular o resumo. | Preservar regras de acesso, App Check, limites e integridade de Web/Android. |

## Caminho de um registro

1. **Associar:** o celular com sessão válida confirma um vínculo revogável para aquela instalação e ambiente. Negociar versão e operações aceitas. Validar o pacote e assinatura compatíveis exigidos pela Data Layer. Parear via Bluetooth não equivale a autenticar uma conta.
2. **Salvar no pulso:** uma intenção recebe um ID estável. Gravar tipo, volume em ml, instante, fuso e data civil do lançamento, revisão do vínculo e versão do contrato. Mostrar “Salvo no relógio” só após gravação local. Nunca usar o horário como chave única.
3. **Transportar:** avaliar DataClient para estado persistente, com item separado por operação, e MessageClient apenas para sinais transitórios. Reenviar o mesmo ID até receber confirmação. Considerar múltiplos dispositivos pareados; minimizar conteúdo, validar o destinatário e remover itens já confirmados conforme a retenção aprovada.
4. **Receber:** o telefone verifica esquema, ambiente, vínculo, sessão e valores. Persistir o recebimento antes de responder. Sem WebView disponível, guardar na caixa de entrada nativa. Não pressupor que JavaScript rode com o processo encerrado.
5. **Aplicar:** o consumidor autorizado grava pelo fluxo do Diário sem substituir o dia inteiro. Distinguir “Recebido pelo celular” de “Sincronizado”. Confirmar o registro definitivo somente após verificação da persistência; se permanecer local, indicar pendência de nuvem.
6. **Reconciliar:** publicar o resumo com revisão e data. Uma operação já refletida no total não pode ser somada como pendente. Se cair entre a gravação e o recibo, pesquisar o mesmo ID antes de reaplicar. Não recriar registros excluídos no celular.

**Exemplo de aceite:** um toque de 250 ml às 23h58, sem conexão, chega às 00h07 do dia seguinte. Duas entregas da mesma operação deixam um copo no dia original. Dois toques deliberados com IDs diferentes deixam dois copos. Desfazer o primeiro compensa apenas o primeiro ID, inclusive se a solicitação de desfazer chegar antes do registro. Preservar a intenção cancelada contra entregas tardias.

## Limites que precisam de decisão

- Definir em W01 retenção da fila, validade offline do vínculo, resolução de relógio com hora incorreta e prazo para alertar sobre sincronização atrasada. Não descartar pendências silenciosamente.
- Invalidar o vínculo no celular ao sair, trocar ou excluir conta. Isolar pendências antigas, bloquear reatribuição e ocultar resumos ao receber revogação ou expirar a autorização local. Um relógio desconectado não recebe revogação instantânea.
- Exigir proteção local adequada e diagnóstico sem nomes, dados nutricionais pessoais, identificadores de conta ou tokens. Separar teste e produção, inclusive na assinatura. A Data Layer pode transportar dados por infraestrutura do Google, não apenas por Bluetooth.
- Se o telefone só aplicar a fila ao reabrir, declarar essa limitação e voltar à decisão de W01 antes de prometer sincronização em segundo plano. Não introduzir um segundo escritor direto no Firestore para contornar o problema.
- Em caso de divergência, congelar novas escritas da ponte, manter pendências recuperáveis e conservar o Diário do celular como referência de conciliação. Não afetar o uso normal de Web/Android.

## Referências oficiais consultadas em 01/01/2027

[Modelo complementar](https://developer.android.com/training/wearables/apps/standalone-apps) · [Data Layer e requisitos de identidade](https://developer.android.com/training/wearables/data/overview) · [Tipos de cliente](https://developer.android.com/training/wearables/data/client-types) · [Primeiro app e Compose](https://developer.android.com/training/wearables/get-started/creating) · [Distribuição e versões](https://developer.android.com/training/wearables/packaging). Conferir novamente antes de escolher versões e preparar a loja.
