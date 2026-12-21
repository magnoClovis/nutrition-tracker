# CI-OPT-D — O que a bateria legada ainda protege

Auditoria estática de 21/12/2026 na árvore local `b4b9331`, anterior à integração de #367 e #368. Não mede tempo nem prova equivalência funcional. Nenhuma suíte foi removida.

## Evidências e destino proposto

| Verificação | Evidência na árvore | Decisão antes da migração |
|---|---|---|
| Seleção comum | `playwright.config.js:12–13,38–56` e `playwright.vite.config.js:1–16`: Vite herda auth-setup, desktop e mobile. Dos 28 arquivos *.spec.js inventariados, 27 ficam fora da matriz de comparação e são candidatos comuns. | Comparar casos, não apenas arquivos. A busca por skip, nome do projeto, portas, baseURL e detecção de app.js não revelou cenário comum explicitamente exclusivo do legado. |
| Inicialização | `tests/fixtures/index.legacy.html:367` carrega app.js por scripts clássicos (8765); `index.html:316` parte de src/main.jsx e o servidor Vite usa dist (8766). | Preservar prova mínima de inicialização, ordem dos scripts e ponte global enquanto houver consumidor do carregador. Não confundir sua retirada com remoção de módulos compartilhados. |
| Sessão | `tests/smoke/auth.setup.js:85–111` trata perfil incompleto e guarda IndexedDB. A mesma preparação pode executar ramos diferentes. | Validar restauração, sessão fria e recuperação de perfil no Vite; não inferir equivalência a partir de um setup verde. |
| Exclusivos modulares | Em `tests/smoke/authenticated-flows.spec.js:37,57,77,205` há desvios para cache, offline, múltiplas abas e C24; `backup-preview-diagnostic.spec.js:31` exige diagnóstico modular. | Cinco desvios por projeto explicam potencialmente dez skips nos dois projetos. Confirmar motivos nos relatórios; proteção Vite obrigatória. |
| Mesmo título, cobertura distinta | `tests/smoke/choice-field.visual.spec.js:142–150` verifica tela de imagem somente sem o carregador antigo. | Comparar também asserções condicionais. Manter o fluxo de imagem no Vite. |
| Comparação exclusiva | `playwright.cutover.config.js:5,25,32` serve duas origens; `tests/smoke/cutover-visual-matrix.spec.js:346–390` compara erros, DOM, estilos e pixels. | Excluída do smoke habitual, mas presente no npm test. Manter separada até haver referências visuais aprovadas por idioma, tema e viewport. Pages testa apenas orquestração, não substitui essa matriz. |

## Condições para reduzir a bateria

1. Repetir inventário na base integrada. Obter listas independentes e relatórios completos do mesmo conteúdo, configuração, navegador e dados iniciais isolados. Comparar por caminho, hierarquia, caso e projeto; não usar título isolado. Investigar ausências, skips, instabilidade e diferenças de preparação. Nunca exportar dados de sessão.
2. Para cada diferença, registrar consumidor, asserção equivalente e teste que detecta a quebra. Conferir os quatro consumidores diretos da fixture em tests/unit: app-entry, initial-loading, release-version e smoke-server-shutdown. Manter testes de compatibilidade de dados antigos mesmo se o loader sair.
3. Antes de alterar o fluxo, preservar preflight, unitários, Worker, Functions, diagnóstico de falhas e serialização da conta em `.github/workflows/ci.yml:101–184`. Rever dependências, condição de sucesso, scripts de package.json e seleção do #367. Manter CSP, publicação Pages e testes específicos Android independentes.
4. Fazer comparação controlada antes do corte, revisar com UIUX e medir tempo e regressões na mesma base. Qualquer lacuna não justificada mantém a bateria integral. Se surgir divergência após migração, restaurar a etapa legada e investigar antes de novo corte.
