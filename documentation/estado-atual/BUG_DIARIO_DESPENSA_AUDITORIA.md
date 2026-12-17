# Auditoria — status do Diário e ordenação da Despensa

## Escopo e decisão aprovada

Este documento registra dois achados locais confirmados no commit `d087019` e
o recorte aprovado em 17/12/2026. Não contém dados pessoais, registros reais
de refeições ou qualquer alteração remota.

1. O estado ao vivo do Diário deve usar valores brutos, não percentuais
   arredondados.
2. A adesão histórica de proteína pode considerar o intervalo de 99% a menor
   que 100% como **cumprida dentro da tolerância**, mas isso não autoriza toast
   nem mensagem de meta atingida antes de 100% bruto.
3. A Despensa não deve ordenar duas cópias idênticas quando a busca está vazia.

## Diário: fronteiras e semântica

O defeito era de decisão, não de exibição: `Math.round` convertia 149,5 g de
uma meta de 150 g em 100%, e 2.308 kcal de uma meta de 2.000 kcal em 115%.
O classificador recebia esses números já arredondados e retornava `on-target`,
apesar dos valores reais serem 99,666...% e 115,4%.

| Superfície | Regra após a correção | Motivo |
| --- | --- | --- |
| Estado do Diário enquanto o dia está aberto | proteína `>= 100%` e calorias na faixa existente, usando razão bruta | evita elogio ou alerta decidido por arredondamento |
| Toast de meta | somente valor bruto `>= alvo` | não anuncia que a meta foi atingida antes de ela ser atingida |
| Histórico semanal/métricas, para data anterior a hoje | proteína `>= 99%` é contabilizada; 99% a `<100%` recebe a qualificação de tolerância | política de produto para pequenas incertezas de registro |
| Calorias | nenhuma tolerância nova; a faixa existente usa valor bruto | limite de energia não é convertido em “meta atingida” |

A tolerância de 1% é conservadora e deliberadamente pequena. Ela não é uma
alegação de precisão clínica nem corrige os erros de estimativa alimentar,
que são variáveis e podem ser substancialmente maiores. Seu único papel é
evitar uma diferença residual no fechamento de adesão; o valor bruto segue
visível e a notificação continua estrita.

## Despensa: equivalência preservada

Sem texto de busca, `filteredPantry` já é a própria `pantry`. O controlador
criava `sortedPantry` e `sortedAllPantry` por duas chamadas equivalentes a
`sort`, com o mesmo comparador e locale. A mudança aprovada reutiliza a
primeira coleção ordenada nesse caso. Com busca ativa, a lista filtrada segue
independente porque seus elementos diferem da coleção completa.

Em 500 itens fictícios, a auditoria observou 7.638 comparações. O dado prova
duplicação de trabalho, não lentidão perceptível em aparelho; portanto esta
fatia não declara melhoria de tempo de resposta sem medição posterior.

## Limites e validação exigida

- Cobrir 99%, valor imediatamente abaixo de 99%, 100%, 115% e valor acima de
  115% com números decimais, sem depender de texto localizado.
- Cobrir que toasts não usam a tolerância histórica.
- Cobrir que o reuso de lista sem busca mantém a ordem e que busca mantém
  coleção própria.
- Rodar preflight, testes focados, unitários completos, build Vite e CI do PR.
- Não modificar lembretes locais, permissões Android, Firebase, App Check,
  deploy, AAB ou Play nesta fatia.

## Coordenação UI/UX

Em 17/12/2026, foi inspecionado o diff versionado da branch
`codex/c26-b-local-reminders`. Ela modifica hidratação/lembrete no controlador
em regiões distintas e não altera `daily-nutrition-model.js`,
`week-aggregator.js` nem as linhas de ordenação da Despensa. A coexistência
exigirá rebase normal se a C26-B for mesclada antes, mas não há conflito de
comportamento identificado.
