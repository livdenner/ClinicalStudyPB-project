# Guia de Contribuição

Este documento define as convenções de código, commits, branches e revisão do ClinicalStudyPB.
As regras de estilo são verificadas automaticamente pelo CI; o que não é automatizável está descrito aqui.

## 1. Convenções de código

### Geral (`.editorconfig`)
UTF-8, quebra de linha LF, indentação de **4 espaços** (2 em YAML/JSON), newline no fim do arquivo e sem espaços sobrando no fim das linhas.

### Web (TypeScript/React) — Prettier + ESLint
- **Prettier** formata o código ([web/.prettierrc](web/.prettierrc)): 4 espaços, aspas duplas, ponto e vírgula, linha de até 100 colunas.
- **ESLint** ([web/eslint.config.js](web/eslint.config.js)) detecta erros e más práticas: `===` obrigatório, `const`/`let` (sem `var`), sem `console.log`, `import type` para tipos, sem variáveis não usadas (prefixe com `_` quando intencional), regras dos React Hooks.
- Nomes: componentes e tipos em `PascalCase`, funções e variáveis em `camelCase`, arquivos de componente com o nome do componente (`FormField.tsx`), testes ao lado do código (`FormField.test.tsx`).

```bash
cd web
npm run format        # formata o código
npm run format:check  # só verifica (usado no CI)
npm run lint
```

#### Testes E2E (Playwright)
Ficam em [web/e2e](web/e2e) e rodam no navegador contra backend e PostgreSQL reais, numa stack descartável ([compose.e2e.yaml](compose.e2e.yaml)) separada do ambiente de desenvolvimento: outro projeto Docker, banco em memória recriado a cada `up` e backend na porta 18080. Os testes usam as contas de demonstração do seed e criam os próprios dados. A stack também carrega os estudos de demonstração com seus dados de recrutamento e de acompanhamento (`backend/dev/seed_demo_studies.sql`, `backend/dev/seed_demo_recruitment.sql` e `backend/dev/seed_demo_followup.sql`). Um teste pode lê-los, mas não deve alterá-los, porque o banco é compartilhado por todos os testes da execução. No CI, o job E2E roda em todos os PRs e pushes para a `development` e a `main`, exceto quando só `docs/test-ci/` muda.

```bash
cd web
npx playwright install chromium   # só na primeira vez
npm run e2e:stack:up              # sobe banco + backend, carrega as contas de demonstração e aquece o login
npm run test:e2e                  # compila a web e roda os testes (relatório: npm run test:e2e:report)
npm run e2e:stack:down            # remove a stack (e os dados de teste)
```

### Backend (Java 21 / Spring Boot) — Checkstyle
Regras em [backend/checkstyle.xml](backend/checkstyle.xml), executadas na fase `validate` do Maven; qualquer violação falha o build.
- Nomes: pacotes em minúsculas, classes em `PascalCase`, métodos/variáveis em `camelCase`, constantes em `UPPER_SNAKE_CASE`.
- Métodos de teste podem terminar com o ID do critério de aceite separado por `_`, como no plano de testes: `deveRetornar409QuandoEmailDuplicado_CA01_2`.
- Linhas de até 120 colunas, chaves obrigatórias em `if`/`for`/`while`, sem `import *`, sem imports não usados, sem tabs.
- Classes e interfaces públicas devem ter Javadoc (em português, como no restante do projeto).
- Organização em pacotes por módulo e camada: `<modulo>/{api,application,domain,infrastructure}`.

```bash
cd backend
./mvnw checkstyle:check@checkstyle
./mvnw verify   # Checkstyle + testes + cobertura mínima de 80%
```

#### Contrato OpenAPI (`backend/openapi.yaml`)
Toda mudança de rota passa por duas checagens, ambas no job **Backend** da CI (T27.6):

- **Lint (Redocly CLI):** regras em [redocly.yaml](redocly.yaml). Erro de sintaxe ou de estrutura (referência quebrada, esquema inválido, parâmetro de caminho não declarado) falha a CI. Avisos só aparecem no log.
- **Aderência ao Swagger** ([OpenApiContractIntegrationTest](backend/src/test/java/clinicalstudypb/support/OpenApiContractIntegrationTest.java), roda no `verify`): compara método HTTP e caminho de cada operação sob `/api` do `/v3/api-docs` com o `openapi.yaml`. Os nomes dos parâmetros de caminho não entram na comparação (`{id}` e `{studyId}` equivalem). O teste falha se a aplicação expõe uma rota fora do contrato ou se o contrato tem uma rota que a aplicação não expõe. Ao publicar o contrato de uma rota **antes** de implementá-la, inclua a operação em `PLANNED` nesse teste (ex.: `"POST /api/studies/{}/exemplo"`) e retire-a no PR que a implementa. O teste também falha se uma rota de `PLANNED` já estiver implementada.

```bash
# na raiz do repositório (Node 22)
npx --yes @redocly/cli@2.88.0 lint backend/openapi.yaml

cd backend
./mvnw test -Dtest='OpenApi*Test'   # extração/divergência (sem Docker) + aderência (requer Docker)
```

### Relatório de execução dos testes
Cada execução da CI é registrada em [docs/test-ci](docs/test-ci/README.md) como um Markdown `AAAA-MM-DD_HH-mm_<commit>.md` (horário de America/Fortaleza), com **uma linha por teste**: suíte, teste, resultado, duração e origem (Backend · JUnit, Web · Vitest, Web E2E · Playwright, Mobile · Jest). Falhas, testes ignorados e instáveis (que passaram só depois de nova tentativa) também aparecem numa seção própria no início. Há um histórico por branch, cada um com um `README.md` de índice que aponta a última execução:

- [development](docs/test-ci/development/README.md): uma execução por **integração**. Cada relatório identifica o PR integrado (número, branch e título), lido da mensagem do merge.
- [main](docs/test-ci/main/README.md): uma execução por push na `main`.

Cada branch só escreve na própria pasta, então o merge da `development` na `main` não gera conflito e leva junto o histórico das integrações.

O gerador ([scripts/relatorio-testes/gerar.mjs](scripts/relatorio-testes/gerar.mjs)) só lê os relatórios que cada suíte já grava:

| Origem | Relatório lido | Gerado por |
|---|---|---|
| Backend · JUnit | `backend/target/surefire-reports/TEST-*.xml` | `./mvnw verify` (Surefire) |
| Web · Vitest | `web/test-reports/vitest.json` | `npm test` ou `npm run test:coverage` (reporter `json` em `vite.config.ts`) |
| Web E2E · Playwright | `web/test-reports/playwright.json` | `npm run test:e2e` (reporter `json` em `playwright.config.ts`) |
| Mobile · Jest | `mobile/test-reports/jest.json` | `npm run test:report` |

Para gerar localmente, rode as suítes e depois o gerador na raiz do repositório:

```bash
(cd backend && ./mvnw verify)                       # precisa do Docker (Testcontainers)
(cd web && npm test -- --maxWorkers=1)
(cd web && npm run e2e:stack:up && npm run test:e2e && npm run e2e:stack:down)
(cd mobile && npm run test:report)
npm run test:report                                 # gera docs/test-ci/local/<data>_<commit>.md e o índice
```

Uma suíte que não rodou aparece no relatório como **não executada**; use `npm run test:report -- --exigir-todas` para que o comando falhe nesse caso. Outras opções em `npm run test:report -- --ajuda`. Na CI, o job **Relatório de execução dos testes** gera o arquivo em toda CI completa (artefato `relatorio-execucao-testes` e resumo da execução). O publicador grava relatórios de PRs internas na branch da PR e abre PRs próprias para os relatórios produzidos por integrações em `development` e `main`. Relatórios de PRs de forks ficam apenas como artefato. Por isso, quem tem um PR aberto precisa saber de três efeitos:

- **Dê `git pull` antes do próximo push.** Depois de cada CI, o bot faz um commit em `docs/test-ci/pull-requests/<número>/` na branch do PR. Até você trazer esse commit, o próximo `git push` é recusado (*non-fast-forward*). Não use `--force`: isso apaga o relatório e obriga a CI a rodar de novo.
- **O commit do bot não repete a CI completa.** Se os commits novos só mexem em `docs/test-ci/` e a CI do commit anterior passou, a nova execução faz apenas o job **Decidir se a CI completa é necessária** ([decidir-execucao.mjs](scripts/ci/decidir-execucao.mjs)) e pula os demais. Se a CI anterior falhou, foi cancelada ou não existe, ou se qualquer outro arquivo mudou, tudo roda. PRs e pushes que só alteram `docs/test-ci/` não disparam a CI (`paths-ignore`).
- **Aprovações e o commit do bot.** Se a proteção da branch descartar aprovações quando chega um commit novo (*dismiss stale approvals*), o commit do bot derruba a aprovação. Mantenha essa opção desligada na `development` e na `main`, ou peça a revisão de novo depois que o relatório entrar.

A pasta `docs/test-ci/local` é ignorada pelo git e serve só para conferência. Não copie relatórios locais para as pastas das branches: elas são escritas apenas pela CI. As rodadas manuais de cada tarefa continuam em [docs/test-runs](docs/test-runs/README.md). O gerador remove tokens, credenciais, CPFs e e-mails que não sejam de domínios fictícios (`.test`, `example.com`) das mensagens de falha. Mesmo assim, os testes devem usar apenas dados fictícios.

## 2. Commits

Seguimos o **Conventional Commits**, em português, no imperativo/presente:

```
tipo(escopo opcional): descrição curta em minúsculas, sem ponto final
```

| Tipo | Uso |
|---|---|
| `feat` | nova funcionalidade |
| `fix` | correção de bug |
| `docs` | documentação |
| `test` | criação/ajuste de testes |
| `refactor` | mudança de código sem alterar comportamento |
| `chore` | configuração, dependências, tarefas de manutenção |
| `ci` | pipeline e GitHub Actions |
| `build` | build, Docker, Maven, Vite |

Escopos usuais: `web`, `backend`, `mobile`. Exemplos reais do projeto: `feat: implementa API de usuários`, `feat(web): adiciona componentes base e configuração de testes`.

Regras: um commit por mudança lógica; descrição de até ~72 caracteres; use o corpo do commit para explicar o *porquê* quando não for óbvio; nunca inclua segredos.

## 3. Branches e Pull Requests

- Branches de trabalho saem de `development` e usam `tipo/descricao-curta`: `feat/studies-api`, `fix/login-erro`, `chore/docker-compose`, `ci/github-actions`.
- Todo trabalho entra por **Pull Request** para `development`; `main` recebe apenas versões estáveis (releases).
- O PR deve preencher o [template](.github/PULL_REQUEST_TEMPLATE.md) e referenciar o PBI/tarefa da Sprint.
- Mantenha PRs pequenos e focados em uma tarefa (idealmente menos de ~400 linhas alteradas).
- Não faça push direto em `development` nem `main`.

## 4. Revisão de código

**Para integrar um PR é necessário:**
1. CI verde (Checkstyle/ESLint/Prettier, testes e cobertura).
2. Pelo menos **1 aprovação** de outra pessoa da equipe (nunca autoaprovação).
3. Todos os comentários resolvidos.
4. Merge feito pelo autor após a aprovação.

**Checklist do revisor:**
- [ ] O código atende aos critérios de aceite da tarefa?
- [ ] Está legível, com nomes claros e sem duplicação desnecessária?
- [ ] Há testes para o comportamento novo e para os casos de erro?
- [ ] Tratamento de erros e validação de entrada adequados?
- [ ] Sem segredos, credenciais ou dados pessoais reais?
- [ ] Documentação (Javadoc, OpenAPI, README) atualizada quando necessário?

**Boas práticas:** revise em até 1 dia útil; comente o código, não a pessoa; diferencie o que é bloqueante do que é sugestão (prefixo `nit:` para detalhes opcionais); o autor responde a cada comentário.

> Recomendação ao administrador do repositório: ativar *branch protection* em `main` e `development` exigindo PR, 1 aprovação e os checks do CI.

## Cores da interface

Na web, use os tokens de `web/src/styles.css`, sem repetir valores de cor nas telas. Tokens terminados em `-soft` são fundos; combine-os com o token principal de texto da mesma família.

| Significado | Token de texto | Fundo | Exemplos |
|---|---|---|---|
| Sucesso ou etapa concluída | `--color-success` | `--color-success-soft` | Salvo com sucesso, Elegível, Aceito, Incluído, visita realizada |
| Erro ou cancelamento | `--color-error` | `--color-error-soft` | Falha ao salvar, Cancelado |
| Atenção ou pendência | `--color-warning` | `--color-warning-soft` | Avaliação pendente, consentimento pendente, limite de vagas atingido |
| Informação | `--color-info` | `--color-info-soft` | Ativo, vagas disponíveis, acompanhamento |
| Neutro | `--color-neutral` | `--color-neutral-soft` | Perfis de acesso, Inativo, Recusado, Inelegível, Agendado, Retirado |

### Estados dos estudos

Reutilize `ESTADOS_ESTUDO` e `SeloEstadoEstudo`, inclusive no recrutamento e nos resumos. Não mantenha uma tabela paralela de cores por tela. Os protótipos acessíveis seguem a mesma tabela, com correspondência explícita de rótulos; um rótulo desconhecido recebe estilo neutro.

| Estado | Aparência | Ícone |
|---|---|---|
| Planejamento | Branco com contorno cinza; texto neutro | Lápis |
| Recrutamento | Roxo: `--color-study-recruitment` e `-soft` | Pessoa com sinal de adicionar |
| Em execução | Azul: `--color-study-execution` e `-soft` | Reprodução em círculo |
| Encerrado | Cinza: `--color-study-closed` e `-soft` | Cadeado |
| Cancelado | Vermelho de erro/cancelamento | X em círculo |

Encerrado não significa que o sistema comprovou a conclusão de todas as atividades; por isso permanece cinza. As cores não alteram regras de negócio.

### Ações e identidade

Botões comuns usam a primária escura (`--color-primary`) ou estilos neutros. Botões de criação usam `button--create`: fundo branco, contorno e texto azuis, hover azul suave e foco visível. Não use verde de sucesso para destacar uma ação comum.

O verde-petróleo da marca (`--color-brand`) é usado na navegação selecionada, edição e foco, separado dos tokens de sucesso. Botões de criação usam contorno azul; verde de sucesso fica reservado a resultados e etapas concluídas.

### Contraste e outras plataformas

Texto comum exige contraste mínimo de 4,5:1 com o fundo; confira também hover, foco, mensagens e texto secundário. Mantenha o nome do estado visível e use ícones como apoio, sem depender apenas da cor. Disponibilidade de vagas não é sucesso; atingir a capacidade é atenção, não erro.

Esta entrega cobre a web e este guia. A frente Mobile é responsável por criar tokens nativos equivalentes e aplicar a mesma tabela nas telas do aplicativo. O guia é a referência de alinhamento; esta task não modifica nem declara validada a implementação mobile.

## Cards e grades responsivas no Web (T24.3)

As listas de estudos, candidatos e participantes incluídos no recrutamento usam `CardPadrao` e `GradeCards`, em `web/src/components/ui/CardPadrao.tsx`, tanto no desktop quanto no celular. Mantenha o título e o selo no cabeçalho, os dados no conteúdo e os botões em `acoes`, para que fiquem alinhados no rodapé.

Na aba Participantes do estudo, use tabela no desktop e cards em larguras de até 760px. As duas apresentações compartilham os selos e a formatação da data de inclusão.

A grade usa espaçamento de 20px e distribui as colunas conforme a largura disponível. Os cards têm padding de 20px, altura mínima de 256px e crescem juntos quando um item exige mais espaço. Não corte identificações nem use altura fixa: nomes extensos devem quebrar linha. As ações mantêm uma área clicável mínima de 44px.

O teste `web/e2e/layout/cards-layout.spec.ts` confere alturas, rodapés, navegação e ausência de rolagem horizontal em 1366px e 375px. Ele usa dados controlados com nomes curtos, extensos e sem espaços, sem alterar o banco, e gera capturas nas duas larguras. As evidências de demonstração com dados reais devem ser identificadas separadamente.
