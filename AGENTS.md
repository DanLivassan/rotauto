# Instruções para agentes

## Fluxo de branches e pull requests

- Para cada funcionalidade do [roadmap](ROADMAP.md), atualize as referências remotas e crie uma branch própria a partir de `origin/main` antes de editar. Use um nome que identifique a funcionalidade, como `feat/claims-read-api`.
- Implemente uma etapa de cada vez na branch da funcionalidade. Execute as verificações da etapa e apresente o resultado, as limitações e uma mensagem em inglês no formato Conventional Commits. Aguarde a autorização do usuário antes de fazer o commit.
- Depois de autorizado o commit, publique a branch e abra um pull request contra `main`. Inclua o escopo e as verificações realizadas na descrição.
- O usuário faz o merge. Depois de o PR ser integrado e a próxima etapa ser autorizada, atualize a referência de `main` antes de criar a próxima branch.
