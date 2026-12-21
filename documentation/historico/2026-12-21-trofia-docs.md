# Trofia-Docs — Integração das reedições

### Revisão editorial 1.2 dos snapshots de setembro e novembro de 2026

- **Status:** em andamento.
- **Data de início:** 21/12/2026 (integração).
- **Data de conclusão:** não concluído.
- **Tempo decorrido:** pendente de merge
- **Minutos de CI:** pendente de merge
- **Propósito:** permitir a leitura e a edição dos relatórios com o padrão visual aprovado, preservando as datas de corte.
- **O que se planeja fazer:** substituir oito Word, incluir oito PDFs, conferir a navegação e os arquivos na main e registrar o resultado da integração.
- **Recursos/arquivos principais envolvidos:** `documentation/snapshots/2026-09-01/`, `documentation/snapshots/2026-11-01/` e os índices documentais.
- **O que foi feito:** os oito Markdown coincidem com as fontes da reedição. A revisão preserva os nomes dos DOCX e usa os mesmos nomes nos PDFs.
- **Validação:** 74 páginas em setembro e 123 em novembro. O Word exportou os PDFs com 213 entradas de índice, 189 retornos à página 2, 639 marcadores e 578 ocorrências de links para 192 destinos históricos. Os destinos foram verificados nas árvores Git das duas datas. A conferência visual abrangeu as 197 páginas em pranchas e ampliações pontuais. O texto normalizado dos diagramas foi conferido separadamente por causa da ordem de extração das caixas. O rótulo “Chamadas à IA” identifica o único ramo conectado ao Worker.
- **Limites:** as referências antigas sem arquivo no caminho citado, os padrões com curingas e os arquivos locais permanecem sem link. A validação não testou o acesso de leitores ao GitHub.
- **Alinhamento:** aguardando integração e conferência na main.
- **PRs/commits relacionados:** base `354981c`. Integração pendente de merge.
