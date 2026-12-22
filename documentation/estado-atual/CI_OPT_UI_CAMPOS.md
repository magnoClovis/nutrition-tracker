# CI-OPT-UI — preparação de campos

Piloto local sobre ca19c17. Em quatro testes visuais a configuração de português recarregava a página imediatamente antes da primeira recarga de tema. O modo opcional grava o tema antes da preparação de português e usa a recarga de setAppLanguage para aplicar ambos. Cada tema posterior continua recarregando. A configuração normal continua disponível por padrão.

## Medição de 22/12/2026

Executar `node scripts/check-ui-field-preparation.cjs` com Chromium do Playwright. Cada par usa páginas isoladas e uma origem interceptada sem servidor. A contagem exclui a navegação inicial. A página simulada confirma idioma persistido, uma gravação, preferências, temas e chamada da verificação de sessão. Não mede restauração real, autenticação ou latência do Firebase.

| Cenário | Original | Combinado |
| --- | ---: | ---: |
| Busca RV-10 | 3 | 2 |
| Quantidade decimal | 5 | 4 |
| Data e hora | 5 | 4 |
| Medidas | 5 | 4 |
| Total por largura inicial | 18 | 14 |

Somando as larguras iniciais de 1280 e 390 px, foram 36 recargas no modo original e 28 no combinado. As matrizes PT/EN/ES ficam fora dessa conta e continuam com todas as trocas. Os quatro cenários nos dois projetos e nas duas configurações representam potencial de 16 recargas evitadas por execução integral. Nenhum ganho em minutos confirmado.

## Antes de ativar

1. Coordenar a conta e executar em série na mesma árvore com o mesmo ambiente. Comparar a variável TROFIA_CI_FIELD_PREP ausente com o valor combined. Manter a variável restrita ao processo de teste.
2. Em legado e Vite, verificar os sete cenários dos três specs em desktop e mobile. Comparar duração, erros críticos, restauração de sessão, alternância de temas, idioma, escrita e estado da fixture. Não contabilizar preparação compartilhada como um caso funcional.
3. Exigir resultados equivalentes, sem alterar limites, tentativas ou asserções. Em divergência, retirar a variável e preservar a evidência. Coordenar a integração com o Principal e manter CI integral antes do merge.
