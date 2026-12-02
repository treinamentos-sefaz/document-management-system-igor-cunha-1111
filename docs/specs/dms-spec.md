# Especificação - Document Management System

## 1. Objetivo

Permitir que usuários enviem, listem e baixem documentos armazenados no filesystem local.

## 2. Escopo

### Dentro do escopo

- Upload local de documentos.
- Listagem dos metadados dos documentos enviados.
- Download de um documento pelo identificador.
- Identificação do proprietário nos metadados.

### Fora do escopo

- Provedores de armazenamento externos ou em nuvem.
- Autenticação, autorização e versionamento de documentos.
- Persistência de metadados após reiniciar o backend.

## 3. Requisitos funcionais

| ID | Requisito |
| --- | --- |
| RF-01 | O usuário pode enviar um documento por `multipart/form-data`. |
| RF-02 | O usuário pode listar os metadados dos documentos enviados. |
| RF-03 | O usuário pode baixar um documento pelo identificador. |
| RF-04 | O sistema retorna erro claro para upload sem arquivo, documento inexistente e arquivo acima do limite. |

## 4. Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF-01 | Arquivos são gravados no filesystem local com Multer e `diskStorage`. |
| RNF-02 | Metadados permanecem em memória nesta fase. |
| RNF-03 | Diretório de upload, limite de arquivo e porta são configuráveis por ambiente. |
| RNF-04 | O identificador gerado pelo servidor, e não o nome fornecido pelo cliente, determina o caminho armazenado. |

## 5. Modelo de dados

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | string | Identificador UUID do documento. |
| `originalName` | string | Nome original para exibição e download. |
| `size` | number | Tamanho em bytes. |
| `uploadedAt` | string | Data/hora do upload em ISO 8601. |
| `owner` | string | Identificador informado pelo cliente ou `anonymous`. |

## 6. Contratos de API

### `POST /upload`

Recebe o campo `file` em `multipart/form-data` e retorna HTTP 201 com os metadados do documento.

### `GET /documents`

Retorna HTTP 200 com uma lista de metadados; nunca expõe o nome interno no filesystem.

### `GET /documents/:id/download`

Retorna o conteúdo binário como anexo. Retorna HTTP 404 para IDs inexistentes.

## 7. Decisões arquiteturais

- Fluxo `routes -> controllers -> services -> repositories`.
- Backend Express e Multer; frontend React e Vite.
- Persistência local de arquivos e metadados em memória.
- Limite de upload padrão de 10 MiB, configurável por `MAX_FILE_SIZE_BYTES`.

## 8. Plano de execução

1. Criar especificação e plano.
2. Implementar backend com as quatro camadas e testes de API.
3. Implementar a interface React de upload, listagem e download.
4. Adicionar prompt file de validação e revisar/refatorar as camadas.
5. Criar CI para instalar dependências, compilar o frontend e testar o backend.
