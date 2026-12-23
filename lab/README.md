# Laboratório de IA agêntica

O laboratório explora regulação de colisões sem vítimas, partindo de regras determinísticas e avançando para recomendações rastreáveis com modelos de linguagem e revisão humana. O diretório tem ciclo próprio de dependências e experimentos. A introdução de Python, uv, Jupyter e Pytest acompanha o primeiro experimento executável.

- `notebooks/` reúne explorações reproduzíveis.
- `experiments/` contém implementações e relatórios dos experimentos.
- `datasets/development/` fornece casos e rótulos para aprendizado, diagnóstico e ajuste.
- `datasets/validation/` serve à comparação e à verificação de regressões por um avaliador independente do Improver.
- `datasets/heldout/` reserva a avaliação final depois de congelar a candidata. Os casos e os rótulos futuros ficam em armazenamento de acesso restrito. Este caminho no repositório marca o ponto de uso pelo avaliador autorizado.
- `knowledge/` cataloga fontes contratuais públicas candidatas.
- `evaluations/` reúne avaliadores, métricas e resultados reproduzíveis.
- `prompts/` preserva versões usadas em experimentos.

Cada experimento documentará objetivo de aprendizado, problema de negócio, hipótese, implementação, exemplos de entrada e saída, resultados, limitações e próximos passos. Os cenários e os rótulos entram na etapa de dataset. Os mocks de interface pertencem ao portal.

Veja a [política de seleção e promoção](../docs/architecture.md#laboratório-e-promoção) e a [sequência de experimentos](../ROADMAP.md#trilha-do-laboratório).
