# IA no lançamento gratuito: custo, capacidade e decisões

**Integração:** #369, `c721e3d` em 20/12/2026. O planejamento está na main; medir consumo, validar a capacidade e decidir limites continuam sendo requisitos distintos da publicação desta análise.

20/12/2026 — Trofia-Principal. Análise do código em 5e4bdf5. Não é uma fatura, previsão de adesão nem confirmação dos valores implantados. Não houve consulta a dados de clientes nem chamadas pagas.

## O que limita o uso

- [Worker](../../worker/src/ai-worker.js) e [limitador](../../worker/src/rate-limiter.js): os cinco caminhos (texto geral, alimento, prato, imagem e sugestões de despensa) compartilham um contador. São 12 pedidos por minuto e 400 por dia no conjunto, 5 por minuto por usuário, dos quais no máximo 2 de imagem. O dia muda em America/Los_Angeles, não à meia-noite de Brasília. A admissão ocorre antes do provedor: uma tentativa aceita pode consumir vaga sem entregar resultado.
- [Configuração](../../worker/wrangler.jsonc): App Check em enforce, mas AI_TIER_MODE em observe e testing.dailyRequests nulo. Não há distribuição diária individual. O [controle comercial](../../worker/src/ai-security.js) requer valor numérico e aplicação efetiva para bloquear excesso. Autenticação e limite por minuto não asseguram divisão justa.
- Recusa por excesso: HTTP 429 com escopo e Retry-After. Falha do limitador: 503. Validar que a pessoa pode continuar registrando manualmente e não entra em repetição automática.
- Texto geral admite 40.000 caracteres, não tokens. Saída solicitada: até 1.200 tokens no texto geral, prato e imagem, 700 no alimento e 1.000 nas sugestões. Imagem até 1.500.000 bytes. Tamanho em bytes não mede tokens. Os agregados de requisições e latência não informam gasto exato por modelo ou por rota.

## Capacidade e custo ilustrativo

Com 1.000 cadastros, se 20% usarem IA duas vezes no dia, atingem 400 pedidos. Se os 1.000 tentarem uma vez, no máximo 40% recebem uma vaga. Mesmo abaixo de 400, uma concentração de 60 solicitações em um minuto permite no máximo 12 nesse intervalo. Nenhum desses perfis é uma previsão. Uma ação do usuário pode originar mais de um pedido.

Modelo configurado: gemini-3.5-flash-lite. [Tabela oficial Gemini, Standard](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite): US$ 0,30 por milhão de tokens de entrada (inclusive imagem) e US$ 2,50 por milhão de saída, incluindo raciocínio. Rever a tarifa e o modelo ativos antes de abrir o acesso.

Custo em dólares = pedidos faturáveis × (entrada média × 0,30 + saída média faturável × 2,50) / 1.000.000. Cenários hipotéticos de 30 dias, sem créditos, com uma inferência por pedido:

| Entrada / saída por pedido | Por pedido | 100/dia | 400/dia | 1.000/dia¹ |
|---|---:|---:|---:|---:|
| 500 / 200 | 0,00065 | 1,95 | 7,80 | 19,50 |
| 2.000 / 500 | 0,00185 | 5,55 | 22,20 | 55,50 |
| 8.000 / 1.200 | 0,00540 | 16,20 | 64,80 | 162,00 |

¹ Exige aumento de capacidade. Nenhuma coluna é teto financeiro. O cenário intermediário a 400/dia consome 24 milhões de tokens de entrada e 6 milhões de saída. As estimativas excluem impostos, câmbio, Firebase, [Workers](https://developers.cloudflare.com/workers/platform/pricing/), armazenamento do limitador e demais serviços. O ensaio sintético de staging não mede o gasto real de inferência.

## Antes de ampliar o acesso

1. Conferir conta faturada, projeto, plano, modelo implantado, cotas do provedor e consumo agregado de 7 e 30 dias. Não atribuir ao Trofia cobranças de outros consumidores do mesmo projeto.
2. Registrar por rota apenas contagens agregadas, tokens faturáveis de entrada e saída, tentativas, recusas e sucesso. Não registrar texto, imagens, dados nutricionais ou identificadores. Conciliar com a fatura e medir picos por minuto.
3. Definir orçamento mensal exclusivo de IA e reserva. Como regra de planejamento, com reserva de 20%, dividir 80% da verba pelo custo conservador observado por pedido e pelos dias do período. Arredondar para baixo. Validar também a capacidade por minuto. Alertas não bloqueiam gastos.
4. Antes de alterar limites, ensaiar cota diária individual, teto global e interrupção por orçamento com tráfego sintético e reversão em staging. Testar janela do Pacífico, concorrência, falha do provedor, 429/503 e alternativa manual. Não anunciar IA ilimitada. Nenhuma ampliação ou cobrança está autorizada por este registro.
