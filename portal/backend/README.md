# API de sinistros do Eixo

FastAPI e Pydantic definem o contrato HTTP. PostgreSQL persiste a carteira e serve a listagem e os indicadores. Os 24 registros de demonstração vêm de `app/claims.json`, com os mesmos identificadores da P01.

| Endpoint | Contrato |
| --- | --- |
| `GET /claims` | `q` busca por identificador, segurado, veículo e cidade, sem distinguir caixa ou acento. `status` filtra por código. `page` começa em 1 e `page_size` aceita de 1 a 50, com padrão 8. A resposta contém `items`, `total`, `page` e `pageSize`. |
| `POST /claims` | Recebe `insured`, `policyNumber`, `vehicle`, `plate`, `driver`, `accidentDate` (AAAA-MM-DD), `city`, `accidentLocation` e `description`. Requer um UUID no cabeçalho `Idempotency-Key`. Retorna 201 com o resumo do sinistro recebido. Repetir o mesmo envio devolve o mesmo identificador. Reusar a chave com dados diferentes retorna 409. |
| `GET /dashboard` | Calcula totais, soma dos orçamentos em centavos, média em minutos dos casos concluídos com duração registrada, recebimentos dos sete dias até o último recebimento e os cinco registros mais recentes. |
| `GET /health` | Retorna 200 quando a API consegue consultar a tabela migrada e 503 quando o banco está indisponível. |

Um orçamento ausente é `null`. A listagem devolve uma coleção vazia para filtros sem correspondência. Dados inválidos retornam HTTP 422. Consulte `/docs` quando a API estiver rodando localmente.

## Migrações e testes

Com `DATABASE_URL` configurada, execute a migração a partir da raiz. O executor aplica os arquivos SQL em ordem e registra cada versão em uma transação. Para carregar os sinistros fictícios, acrescente `--seed-demo`. Os números de 1 a 24 ficam reservados para reproduzir os identificadores da amostra.

```sh
uv run --directory portal/backend --locked python -m app.migrate
```

Para os testes, use `TEST_DATABASE_URL` com um banco PostgreSQL de testes. A suíte usa esquemas temporários e exercita migração, consultas, validação de cadastro e reenvio concorrente.

```sh
uv run --directory portal/backend --locked pytest
```

A busca usa a extensão distribuída com o PostgreSQL. A migração instala a extensão no esquema `public` se ela ainda estiver ausente. [Documentação do PostgreSQL sobre unaccent](https://www.postgresql.org/docs/17/unaccent.html)
