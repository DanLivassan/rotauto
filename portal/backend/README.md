# API de consulta do Eixo

FastAPI e Pydantic definem o contrato HTTP da carteira sintética. Os 24 registros em `app/claims.json` são carregados e validados na inicialização. A próxima etapa do portal introduz persistência.

| Endpoint | Contrato |
| --- | --- |
| `GET /claims` | `q` busca sem acentos ou distinção de caixa em identificador, segurado, veículo e cidade. `status` aceita um dos seis códigos. `page` começa em 1 e `page_size` aceita de 1 a 50, com padrão 8. A resposta contém `items`, `total`, `page` e `pageSize`. O resultado é ordenado do recebimento mais recente para o mais antigo, com desempate pelo identificador. |
| `GET /dashboard` | Retorna totais, soma dos orçamentos em centavos, média em minutos dos casos concluídos com duração registrada, entradas dos sete dias até o recebimento mais recente e os cinco últimos registros. |
| `GET /health` | Informa se a API está acessível. |

Um orçamento ausente é `null`. A listagem devolve uma coleção vazia para filtros sem correspondência e HTTP 422 para parâmetros inválidos. A documentação OpenAPI fica em `/docs` quando a API é iniciada localmente.

Na raiz do monorepo:

```sh
uv run --directory portal/backend --locked pytest
uv run --directory portal/backend --locked uvicorn app.main:app --reload --port 8000
```
