# CI-OPT-UI — preparação de campos

27/12/2026 — #394 integrado; dois casos do legado somaram 26.412 ms na main 52104412395 contra 73.103 ms em 52082268171, sem preparação; comparação observacional. desktop-shell.visual: TROFIA_SHELL_LAYOUT_MODE=by-theme mantém 1024/1280/1440/1920, dois temas e quatro abas por combinação. O plano agrupa 8 recargas em 2 por projeto e verifica o tema após redimensionar. A/B autenticado serial aprovado em 27/12: 12/12, 3 IDs iguais por ambiente e variante, sem skips, instabilidade ou erros globais. Vite 112.966 → 65.088 ms, legado 110.948 → 64.286 ms (arredondados, com preparação). Uma amostra por variante, sem extrapolar para a CI integral. Padrão by-theme; reversão com TROFIA_SHELL_LAYOUT_MODE=baseline.

27/12/2026 — #392 integrado, main 52082268171 e Pages 52092594390 verdes. A7 concluído para preparação de abertura das abas; comprovação local abaixo. Não extrapolar ganho para a suíte inteira.

27/12/2026 — Piloto Principal, isolado em app.smoke.spec.js e ci-preparation.cjs: TROFIA_NAV_PREPARATION=reduced reduz movimento somente na abertura dos 24 casos de abas, restaurando antes da interação. Agora padrão reduced, reversível com TROFIA_NAV_PREPARATION=baseline. Não muda produto nem testes de animação. Comparação: node scripts/ci-temporal-timing.cjs --navigation BASE.json REDUCED.json. A/B autenticado serial em d2bbaf2: 100/100, quatro grupos de 25 incluindo preparação, zero falhas, pulos ou instabilidade. Mesmos 24 IDs por ambiente. Vite 154.645 → 104.053 ms; legado 135.567 → 91.555 ms (arredondados). Uma amostra por variante, sem extrapolar para a CI integral.

## 26/12/2026 — extensão local pelo Principal, base 067208f

26/12/2026 — A/B local 87c380f: 68/68 limpos (quatro rodadas de 17, IDs pareados). Legado 388901,964 → 334914,945 ms; Vite 395766,811 → 350320,354 ms. Uma amostra por variante, sem inferir ganho da CI inteira. Gate remoto pendente.

Rodadas seriais no coordenador oficial, sem skips, falhas ou retries. Soma dos 16 cenários sem preparação nem espera externa, em ms: legado 344344 → 286959 (setup 8273 → 4847), Vite 352765 → 307124 (setup 6432 → 6852). Reservas respectivas 51937776310, 51938794363, 51939801037 e 51940658670 encerradas. Vite: mesmo build, 852 módulos, 16 arquivos verificados. Ordem fixa de referência antes da combinação; variações de rede e cache não foram isoladas. Não cobre o teste de idiomas de TemporalField nem dispositivo físico.

Com dependências instaladas, node scripts/ci-field-batch.cjs compara as listas em paralelo, sem login. Só após reserva, configuração local e build Vite, executar individualmente com --run seguido de legacy ou vite e baseline ou combined. Uma rodada por vez, com coordenador oficial, sem trace. JSON local separado em test-results/fields-*/report.json; não publicar. Exigir preparação e 16 passagens limpas por rodada, comparar tempos dentro do mesmo ambiente e preservar falhas. Sem CI remota para este comando. Reverter pela variante baseline.

Além dos quatro recortes originais, consolidar a primeira aplicação de tema e português em desktop-shell, RV-11 de i4b-add-sheet, choice-field, metrics-choice-field, pantry-choice-field, generic-dialog, searchable-choice-field e selection-controls. Preservados os sinalizadores individuais de tema, ambos os temas, larguras, verificações de idioma e testes de persistência. Não mexer em navegação do produto ou em recargas sob teste. RV-11 agora também aguarda o fim da abertura pelo helper comum.

Em scripts/check-ui-field-preparation.cjs com DOM e armazenamento simulados: em cada largura inicial (1280 e 390), shell 9 → 8, seis pares 3 → 2 e seleção 5 → 4, total dos oito 32 → 24. A/B autenticado ainda necessário nos dois ambientes. Para comparar, usar TROFIA_CI_FIELD_PREP=baseline e depois combined; para reverter integralmente, restaurar as preparações anteriores. Não é uma medição de tempo real.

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

## Validação autenticada do Principal — 22/12/2026

Após o piloto, a branch CI-OPT passou a usar combined por padrão. Para restaurar o comportamento anterior, definir TROFIA_CI_FIELD_PREP=baseline no processo. A configuração só altera a preparação de quatro testes; não muda o aplicativo, as trocas de idioma, os limites nem as asserções.

Em 074fe44, quatro execuções seriais com o coordenador, em ordem Vite baseline/combined, legado baseline/combined. Cada uma passou 14 cenários (7 em desktop e móvel) e uma preparação, sem skips, instabilidade reportada ou falhas. Baseline explícito selecionava o mesmo ramo da variável ausente no piloto.

| Configuração | Baseline | Combined | Redução observada |
|---|---:|---:|---:|
| Vite | 353,801 s | 322,493 s | 8,85% |
| Legado | 349,617 s | 319,585 s | 8,59% |

Na soma dos oito casos diretamente alterados: 206,388 → 179,111 s no Vite; 204,830 → 177,072 s no legado. Uma amostra por modo, ordem fixa; rede, sessão e cache podem variar. Sem extrapolar para a CI integral ou afirmar equivalência de gravações não observadas. O contrato offline confere gravações e a seleção padrão. Ainda é necessário o gate remoto integrado.

## Protocolo original do piloto

1. Coordenar a conta e executar em série na mesma árvore com o mesmo ambiente. Comparar a variável TROFIA_CI_FIELD_PREP ausente com o valor combined. Manter a variável restrita ao processo de teste.
2. Em legado e Vite, verificar os sete cenários dos três specs em desktop e mobile. Comparar duração, erros críticos, restauração de sessão, alternância de temas, idioma, escrita e estado da fixture. Não contabilizar preparação compartilhada como um caso funcional.
3. Exigir resultados equivalentes, sem alterar limites, tentativas ou asserções. Em divergência, retirar a variável e preservar a evidência. Coordenar a integração com o Principal e manter CI integral antes do merge.

## Dupla conferência local em 22/12/2026

A base ca19c17 e o piloto 5ee87a7 apresentaram listas idênticas de 221 casos por configuração em legado e Vite, comparando projeto, arquivo e títulos após retirar números de linha e coluna. A lista inclui a preparação. Isso verifica descoberta, sem comprovar execução ou equivalência das asserções. As três matrizes de idioma ficaram inalteradas. O segundo ensaio offline confirmou 36 → 28 recargas.

### Inventário e cuidados na próxima janela

O inventário estático do Principal aplicado aos 28 specs do piloto, incluindo cutover, encontrou 62 ocorrências de openApp, 23 de page.reload, 35 de setAppLanguage, 3 de criação de contexto e 5 de espera fixa. As chamadas internas de auxiliares e o número de iterações ficam de fora. A extração do código para um auxiliar pode mudar essas contagens mesmo sem ganho real.

- Revisar primeiro choice-field, metrics-choice-field, pantry-choice-field, searchable-choice-field, generic-dialog e selection-controls. Há configuração de português antes da matriz de temas. Conferir as preferências de cada fixture e o estado inicial, sem copiar uma configuração comum às cegas.
- Rever separadamente desktop-diary, desktop-shell, i4-create-menu e i4b-add-sheet. Preservar isolamento do Diário, dimensões, foco e a ordem de abertura. Não misturar o teste de repetição com o de temas.
- Os cinco pontos de espera explícita estão em authenticated-flows (2), backup-preview-diagnostic (1) e cutover-visual-matrix (2). Não remover aguardas de sincronização, limpeza ou transição sem prova específica. Manter movimento normal nas provas visuais até comparar nos dois modos.
- Não dispensar o legado pela mera igualdade das listas. Preservar a inicialização clássica, recuperação de sessão, múltiplas abas e os caminhos específicos de cada carregador.

### Conferência de integração

Em 3a3b14e os 23 testes locais de CI-OPT passaram. Os seis do incremental 5e2da51 passaram isoladamente. O piloto agora cobre o menu I4-A no Diário. Na consulta por arquivo, Diário e componentes ChoiceField ainda exigem integral no piloto, enquanto o incremental propõe seleção menor em rascunho. Despensa sugere seis arquivos em vez de quatro. A comparação deve confrontar a seleção com resultados integrais antes de promover a política.

Na leitura em memória do relatório real da tentativa 1 do #368 (artefato 17490753769), o analisador reconheceu 217 casos limpos e quatro inesperados, sem repetição ou salto. Isso não autentica a procedência do inventário nem autoriza reaproveitamento. Nos 30 commits pelo primeiro pai até ca19c17, a simulação de impacto contou 16 R0 e 14 R5. Nenhuma economia de tempo foi atribuída.
