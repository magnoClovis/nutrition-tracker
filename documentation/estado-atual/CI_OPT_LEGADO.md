# CI-OPT-D — O que a bateria legada ainda protege

Auditoria estática de 21/12/2026 na árvore local `b4b9331`, anterior à integração de #367 e #368. Não mede tempo nem prova equivalência funcional. Nenhuma suíte foi removida.

## Evidências e destino proposto

22/12/2026 — após #367 e piloto UIUX, nova descoberta local em 4495d5f: 221 casos por configuração, 221 comuns, nenhum exclusivo nem contrato divergente na listagem. A CI integral 50973578206 em 8d8442e, anterior ao piloto, executou 211 com sucesso e pulou 10 no legado, versus 221 no Vite. Descoberta não detecta todos os skips em execução. Manter ambas até conferir os ramos.

| Verificação | Evidência na árvore | Decisão antes da migração |
|---|---|---|
| Seleção comum | `playwright.config.js:12–13,38–56` e `playwright.vite.config.js:1–16`: Vite herda auth-setup, desktop e mobile. Dos 28 arquivos *.spec.js inventariados, 27 ficam fora da matriz de comparação e são candidatos comuns. | Comparar casos, não apenas arquivos. A busca por skip, nome do projeto, portas, baseURL e detecção de app.js não revelou cenário comum explicitamente exclusivo do legado. |
| Inicialização | `tests/fixtures/index.legacy.html:367` carrega app.js por scripts clássicos (8765); `index.html:316` parte de src/main.jsx e o servidor Vite usa dist (8766). | Preservar prova mínima de inicialização, ordem dos scripts e ponte global enquanto houver consumidor do carregador. Não confundir sua retirada com remoção de módulos compartilhados. |
| Sessão | `tests/smoke/auth.setup.js:85–111` trata perfil incompleto e guarda IndexedDB. A mesma preparação pode executar ramos diferentes. | Validar restauração, sessão fria e recuperação de perfil no Vite; não inferir equivalência a partir de um setup verde. |
| Exclusivos modulares | Em `tests/smoke/authenticated-flows.spec.js:37,57,77,205` há desvios para cache, offline, múltiplas abas e C24; `backup-preview-diagnostic.spec.js:31` exige diagnóstico modular. | Cinco desvios por projeto explicam potencialmente dez skips nos dois projetos. Confirmar motivos nos relatórios; proteção Vite obrigatória. |
| Mesmo título, cobertura distinta | `tests/smoke/choice-field.visual.spec.js:142–150` verifica tela de imagem somente sem o carregador antigo. | Comparar também asserções condicionais. Manter o fluxo de imagem no Vite. |
| Comparação exclusiva | `playwright.cutover.config.js:5,25,32` serve duas origens; `tests/smoke/cutover-visual-matrix.spec.js:346–390` compara erros, DOM, estilos e pixels. | Excluída do smoke habitual, mas presente no npm test. Manter separada até haver referências visuais aprovadas por idioma, tema e viewport. Pages testa apenas orquestração, não substitui essa matriz. |

## Condições para reduzir a bateria

23/12/2026 — D5 iniciada sem cortar cobertura. Após build Vite local, node scripts/ci-public-parity.cjs rodou initial-loading e registration-progressive sem credenciais, sem dependências autenticadas e com quatro workers. Legado 26/26 em 52.028 ms; Vite 26/26 em 52.006 ms. IDs e contratos listados coincidiram, sem skips, retries ou erros. A decisão continua retain-both fora do recorte; a ferramenta não autoriza retirada. Antes do corte faltam asserções condicionais e relatórios completos autenticados na mesma base, revisão da UIUX e validação dos consumidores do carregador.

Recorte local adicional de 22/12: 28/28 em app-entry, initial-loading, release-version e smoke-server-shutdown. Preflight sem avisos e diff limpo.

22/12/2026 — piloto D3/D4 em base 531a689. Metadata explícita das configurações e runtime-contract.cjs impedem transformar falta de capacidade modular em skip no Vite em authenticated-flows, backup-preview-diagnostic e choice-field. A ordem final dos scripts e a montagem clássica têm prova estática adicional. retirementTrial confronta relatórios com IDs e skips revisados; mesmo no melhor caso exige revisão humana e preservação de bootstrap, Vite, CSP e cutover. Listagem pública: 221 casos comuns, sem diferença de contrato, 118 skips declarados sem credenciais; não equivale à execução autenticada. Nenhuma suíte desligada.

Ensaio de 22/12/2026: executar a partir de checkout confiável já instalado, com Node e o caminho do script scripts/ci-legacy-review.cjs. O CLI importa specs em --list --reporter=json para as duas configurações, sem iniciar navegador, conta ou servidor. Não executar código de PR não confiável. A saída restringe-se a totais, nomes de arquivos de teste e linhas para revisão.

Em 5e2da51: 209 entradas por configuração, incluindo preparação. Mesmo projeto, arquivo, hierarquia e título nas 209; zero exclusivas ou diferenças nos metadados comparados. Zero skips declarados na descoberta não significa zero skips em execução: o status skipped bruto de --list não serve para contá-los. A triagem encontrou o skip de preparação sem credenciais, quatro desvios em authenticated-flows, um em backup-preview-diagnostic e condição em choice-field.visual. A busca textual não inspeciona helpers transitivos nem prova execução de ramos. A suíte da base integrada precisa de nova comparação; não aplicar as contagens a outra árvore.

1. Repetir inventário na base integrada. Obter listas independentes e relatórios completos do mesmo conteúdo, configuração, navegador e dados iniciais isolados. Comparar por caminho, hierarquia, caso e projeto; não usar título isolado. Investigar ausências, skips, instabilidade e diferenças de preparação. Nunca exportar dados de sessão.
2. Para cada diferença, registrar consumidor, asserção equivalente e teste que detecta a quebra. Conferir os quatro consumidores diretos da fixture em tests/unit: app-entry, initial-loading, release-version e smoke-server-shutdown. Manter testes de compatibilidade de dados antigos mesmo se o loader sair.
3. Antes de alterar o fluxo, preservar preflight, unitários, Worker, Functions, diagnóstico de falhas e serialização da conta em `.github/workflows/ci.yml:101–184`. Rever dependências, condição de sucesso, scripts de package.json e seleção do #367. Manter CSP, publicação Pages e testes específicos Android independentes.
4. Fazer comparação controlada antes do corte, revisar com UIUX e medir tempo e regressões na mesma base. Qualquer lacuna não justificada mantém a bateria integral. Se surgir divergência após migração, restaurar a etapa legada e investigar antes de novo corte.
