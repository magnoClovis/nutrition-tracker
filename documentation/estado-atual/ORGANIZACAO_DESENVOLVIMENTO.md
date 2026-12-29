# Organização do desenvolvimento do Trofia

**Retrato de 29/12/2026 · referência: main em 9b6b293 (#414).** Consulte o [resumo](RESUMO-STATUS.md), o [histórico do Principal](../historico/2026-08-31-principal-arquitetura-ia-dados.md) e o [roadmap](ROADMAP.md) para verificar mudanças posteriores. Este guia registra a operação; prevalecem [AGENTS.md](../../AGENTS.md) e o [padrão documental](../PADRAO-DOCUMENTACAO.md).

## Quem decide e quem executa

Um produto, um repositório, uma main. Android e Web continuam prioritários. As nove conversas são especialidades sob uma coordenação, não nove implementações independentes. Nos títulos, usar espaços ao redor do hífen. Nos registros, manter o identificador técnico sem esses espaços. A coluna de ambiente retrata o diretório da conversa, não a disponibilidade para receber tarefas.

| Conversa | Chat-Origin | Responsabilidade e limite | Ambiente confirmado |
|---|---|---|---|
| Trofia - Principal | Trofia-Principal | Prioridades, domínio nutricional, arquitetura, integração, janelas e decisões de release com o responsável. | Diretório principal e worktrees por tarefa |
| Trofia - UIUX | Trofia-UIUX | Design, acessibilidade e comportamento compartilhado. Coordena alterações nativas com Nativo. | Transferida; #412 permanece no diretório da tarefa |
| Trofia - Bugs | Trofia-Bugs | Reprodução, diagnóstico causal, correção delimitada e prova da regressão. | Transferida |
| Trofia - Docs | Trofia-Docs | Consolidação editorial a partir de evidências, sem reescrever snapshots ou presumir conclusão. | Vinculada; transferência bloqueada |
| Trofia - Automações | Trofia-Automacoes | Relatórios e rotinas operacionais. Não duplicar a gestão da CI do QA. | Vinculada; transferência bloqueada |
| Trofia - Nativo | Trofia-Nativo | Capacitor, Android/iOS, permissões, plugins e artefatos. C12 autorizada apenas para análise. | Worktree própria |
| Trofia - QA | Trofia-QA | Cobertura, Playwright, isolamento de dados, tempos e CI. Não flexibiliza gates. | Worktree própria; piloto E5 |
| Trofia - Segurança | Trofia-Seguranca | Revisão de Firebase, Cloudflare, backend e privacidade técnica. Sem autorização operacional implícita. | Worktree própria, sob demanda |
| Trofia - Monetização | Trofia-Monetizacao | Futuras assinaturas e direitos multiplataforma. Não define preços nem inicia cobrança. | Worktree própria, sob demanda |

Nativo reúne as duas plataformas para evitar contratos divergentes de câmera, arquivos e notificações. A preparação contempla portabilidade, WebKit e viabilidade de Xcode em macOS remoto. Não significa que exista um app iOS validado. O primeiro lançamento público segue gratuito; datas de cobrança e benefícios promocionais não são compromissos.

## Vínculo, transferência e retomada

Uma worktree separa os arquivos em edição. **Vincular** permite ao chat usar o diretório; **transferir** altera o ambiente principal da conversa. Confirmar no Codex o diretório efetivo e no Git a base e a branch. O ícone sozinho não é prova. Uma worktree não é backup e não isola contas, portas, filas, serviços ou aparelhos.

Em 29/12, as quatro novas frentes receberam ambientes próprios. UIUX e Bugs foram transferidas após confirmar ociosidade e proteger o trabalho compartilhado. Nos dois casos foi conferida a continuidade da última conversa. Docs e Automações confirmaram ociosidade e vínculo, mas o Codex recusou a transferência por `pending composer state`, mesmo sem texto visível segundo o responsável. A causa não foi comprovada. Não apagar nem enviar rascunhos. Retomar quando o responsável indicar; conferir histórico, diretório, base e caminhos das automações. Até lá, usar explicitamente a base vinculada para trabalho novo. Não deslocar tarefas em curso.

## Fluxo para trabalho simultâneo

1. **Antes de editar:** priorizar pedidos diretos. Identificar responsável, escopo, arquivos compartilhados, consumidores e validação. Conferir PRs, alterações locais e base. Em diretório com HEAD destacado criar branch de tarefa antes de editar. Não assumir que outro chat recebeu a informação.
2. **Durante a tarefa:** registrar o plano completo no resumo. Reservar arquivos ou trechos conflitantes com o Principal. Se surgir um defeito de outra frente, encaminhar reprodução e evidência sanitizada, sem implementar em duplicidade.
3. **Antes de testar ou enviar:** verificar a main remota, sincronizar preservando mudanças e conferir o SHA integrado. Agrupar alterações compatíveis. Para testes autenticados, combinar janela, usar o coordenador, verificar lock e portas e devolver explicitamente a reserva. Sem reserva indefinida. Dispositivo físico também tem um titular por vez.
4. **Na entrega:** comunicar branch, SHA, PR, alterações, validações, falhas, dependências e próxima ação. Registrar evidências no corpo do PR, com Chat-Origin na última linha. Nenhuma função concede permissão automática para merge técnico, provisionamento ou publicação.
5. **No fechamento:** registrar tempo do primeiro commit ao merge e duração real dos runs, distinguindo leve/pesado, fila e tempo de jobs. Não somar jobs simultâneos como tempo corrido. Não criar PR sucessivo apenas para registrar a duração do próprio PR documental.

## Como interpretar o histórico

| Situação | Evidência necessária |
|---|---|
| Concluído e comprovado | Entrega validada no escopo declarado e registros obrigatórios integrados |
| Implementado localmente | Candidato identificável; não implica disponibilidade na main |
| Em desenvolvimento | Validação parcial, decisão ou etapa técnica em aberto |
| Planejado | Escopo descrito, ainda não iniciado |
| Bloqueado | Dependência explícita e critério para retomar |

Essas qualificações detalham os estados formais do resumo. Para a próxima edição do Docs, separar data do evento e data de integração, registrar limitações e não contar o mesmo trabalho em mais de uma frente. Ver [execução da CI](CI_INCREMENTAL.md) e [saldo e evidências](CI_OPT_POLITICAS.md).
