---
description: Revise uma mudança de endpoint do DMS antes de integrá-la.
name: review-dms-endpoint
argument-hint: endpoint ou fluxo a revisar
agent: agent
---

Revise a implementação de `${input:fluxo:endpoint ou fluxo}` neste DMS.

- Siga `.github/copilot-instructions.md` e a Clean Architecture existente.
- Verifique validação de entrada, respostas HTTP, erros de filesystem e cobertura de testes.
- Para upload e download, confira nomes de arquivo controlados pelo servidor e proteção contra path traversal.
- Execute os testes relevantes e relate somente problemas concretos com arquivo e linha.
- Não altere arquivos; apresente primeiro os achados e as sugestões.
