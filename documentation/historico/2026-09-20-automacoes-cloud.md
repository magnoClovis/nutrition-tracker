# Automações cloud do Trofia

### [AUT-CLOUD-2] - Separação das métricas de CI no relatório semanal

- **Status:** em andamento.
- **Data de início:** 20/09/2026.
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** pendente de merge.
- **Minutos de CI:** pendente de merge.
- **Propósito:** eliminar a duplicação de métricas entre o relatório geral do projeto e o acompanhamento especializado de consumo de CI, preservando uma leitura mais direta de cada e-mail.
- **O que se planeja fazer:** retirar minutos e classes de CI do relatório semanal; confirmar que o relatório dedicado cobre consumo, composição, tendência, cotas e custos simulados; reduzir a entrada do relatório semanal para evitar nova rejeição por limite de tokens.
- **Recursos/arquivos principais envolvidos:** `scripts/trofia-cloud-automation.mjs`, OpenAI Responses API, GitHub Actions e Gmail API.
- **O que foi feito:** removida do relatório semanal a consulta de runs de Actions e todas as apresentações de CI no HTML, rodapé e texto simples; adicionada instrução explícita para a síntese não reproduzir métricas de CI; mantidas no relatório dedicado as métricas de consumo acumulado, CI leve/pesado, runs, jobs, média diária, projeção mensal, comparação com cotas, excedente, custo estimado e detalhamento por workflow; reduzido de 180.000 para 80.000 caracteres o teto documental enviado à síntese semanal.
- **Alinhamento:** pendente de validação e merge.
- **PRs/commits relacionados:** não determinado; alteração ainda não enviada a PR.
