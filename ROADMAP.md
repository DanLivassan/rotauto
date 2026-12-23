# Roadmap incremental

Cada linha representa um commit proposto. Antes de editar, apresente o problema, o objetivo e o recorte. Implemente a menor mudança verificável, execute as checagens indicadas e registre resultados e limitações. Apresente a mensagem de commit para aprovação. Cada commit e o avanço à próxima etapa dependem da autorização do usuário.

Siga o [fluxo de branches e pull requests](AGENTS.md). Comece pela entrega 01. Nas trilhas seguintes, execute as etapas em ordem dentro de cada trilha e respeite as dependências entre elas. Inicie a API do portal quando o fluxo de consulta for aprovado. A promoção depende da avaliação final do laboratório e dos fluxos de revisão humana do portal.

## Fundação

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| 01 · Validar a experiência inicial | Criar monorepo, dashboard, listagem com mocks, estrutura do lab, documentação e manifesto de fontes | Build, TypeScript, Compose e navegação desktop/mobile | `feat(portal): scaffold monorepo and mock claims dashboard` |

**Resultado de 01.** Build, verificação de tipos e execução via Compose concluídos. Em Chromium, foram verificados os indicadores, a navegação, a busca sem acentos, o filtro de status, a paginação, a operação por teclado e o layout em 360 px. Os 24 registros são fixos e pertencem à demonstração do portal. O marco foi publicado no commit `468fcf2`.

## Trilha do portal

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| P01 · Introduzir a API de leitura | Formalizar a consulta com FastAPI, Pydantic e uv. Substituir o acesso do frontend aos mocks pelo contrato HTTP | Pytest cobre resposta, filtros e paginação. Build e consulta pelo navegador | `feat(api): expose typed claims queries` |
| P02 · Registrar novos sinistros | Persistir ocorrências no PostgreSQL. Adicionar migração, validação e formulário com apólice, veículo, condutor, data, local e relato | Aplicar migração em banco vazio e verificar criação, reinício e leitura | `feat(portal): persist new claims in PostgreSQL` |
| P03 · Anexar evidências | Associar apólice, boletim quando aplicável, fotos, vistorias, avarias e complementos a registros no armazenamento de objetos | Verificar autorização, vínculo, formatos, limites e recuperação | `feat(portal): attach claim documents and photographs` |
| P04 · Detalhar orçamentos | Registrar itens da oficina com quantidade e preço, exibindo total e divergências de soma | Testar arredondamento, itens inválidos e total | `feat(portal): capture itemized workshop estimates` |
| P05 · Montar a área de análise | Reunir dados, contrato, imagens, documentos, orçamento e checklist com inconsistências em uma visão de trabalho | Abrir casos completos e incompletos em desktop e mobile | `feat(portal): add claims review workspace` |
| P06 · Registrar parecer e histórico | Aplicar transições de status com ator autorizado, justificativa e histórico auditável | Testar transições concorrentes e autorização de aprovação ou rejeição | `feat(portal): enforce audited human claim decisions` |

**Resultado de P01.** FastAPI serve a carteira sintética, calcula os indicadores e aplica busca, filtro e paginação. O portal consome a API via Next.js. Os 12 testes Pytest, a checagem TypeScript, o build e a execução via Compose passaram. Em Chromium, foram verificados o dashboard, a listagem, o filtro, a paginação e a recuperação após uma falha de consulta. A persistência entra em P02.

**Resultado de P02.** O formulário registra apólice, segurado, condutor, veículo, data, cidade, local e relato. O PostgreSQL mantém o cadastro e alimenta a listagem e o dashboard. Os 18 testes Pytest em PostgreSQL cobrem migração, validação, consulta e reenvio concorrente. A checagem TypeScript e o build passaram. Em Chromium, o cadastro foi validado em tela de 390 px e permaneceu disponível após a recriação dos serviços do Compose com o mesmo volume. A área de análise detalhada está prevista para P05.

## Trilha do laboratório

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| L01 · Construir o dataset | Usar Python e uv para versionar casos sintéticos regulares, incompletos, fora da vigência, com cobertura incompatível, orçamento inconsistente, relato contraditório e ambiguidade. Rotular resultados esperados, separar development, validation e held-out por família e restringir acesso ao held-out | Validar esquema, distribuição, rótulos e ausência de sobreposição de casos e variantes | `feat(lab): version synthetic claim splits and ground truth` |
| L02 · Estabelecer baseline determinístico | Implementar validações de vigência, cobertura, documentação e orçamento sem LLM | Pytest cobre limites, campos ausentes e inconsistências. Registrar erros do baseline | `feat(lab): implement deterministic claims baseline` |
| L03 · Observar a primeira resposta generativa | Enviar um caso e regras de uma edição confirmada ao modelo via OpenAI SDK em um notebook | Reproduzir um exemplo e registrar resposta, acertos e limitações | `feat(lab): run first claim analysis with an LLM` |
| L04 · Estruturar a saída | Usar Pydantic para validade, compatibilidade, pendências, inconsistências, evidências, cláusulas, recomendação e justificativa | Testar campos obrigatórios, parsing e resposta inválida | `feat(lab): validate structured claim recommendations` |
| L05 · Medir qualidade e reprodutibilidade | Criar o evaluation harness e versionar prompts, configurações e resultados | Usar casos com contagens conhecidas para medir accuracy, precision, recall, F1, kappa, qualidade das referências, custo e latência | `feat(lab): measure and record experiment quality` |
| L06 · Recuperar cláusulas | Preservar edições aplicáveis e comparar chunking, embeddings e recuperação | Medir qualidade das referências por edição e detectar citações incorretas | `feat(lab): evaluate contractual retrieval strategies` |
| L07 · Introduzir ferramentas | Expor consultas de apólices, vigência, franquias, condições contratuais, orçamentos e histórico de sinistros | Validar argumentos, resultados e falhas de cada ferramenta | `feat(lab): add bounded claims investigation tools` |
| L08 · Investigar com um agente | Selecionar ferramentas, coletar evidências e justificar encaminhamentos com limites de execução | Testar seleção, falhas, referências e limite de chamadas | `feat(lab): investigate claims with tool-assisted reasoning` |
| L09 · Interpretar fotografias | Comparar danos visíveis com relato e orçamento, incluindo saída de evidência insuficiente | Medir consistência e abstinência em imagens ausentes ou inconclusivas | `feat(lab): evaluate vehicle damage from photographs` |
| L10 · Encaminhar à revisão humana | Identificar casos inconclusivos, sensíveis ou contraditórios | Verificar que os casos críticos simulados chegam à revisão | `feat(lab): route uncertain claims to human review` |
| L11 · Comparar abordagens | Comparar modelos, prompts, baseline, LLM sem RAG, LLM com RAG e agente com ferramentas sobre os mesmos casos | Publicar métricas e condições de comparação em development e validation | `feat(lab): compare claim analysis approaches` |
| L12 · Realizar a avaliação final | Depois de L11 e I01–I06, congelar uma candidata e executar a avaliação reservada com acesso controlado | Registrar critérios, versão congelada, resultado e aprovação humana | `chore(lab): record held-out evaluation of frozen candidate` |
| L13 · Promover para o portal | Integrar a versão aprovada à área de análise depois de P06. Exibir referências, evidências e recomendação | Teste ponta a ponta da versão do artefato até o parecer humano | `feat(portal): integrate the evaluated claims agent` |

O registro do L05 conterá Experiment ID, Git commit, versões do prompt e do dataset, modelo e configuração, accuracy, precision, recall, F1, kappa, qualidade das referências, custo total e por análise, latência, erros, alterações propostas e resultado da avaliação.

## Trilha do Improver

Inicie após L11. O ciclo avalia a versão atual em development, compara com o ground truth, categoriza os erros e passa as ocorrências ao Improver. Cada proposta cria uma versão candidata com justificativa. Reexecute a avaliação de development e compare as métricas. Um avaliador separado aplica o gate de regressão em validation. O responsável escolhe a candidata com base nesse comparativo. O held-out fica acessível somente ao avaliador final.

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| I01 · Diagnosticar erros | Agrupar padrões, falsos positivos, falsos negativos, erros contratuais e justificativas inconsistentes a partir de development | Validar classificação com exemplos já rotulados e testar isolamento dos conjuntos | `feat(lab): categorize claims evaluation errors` |
| I02 · Propor versões de prompt | Comparar edição manual e propostas via LLM. Versionar cada candidata e registrar justificativa e alteração | Reexecutar casos idênticos e comparar com a versão de origem | `feat(lab): compare manual and automated prompt improvements` |
| I03 · Refinar descrições de ferramentas | Propor mudanças a partir de seleções equivocadas, argumentos inválidos e resultados mal interpretados | Medir alteração na seleção e na validação de argumentos | `feat(lab): evaluate tool description improvements` |
| I04 · Refinar recuperação | Propor mudanças em chunking, corpus, embeddings ou recuperação a partir das referências incorretas | Medir recuperação e fidelidade das citações por versão | `feat(lab): evaluate retrieval improvement proposals` |
| I05 · Comparar qualidade, custo e latência | Definir critérios de seleção e documentar as compensações entre candidatas | Reproduzir o comparativo e a seleção com as configurações versionadas | `feat(lab): compare agent candidates across objectives` |
| I06 · Controlar regressões e promoção | Rodar validação independente do Improver e exigir aprovação explícita da candidata | Simular regressão e verificar que a candidata fica inelegível para promoção | `feat(lab): gate agent candidates on validation and review` |

## Trilha de LLMOps e feedback

Inicie O01 após a integração L13, antes de operar o agente com dados de produção. F01 depende de P06 e L13.

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| O01 · Rastrear execuções | Introduzir OpenTelemetry na API, fila e worker conforme disponíveis. Correlacionar modelo, prompt, tokens, custo por sinistro, latência por etapa, ferramentas, erros e referências | Inspecionar propagação dos traces e testar ausência de dados pessoais desnecessários, documentos, credenciais e raciocínio interno | `feat(observability): trace claims analysis with OpenTelemetry` |
| O02 · Monitorar qualidade | Medir encaminhamentos e divergências entre recomendações e pareceres. Avaliar continuamente mudanças em modelos, prompts e ferramentas | Simular regressão e verificar o indicador e o alerta | `feat(observability): detect agent quality regressions` |
| F01 · Capturar feedback | Permitir ao regulador aceitar ou corrigir recomendações, marcar justificativa incorreta e informar documentação ausente, registrando justificativa e fila de feedback | Verificar permissões, trilha de auditoria e vínculo com versão avaliada | `feat(portal): queue regulator feedback for review` |
| F02 · Curar exemplos | Revisar e anonimizar feedback, versionar exemplos e disponibilizar apenas exemplos validados para experimentação | Testar anonimização, aprovação e publicação controlada no dataset | `feat(lab): curate reviewed feedback into evaluation datasets` |
| F03 · Fechar o ciclo | Executar experimentos futuros com exemplos aprovados e submeter novas versões ao fluxo de avaliação, aprovação e promoção | Demonstrar que o feedback fica na fila até revisão e que a versão ativa só muda após aprovação | `feat(lab): incorporate reviewed feedback into improvement cycles` |

## Trilha de AWS

`terraform plan` e a estimativa antecedem qualquer `apply` que crie recursos pagos. Apresente região, hipóteses de carga e custo mensal por ambiente e aguarde autorização. Para o deploy do agente em produção, conclua L13, O01, O02 e os controles operacionais desta trilha.

| Etapa e objetivo | Problema e recorte | Verificação | Commit sugerido |
| --- | --- | --- | --- |
| A01 · Planejar infraestrutura | Estruturar Terraform para development, staging e production, estimar custos por ambiente e definir orçamento | Executar formato e validação. Revisar estimativa antes de provisionar | `chore(infra): plan AWS environments and cost controls` |
| A02 · Preparar publicação de imagens | Configurar Docker para backend, ECR e GitHub Actions com testes e acesso IAM via OIDC | Verificar builds reproduzíveis, escopo IAM e publicação em ambiente autorizado | `ci: publish tested containers to ECR with OIDC` |
| A03 · Executar o portal em staging | Provisionar ECS Fargate para frontend e backend, ALB, RDS PostgreSQL, S3 e Secrets Manager. Aplicar migrações como tarefa, health checks e rollback | Verificar conexão, migração, saúde das tarefas, anexos e recuperação de deploy | `feat(infra): deploy portal services to AWS staging` |
| A04 · Controlar acesso e HTTPS | Integrar Cognito à identidade do regulador e configurar Route 53 e ACM. Restringir permissões por função IAM | Testar sessão, expiração, autorização e certificado | `feat(infra): secure portal access and HTTPS` |
| A05 · Processar análises em fila | Adicionar SQS, worker Fargate e pgvector no RDS para a recuperação promovida do laboratório | Exercitar reentrega, idempotência, falha, fila de mensagens mortas e consulta vetorial | `feat(infra): process claim analyses asynchronously` |
| A06 · Alternar provedor de modelo | Adicionar interface comum e implementação Bedrock ao lado da OpenAI, preservando o contrato de saída e as regras de negócio | Executar testes de contrato e comparar candidatas nos conjuntos permitidos | `feat(ai): add Bedrock behind the model provider interface` |
| A07 · Monitorar operação e gastos | Centralizar logs, métricas e alarmes no CloudWatch e configurar alertas de orçamento aprovados | Testar alarmes operacionais e confirmar notificações de orçamento | `feat(infra): monitor service health and AWS budgets` |
| A08 · Promover para produção | Isolar production, exigir aprovação manual no GitHub Actions e promover a imagem validada em staging | Testar bloqueio sem aprovação, health checks, migração compatível e rollback | `ci: require approval for production deployment` |
