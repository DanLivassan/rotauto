# Eixo · Regulação de sinistros automotivos

O Eixo é um portal de apoio à regulação de colisões sem vítimas com danos materiais ao próprio veículo segurado. O projeto também serve como laboratório independente para estudar como modelos de linguagem podem fundamentar recomendações em contratos, evidências e regras de negócio. A decisão definitiva de aprovar ou rejeitar cabe ao regulador humano.

## Primeira entrega

O portal oferece duas páginas em português brasileiro, com 24 registros fictícios compartilhados pelo dashboard e pela listagem:

- **Visão geral** (`/`) com totais, fila de recebimento, pendências, revisão humana, valor de reparos, tempo médio de análise, volume diário e sinistros recentes.
- **Sinistros** (`/sinistros`) com seis status, busca por identificador, segurado, veículo ou cidade, filtro por status e paginação. A busca ignora maiúsculas e acentos.

## Executar localmente

Com Node.js 22 ou superior e npm, na raiz:

```sh
npm --prefix portal/frontend ci
npm --prefix portal/frontend run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Com Docker e Compose, na raiz:

```sh
docker compose up --build
```

O serviço usa a porta 3000 por padrão. Para personalizá-la, copie `.env.example` para `.env` e ajuste `PORTAL_PORT`. Encerre com `docker compose down`.

## Verificar

```sh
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
