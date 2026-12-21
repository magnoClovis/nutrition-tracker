# Trofia-Docs — Integração das reedições

### Revisão editorial 1.2 dos snapshots de setembro e novembro de 2026

- **Status:** concluído.
- **Data de início:** 21/12/2026 (integração).
- **Data de conclusão:** 21/12/2026.
- Tempo decorrido: 1 min 13 s
- Minutos de CI: 0 min 26 s (leve 0 min 26 s, pesado 0 min, não iniciado)
- **Propósito:** permitir a leitura e a edição dos relatórios com o padrão visual aprovado, preservando as datas de corte.
- **O que se planeja fazer:** substituir oito Word, incluir oito PDFs, conferir a navegação e os arquivos na main e registrar o resultado da integração.
- **Recursos/arquivos principais envolvidos:** `documentation/snapshots/2026-09-01/`, `documentation/snapshots/2026-11-01/` e os índices documentais.
- **O que foi feito:** os oito Markdown coincidem com as fontes da reedição. A revisão preserva os nomes dos DOCX e usa os mesmos nomes nos PDFs.
- **Validação:** 74 páginas em setembro e 123 em novembro. O Word exportou os PDFs com 213 entradas de índice, 189 retornos à página 2, 639 marcadores e 578 ocorrências de links para 192 destinos históricos. Os destinos foram verificados nas árvores Git das duas datas. A conferência visual abrangeu as 197 páginas em pranchas e ampliações pontuais. O texto normalizado dos diagramas foi conferido separadamente por causa da ordem de extração das caixas. O rótulo “Chamadas à IA” identifica o único ramo conectado ao Worker.
- **Limites:** as referências antigas sem arquivo no caminho citado, os padrões com curingas e os arquivos locais permanecem sem link. A validação não testou o acesso de leitores ao GitHub.
- **Alinhamento:** concluído conforme autorizado no PR #371. Na main em `7ca8043`, os 16 arquivos conferem byte a byte com a revisão 1.2, os oito Markdown históricos permanecem idênticos e os 24 links do índice têm destino válido. Preflight aprovado no PR (50775320632) e na main (50775459700).
- **PRs/commits relacionados:** base `354981c`. [PR #371](https://github.com/magnoClovis/nutrition-tracker/pull/371), primeiro commit `7c73578` às 09:58:09 UTC e merge `7ca8043` às 09:59:22 UTC. O preflight da main levou mais 28 s e foi contabilizado separadamente.
