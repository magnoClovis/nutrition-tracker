# Despensa — prevenção de duplicados

17/12/2026 · Trofia-Principal · Planejamento inicial de A–C e D–E.

**Integração de A–C em 21/12/2026.** O PR #361 foi mesclado em 354981c às 08:53:27 UTC após aprovação do preflight 50754062820 e da CI 50754062818 de 6918d99. A CI pós-merge 50764278973 e as métricas finais pertencem ao fechamento da frente Principal. O trabalho local de UI/UX em 86b27ea inclui a revisão de duplicatas ao salvar um resultado externo. Ainda não integra a main.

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

No #361, a CI 50140411643 falhou em três cenários de backup antes da otimização do #359; a 50169889509 passou em f5cc971 (205/205 Vite). A integração com b0a6e4e exige nova CI. Em Chromium isolado com dados fictícios, o diálogo em PT (390 px, claro/escuro), ES (320 px) e EN (360 px) não apresentou rolagem horizontal; em ES houve rolagem vertical interna. As três ações foram exercitadas. Isso não substitui aprovação visual nem prova em Android.

## Evidência e limites

Testes locais: 1.606 unitários, build Vite válido. Medianas de cinco execuções Node para um cadastro sintético incluindo índice, com energia e macros variáveis: 500 itens 1,16 ms; 1.000 em 2,53 ms; 5.000 em 7,96 ms; 10.000 em 16,62 ms. Sem renderização nem rede. Lotes densos podem concentrar candidatos; não extrapolar para Android. Na data do ensaio estavam pendentes CI, validação visual em telas estreitas, temas e idiomas, teste físico e calibração de falsos alertas.
