# Despensa — prevenção de duplicados

21/12/2026 · Trofia-Principal · A–C integradas; conferência física pendente. D–E não iniciadas.

## Integração de A, B e C — #361

Primeiro commit `44c55be` em 17/12 às 19:37:38 UTC, merge `354981c` em 21/12 às 08:53:27 UTC. Tempo decorrido: 3 d 13 h 15 min 49 s. Minutos de CI: 6 h 36 min 18 s (2 min 50 s leve + 6 h 33 min 28 s pesado). Soma das durações dos runs do PR, não tempo de calendário ou cobrança. A CI da main não entra nessa soma.

| SHA | Preflight aprovado | CI integral | Resultado da CI |
|---|---:|---:|---|
| 44c55be | 50140410175 | 50140411643 | Falha de backup |
| f5cc971 | 50169889485 | 50169889509 | Aprovada após #359 |
| 2717e3f | 50241198812 | 50241198811 | Falha |
| ad72ac0 | 50241851426 | 50241851744 | Falha |
| 34e560c | 50272084708 | 50272084677 | Aprovada após #365 |
| 6918d99 | 50754062820 | 50754062818 | Aprovada com a base 5a2afd4 |

**Após o merge:** preflight `50764278963` aprovado; CI integral `50764278973` aprovada: legado 199 + 10 skips; Vite 208/209 na primeira tentativa (navegação fora do viewport após Escape no seletor de ingredientes), 209/209 na repetição do job Vite/CSP sem mudança do SHA. Pages `50778311575` aprovado em `cd97e61` após #371 e #372. Antes de integrar #368, conferir leitura de código, busca explícita por nome e produto sem código em `applyFoodDbProduct`. Descartar não pode criar um alimento ou reutilizar o código anterior.

**UI/UX · #368.** A integração local 86b27ea preservou a revisão de duplicatas ao salvar um resultado externo. A CI integral 50790540041 passou em eea7ff8. A versão 39 está em teste interno e a conferência física permanece pendente.

## A — Identificação local

Por lote, indexar códigos com 8, 12, 13 ou 14 dígitos (zeros à esquerda até 14), nome normalizado e faixas logarítmicas de energia adjacentes. Código ou nome igual basta para sugerir revisão, nunca para determinar identidade. Não há hash, IA ou consulta remota para procurar candidatos.

Comparar por 100 g ou 100 ml, nunca entre massa e volume. Unidade sem peso só admite comparação de nome/código; com peso médio positivo, converter o valor unitário para 100 g. Campos ausentes não contam como zeros. Exigir energia e proteína em comum. Metade ou mais das palavras de pelo menos três letras do nome maior deve coincidir para usar a janela de 8%; se só há uma palavra compartilhada entre nomes compostos, exigir um terceiro nutriente. Sem essa evidência, exigir quatro campos comuns, dois positivos e janela de 4%. Cada campo comum deve respeitar a janela relativa ao maior valor ou a tolerância absoluta (5 kcal, 0,05 g de sal, 0,25 na unidade dos demais). São heurísticas de produto ajustáveis, não equivalência clínica.

## B — Decisão

Cadastro manual, foto de rótulo, busca e código convergem no salvamento. A edição exclui o próprio ID. O diálogo segue o padrão combinado com UIUX: 390 px no máximo, temas claro/escuro, ações empilhadas, teclado e retorno Android. Os três primeiros candidatos têm prioridade; os demais podem ser expandidos. Dados antigos sem código continuam comparáveis. Não altera o Diário nem o histórico de consumo.

A ação intermediária explicita o que será descartado: “Descartar novo cadastro” não grava o novo alimento; “Descartar alterações” encerra a edição sem apagar o original; “Pular este item” ignora somente o candidato atual de CSV ou backup e continua a revisão do lote.

## C — Lotes

CSV no cadastro vazio: cabeçalho name,unit,kcal100,protein100; g/ml por 100, un por unidade. Peso unitário em unitWeightG, código em barcode. Vírgulas em campos entre aspas são aceitas; uma linha por alimento. Revisar contra os existentes e os aceitos anteriormente. Cancelar descarta o lote pendente inteiro. Não há escolha automática por nome.

Backup JSON: Anexar mantém IDs já protegidos por #358, revisa entradas novas e relê a despensa antes de gravar; se mudou, interrompe. Substituir considera somente duplicados internos, pois o usuário escolheu remover a coleção anterior. Cancelar antes das escritas também cancela as demais categorias selecionadas. Isso não cria transação nem rollback após o início das gravações.

## D e E — escopo futuro

D: auditoria sob demanda dos pares já salvos, sem excluir automaticamente. E: lembrar pares confirmados como diferentes e invalidar a exceção após alteração relevante. Nesta versão não há varredura retroativa nem persistência das decisões.

## Integração com RV-09 — 18/12/2026

No editor aberto pelo registro da refeição, voltar preserva o formulário; descartar o novo cadastro não cria nem seleciona um ID novo; salvar mesmo assim devolve o alimento criado à busca da UIUX. A importação CSV só aparece no editor vazio da biblioteca. O contrato UMD/ESM testa essa separação.

No #361, a CI 50140411643 falhou em três cenários de backup antes da otimização do #359; a 50169889509 passou em f5cc971 (205/205 Vite). A integração com b0a6e4e exigiu nova CI (ver matriz acima). Em Chromium isolado com dados fictícios, o diálogo em PT (390 px, claro/escuro), ES (320 px) e EN (360 px) não apresentou rolagem horizontal; em ES houve rolagem vertical interna. As três ações foram exercitadas. Isso não substitui aprovação visual nem prova em Android.

## Evidência e limites

Testes locais: 1.606 unitários, build Vite válido. Medianas de cinco execuções Node para um cadastro sintético incluindo índice, com energia e macros variáveis: 500 itens 1,16 ms; 1.000 em 2,53 ms; 5.000 em 7,96 ms; 10.000 em 16,62 ms. Sem renderização nem rede. Lotes densos podem concentrar candidatos; não extrapolar para Android. Pendentes aprovação visual no aparelho e calibração de falsos alertas.
