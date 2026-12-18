# Auditoria — status do Diário e ordenação da Despensa

## Incidente do gate — PERF-BACKUP-EXPORT (#359)

Nas [duas tentativas do CI](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50017830285/attempts/2), 203 de 205 cenários Vite passaram. Na segunda, o relatório HTML registrou 63,275 s (desktop) e 64,123 s (mobile) aguardando download. O marcador exportado foi validado. Após selecionar o arquivo, restaram só 10,937 s e 9,636 s de espera pela prévia antes do limite global de 90 s. O fechamento da página impediu a restauração da nota de teste; não se presume limpeza bem-sucedida. Não houve confirmação da importação nesses casos.

O runtime modular aguardava cada data antes de iniciar a próxima. Agora lê até seis datas simultâneas (três categorias por dia), aguarda o lote e monta as chaves na ordem original, omitindo categorias vazias. Falha de leitura ou mudança de conta detectada aborta a exportação sem entregar arquivo parcial. Não muda o esquema, a prévia, a confirmação, a quantidade planejada de leituras nem o timeout.

Em simulação local com 147 datas e atraso solicitado de 10 ms por data, o trecho diário passou de 2.433 para 416 ms, com 147 chamadas em ambos e JSON idêntico. Não é uma medição de latência do Firestore nem prova de redução de custo. O teste cobre ordem, conteúdo, limite, falha e troca de conta. A CI validou o ciclo completo em desktop e mobile; a diferença de leituras entre runs não prova regressão no Diário.

## Fechamento técnico comum — #359

De 17/12/2026 09:11:20 UTC (702bc9a) a 21:03:07 UTC (72b3a3f). Tempo decorrido: 11 h 51 min 47 s. Minutos de CI: 2 h 52 min 23 s (54 s leve + 2 h 51 min 29 s pesado). Totais do PR, não por achado.

Preflights 50017830353 e 50125993897: 28 s e 26 s. CI 50017830285: 1 h 08 min 49 s e 42 min 10 s. Após a correção, 50125993877 passou em 1 h 00 min 30 s (4248b85, Vite 205/205). Ciclo completo: 37,8 s desktop e 37,2 s mobile. Esses valores incluem a importação e a verificação, não apenas a espera pelo download.

Main 72b3a3f: [preflight](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50157019165) em 24 s e [CI](https://github.com/magnoClovis/nutrition-tracker/actions/runs/50157019123) em 1 h 05 min 11 s, ambos verdes. 1.602 unitários; legado 195 aprovados e 10 ignorados; Vite 205/205 e CSP aprovado. Ciclo completo do backup Vite: 52,9 s desktop e 1,2 min mobile (precisão do relatório).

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
