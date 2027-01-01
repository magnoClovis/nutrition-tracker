# Wear OS — plano de validação e aceite

[Roteiro](WEAR_OS_ROADMAP.md) · [Estado e evidências](WEAR_OS_STATUS.md) · [Contrato de sincronização](WEAR_OS_ARQUITETURA.md)

**Nenhum teste do relógio foi iniciado.** Esta é a lista de provas para a implementação futura. A aprovação documental não habilita aparelho, conta, instalação, distribuição nem acesso a serviços de saúde.

## Matriz de provas

| Etapa | Prova mínima futura | Reprovar se |
| --- | --- | --- |
| W01 | Rastrear um registro do toque até o Diário. Documentar versões do telefone e do Watch 7, comportamento de C26-B se disponível e critérios de latência e bateria. | Uma hipótese de segundo plano ou permissão for tratada como fato. |
| W02 | Emuladores circulares pequeno e grande: telas, rolagem, voltar, TalkBack, texto ampliado e PT/EN/ES. Comparar compilação do celular antes/depois. | Houver corte, ação inacessível, dependência de cor ou impacto em Android/Web. |
| W03 | Simular pacote ausente, variante de teste versus produção, recusa de vínculo, protocolo incompatível, reinstalação e troca A → B. | A conta B puder ver dados ou receber operação de A. |
| W04 | Injetar interrupção antes de gravar, depois de gravar e antes do recibo. Reordenar e repetir eventos e testar reinício dos dois lados. | O mesmo ID produzir dois efeitos, uma edição concorrente desaparecer ou surgir confirmação falsa. |
| W05 | Executar o roteiro físico abaixo. Conferir ID lógico e totais por dia, inclusive após desfazer. | Um registro pendente sumir, duplicar, mudar de data ou excluir outro copo. |
| W06 | Comparar com o mesmo dia no telefone e na Web: dia vazio, metas ausentes, meta excedida, edição, troca de fuso e resumo desatualizado. | Houver diferença fora das regras de arredondamento ou dado antigo sem indicação. |
| W07 | Conferir cartões e mostrador compatível, lembrete espelhado e ações, telefone bloqueado, permissões negadas, modo silencioso, logout e consumo em uso real. | Houver aviso duplicado, registro pela dispensa, exposição indevida ou falha nos critérios da W01. |
| W08 | Ensaiar itens excluídos, mudança de dose e unidade, destino manual, data do peso, cancelamento e reenvio por tipo. | Registrar automaticamente um valor não confirmado ou um item obsoleto. |
| W09 | Simular permissão negada, frase ambígua, texto corrigido, cota excedida, indisponibilidade de IA, cancelamento e confirmação. | Um erro consumir nova tentativa sem decisão ou gravar refeição sem confirmação. |
| W10 | Matriz de fonte, tipo e consentimento: duas origens do mesmo evento, revogação, nova leitura e desconexão. | Houver duplicidade, acesso após revogar ou mudança de meta fora de escopo. |

## Roteiro físico do primeiro copo — Galaxy Watch 7

1. Com autorização de teste e uma conta isolada, anotar o estado inicial dos dias afetados, versões, vínculo e fuso. Garantir recuperação antes de qualquer escrita. Não expor dados pessoais na evidência.
2. Registrar 250 ml conectado. Conferir o progresso local, a confirmação no telefone e uma única entrada na Web. Repetir com o telefone bloqueado.
3. Desconectar o relógio de todos os transportes aplicáveis. Registrar 200 ml no relógio e 150 ml no celular. Reiniciar o relógio e conferir a pendência.
4. Reconectar e interromper a confirmação depois da gravação. Reenviar o mesmo evento: o acréscimo desta etapa deve continuar em 350 ml. Desfazer os 200 ml, preservando os 150 ml e o registro anterior.
5. Testar também cancelamento offline, dois copos legítimos iguais, virada de dia, fuso e horário de verão. Distinguir app minimizado, processo encerrado, parada forçada e reinício. Medir até a confirmação e registrar quando for preciso reabrir o celular.
6. Com identidades de teste isoladas, sair de A e entrar em B com pendência de A. Bloquear a entrega em B. Depois do ensaio, restaurar somente os registros de teste e confirmar em sessão nova. Sem prova de restauração, interromper novas gravações.

## Regra de entrega

- Durante o desenvolvimento, executar primeiro o recorte afetado. Testar contratos com dados simulados; reservar uma janela coordenada somente quando precisar de conta. Não acrescentar testes do relógio a mudanças Web sem dependência comprovada.
- Seguir [CI incremental](CI_INCREMENTAL.md) e [padrão documental](../PADRAO-DOCUMENTACAO.md). Inventariar consumidores de sessão, persistência, lembretes, backup e integrações antes de mudar contratos. Não substituir o gate técnico vigente por amostras. Nenhum workflow novo está sendo proposto como já ativo.
- Guardar na [linha de status](WEAR_OS_STATUS.md) a referência à evidência: data, responsável, SHA/base, combinação de versões, ambiente, rede, passos, esperado, observado, resultado e pendências. Separar simulação, emulador, aparelho e produção.
- Antes de propor distribuição: revisar assinatura, identificadores e códigos de versão, compatibilidade do par, privacidade, permissões, instalação limpa, atualização e reversão. Confirmar que desativar a integração preserva o telefone e as pendências recuperáveis. Acompanhar bateria por comparação com o mesmo relógio sem o recurso em condições equivalentes.
- Bloqueadores: perda, duplicidade, troca de conta, violação de consentimento, regressão no celular ou ausência da prova física exigida. A decisão de publicar é separada da conclusão de engenharia.
