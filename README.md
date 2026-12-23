# Eixo · Regulação de sinistros automotivos

O Eixo é um portal de apoio à regulação de colisões sem vítimas com danos materiais ao próprio veículo segurado. O projeto também serve como laboratório independente para estudar como modelos de linguagem podem fundamentar recomendações em contratos, evidências e regras de negócio. A decisão definitiva de aprovar ou rejeitar cabe ao regulador humano.

## Portal de demonstração

O portal oferece três páginas em português brasileiro. Todas consultam ou registram sinistros pela API FastAPI, com persistência em PostgreSQL.

- **Visão geral** (`/`) com totais, fila de recebimento, pendências, revisão humana, valor de reparos, tempo médio de análise, volume diário e sinistros recentes.
- **Sinistros** (`/sinistros`) com seis status, busca por identificador, segurado, veículo ou cidade, filtro por status e paginação.
- **Novo sinistro** (`/sinistros/novo`) com cadastro de apólice, segurado, condutor, veículo, data, local e relato. A busca ignora maiúsculas e acentos.

## Executar localmente

Com Docker e Compose, na raiz:

```sh
docker compose up --build
```

Abra [http://localhost:3000](http://localhost:3000). Para personalizar a porta, copie `.env.example` para `.env` e ajuste `PORTAL_PORT`. O Compose aplica as migrações e carrega 24 registros fictícios para demonstração. Encerre com `docker compose down`. O volume PostgreSQL preserva os cadastros entre execuções.

Para desenvolvimento sem Docker, use Node.js 22 ou superior, Python 3.12 ou superior, uv e PostgreSQL 17 com a extensão `unaccent` disponível. Crie um banco de desenvolvimento que pertença ao usuário da aplicação. Em um terminal na raiz do projeto, configure a URL, aplique a migração e inicie a API. Ajuste a URL para as credenciais locais.

```sh
export DATABASE_URL='postgresql://eixo:SENHA_LOCAL@127.0.0.1:5432/eixo'
uv run --directory portal/backend --locked python -m app.migrate --seed-demo
uv run --directory portal/backend --locked uvicorn app.main:app --reload --port 8000
```

Retire `--seed-demo` para começar com a carteira vazia.

Em outro terminal:

```sh
npm --prefix portal/frontend ci
npm --prefix portal/frontend run dev
```

Use [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) para explorar os contratos HTTP no modo de desenvolvimento. Se a API estiver em outro endereço, passe `CLAIMS_API_URL` ao processo do Next.js.

## Verificar

Aponte `TEST_DATABASE_URL` para um banco PostgreSQL de testes. A suíte cria esquemas descartáveis dentro dele.

```sh
export TEST_DATABASE_URL='postgresql://eixo:SENHA_LOCAL@127.0.0.1:5432/eixo_test'
uv run --directory portal/backend --locked pytest
npm --prefix portal/frontend run typecheck
npm --prefix portal/frontend run build
docker compose config --quiet
```

Exercite a busca por `joao`, que encontra João Freitas, e combine-a com o status **Rejeitado**. Troque para **Aprovado** para conferir o estado vazio. Após limpar os filtros, veja os três grupos de oito registros na paginação.

## Organização

- [Frontend](portal/frontend/) e [backend](portal/backend/) do portal.
- [Laboratório independente](lab/README.md), com diretórios para experimentos, notebooks, conjuntos de dados, knowledge, avaliações e prompts.
- [Manifesto de fontes candidatas](lab/knowledge/contract-sources.json), com origem, edição e aplicabilidade declarada.
- [Arquitetura inicial](docs/architecture.md) e [roadmap de commits](ROADMAP.md).
- [Testes de integração futuros](tests/). Os testes específicos de cada componente ficam junto ao componente quando forem introduzidos.
