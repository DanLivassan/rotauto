# Decisões arquiteturais iniciais

## Portal

O monorepo aproxima documentação e histórico de versões. Frontend, backend e laboratório terão dependências e ciclos de execução próprios. Isso permite ensinar e avaliar os experimentos sem precisar subir o portal. O backend consumirá artefatos promovidos por contratos explícitos de entrada e saída.

Next.js, TypeScript e Tailwind permitem validar primeiro o fluxo de consulta. Cada página consulta a API FastAPI em tempo de requisição. O backend valida entradas com Pydantic e consulta o PostgreSQL para ordenar a carteira e calcular os indicadores. Uma migração versionada cria a tabela, e a carga de demonstração é opcional. Um orçamento ausente aparece como **Sem orçamento**, e valores em centavos inteiros evitam erro de arredondamento na soma. Os códigos dos seis status são estáveis. A interface usa rótulos em português. Busca, filtro e paginação são executados na API. As interações da listagem passam por uma rota do Next.js de mesma origem, mantendo o endereço interno do backend na configuração do servidor.

O dashboard conta `Received` como aguardando análise, `PendingDocumentation` como pendência e `HumanReview` como revisão humana. O valor de reparos soma os orçamentos informados. A média usa as durações registradas nos casos concluídos. As datas são dias civis da amostra e sua apresentação usa UTC para evitar deslocamento de dia entre servidores e navegadores.

Cada cadastro cria um registro em estado `Received`. A chave de idempotência vincula as tentativas do mesmo envio, e a identidade do PostgreSQL garante identificadores distintos em cadastros concorrentes. O armazenamento de objetos entra com a gestão de evidências. O backend será a autoridade das transições, com decisão humana autenticada, justificativa e histórico para `Approved` e `Rejected`. A IA retorna recomendações, referências e evidências para revisão.

## Laboratório e promoção

As condições gerais da edição aplicável serão a referência contratual principal, em conjunto com o produto, os termos contratados e os endossos da apólice. O [manifesto de fontes candidatas](../lab/knowledge/contract-sources.json) registra a origem e a edição para permitir citações reproduzíveis. Segurados, veículos, apólices e acidentes usados no laboratório serão sintéticos.

Separe cenários por família de caso para que variantes do mesmo cenário não apareçam em conjuntos diferentes. Use development para ajuste e validation para comparar candidatas e detectar regressões. Restrinja o held-out ao avaliador final, com a versão candidata congelada. Promova uma versão depois de passar pelos critérios documentados de qualidade, custo, latência e revisão humana, registrando Git commit, configuração, prompt, dataset e resultados.

A interface de modelos entra quando houver um segundo provedor. Ela preservará contratos e regras do domínio ao trocar OpenAI por Bedrock. O Improver gera candidatas versionadas com justificativa. O responsável pela promoção aprova cada versão depois que os testes e as avaliações forem executados.

## Operação futura

O Compose executa frontend, API, tarefa de migração e PostgreSQL com volume persistente. A porta publicada é a do portal. A trilha de AWS separa development, staging e production. A estimativa por ambiente e a autorização antecedem qualquer provisionamento pago. Em produção, a análise assíncrona usará SQS e um worker dedicado. A decisão humana continuará registrada no portal mesmo quando a recomendação for executada em outra tarefa.

OpenTelemetry acompanhará o fluxo de análise com identificadores de execução, métricas e referências de cláusulas. Logs e traces devem omitir credenciais, documentos completos, dados pessoais desnecessários e raciocínios internos. A revisão e anonimização do feedback precedem sua inclusão em novos conjuntos de avaliação.
