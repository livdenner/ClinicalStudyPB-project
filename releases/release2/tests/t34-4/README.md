# T34.4 — Regressão integrada RF01–RF22 e instalação limpa pelo README

[Voltar aos testes da Release 2](../README.md) · [Release 2](../../README.md)

Base: `development` **ae61d98a50061dc6c98f216e1a5833c88498e6bb** (merge do PR #159), a mesma integrada na branch `test/regressao-release2-t34-4`. A regressão teve duas rodadas:

1. **Rodada sem Docker (09/12, madrugada):** auditoria do README, suítes que não dependem de banco e coleta dos números da CI. Os logs dessa rodada ficaram com os nomes originais (`backend-*.txt`, `web-*.txt`, `mobile-*.txt`, `openapi-*.txt`).
2. **Rodada com Docker (09/12, tarde e noite):** instalação limpa por um **clone novo** da `development`, as cinco seeds executadas duas vezes, `mvnw verify` completo com Testcontainers e JaCoCo, web, Playwright contra a stack e mobile. Os logs dessa rodada têm o prefixo `docker-`.

O que está como "Local" foi rodado de fato; o que está como "CI" cita a execução do GitHub Actions. Nenhum número foi estimado. O que **não** foi feito está registrado como tal na seção [O que fica de fora](#o-que-fica-de-fora).

## Escopo

- Requisitos funcionais RF01–RF22 e a gestão de pacientes pelo coordenador (backlog 2.2–2.4: consulta, desativação e arquivamento de convite expirado).
- Instalação limpa seguindo **somente** o [README principal](../../../../README.md): PostgreSQL pelo Compose, Flyway V1–V18, as cinco seeds executadas duas vezes, backend, web e mobile.
- Suítes: Maven `verify` com JaCoCo (meta de 80% das linhas), Vitest, Jest, Playwright, Maestro e lint do OpenAPI.
- Regra da task: qualquer passo que falhar ou estiver omisso no README deve ser corrigido antes da tag `release2`.

## Ambiente

| Ferramenta | Versão observada |
| --- | --- |
| Sistema | Windows 11 Home, Git Bash e PowerShell 5.1, 8 CPUs lógicas, **5,9 GB de RAM** |
| Docker | Docker Desktop 4.102.0 (Engine 29.10.1, WSL 2), com 2,8 GB de memória para o Docker |
| PostgreSQL | `postgres:18` (18.7) |
| Java | JDK 21.0.12 |
| Node.js / npm | 22.22.0 / 10.9.4 |
| Redocly CLI | 2.88.0 (via `npx`, como no README) |
| Android | **Sem emulador** nesta máquina: o Maestro foi conferido só pela CI |

**Instalação limpa:** `git clone -c core.autocrlf=false --branch development` numa pasta nova, sem copiar `node_modules`, `target`, `.env` nem builds de outra instalação. O `.env` foi criado a partir do `.env.example`, com `DB_PASSWORD` e `JWT_SECRET_BASE64` gerados na hora. `npm ci` instalou as dependências do zero na web e no mobile.

## Situação por etapa

| Etapa | Onde | Resultado | Evidência |
| --- | --- | --- | --- |
| Auditoria do README como instalação limpa | Local (leitura) | 18 achados; 8 corrigidos nesta branch, 2 resolvidos por outras tasks e os demais encaminhados | [Achados](#achados) |
| `docker compose up -d --build` | Local (Docker) | ✅ Stack no ar: `clinicalstudypb-db` (healthy) e `clinicalstudypb-backend`. Primeiro build em cerca de 11 min (download das imagens e das dependências Maven) | [Log](docker-compose-up.txt) |
| Flyway V1–V18 | Local (Docker) | ✅ `flyway_schema_history`: versões 1 a 18, todas com `success = true` | [Contagens](docker-seeds-contagens.txt) |
| `/v3/api-docs` e Swagger UI | Local (Docker) | ✅ HTTP 200 nos dois | — |
| Cinco seeds, **duas vezes** | Local (Docker) | ✅ Sem erro nas duas cargas; contagens **idênticas** nas 16 tabelas (por exemplo: 29 usuários, 6 estudos, 27 candidatos, 13 participantes, 12 visitas agendadas, 1 pedido de reagendamento, 1 solicitação de retirada) | [Contagens e saída das cargas](docker-seeds-contagens.txt) |
| `docker compose down -v` + `up -d` + nova carga | Local (Docker) | ✅ Migrações reaplicadas; contagens iguais às da carga anterior | [Contagens](docker-seeds-contagens.txt) |
| Matriz de acesso pela API (contas da seed) | Local (Docker) | ✅ **17 de 17**: os 6 logins com senha entram; `expirado@` e `convite@` são recusados (401); Administrador e Participante recebem 403 no painel; Participante recebe 403 em `/api/patients`; o paciente expirado aparece como EXPIRED; `reagendamento@` vê o pedido PENDING | [Script e saída](docker-matriz-api.txt) |
| Backend: `./mvnw verify` completo | Local (Docker) | ✅ **BUILD SUCCESS**. Checkstyle: **0 violações**. **1137 testes**, 0 falhas, 0 erros, 0 ignorados (unidade e integração com Testcontainers, incluindo `DemoSeedIntegrationTest`, `DemoSeedSprint4IntegrationTest` e `OpenApiContractIntegrationTest`). JaCoCo: **98,59% das linhas (3210/3256)**, 90,22% dos ramos; "All coverage checks have been met" | [Log](docker-backend-verify.txt) |
| Web: `npm ci`, `format:check`, `lint`, `build` | Local (clone limpo) | ✅ Todos aprovados. O `format:check` passou sem ajuste de final de linha, o que confirma a correção do `.gitattributes` da T27.5 (A13) | [npm ci](docker-web-npm-ci.txt), [format](docker-web-format-check.txt), [lint](docker-web-lint.txt), [build](docker-web-build.txt) |
| Web: `npm run test:coverage -- --maxWorkers=2` | Local (clone limpo) | ⚠️ **627 de 628**. A única falha é a já conhecida `recrutamento.rf20.test.tsx` (1365 ms contra o limite de 1 s do `findByRole`; A16). O arquivo isolado passou **3 de 3** vezes logo depois. Na CI a suíte passa inteira | [Log](docker-web-tests.txt) |
| E2E web (Playwright) contra `compose.e2e.yaml` | Local (Docker) | ✅ **35 de 35** em 4,8 min, com `--workers=1`, incluindo os **11 testes de RF19–RF22** da T34.2. Rodado na branch do PR #156 (`d245078`: `development` + specs da Sprint 4). A 1ª subida da stack falhou por causa do ambiente (A17); a 2ª, do zero, passou | [Stack](docker-e2e-stack-2.txt), [Playwright](docker-e2e-playwright-2.txt); 1ª tentativa: [stack](docker-e2e-stack-1.txt), [Playwright](docker-e2e-playwright-1.txt) |
| Mobile: `npm ci`, Jest com cobertura, `tsc` | Local (clone limpo) | ✅ `npm ci` (1095 pacotes; a 1ª tentativa caiu por `ECONNRESET` da rede e foi repetida). Jest (`npm run test:report -- --ci --runInBand --coverage`): **354 de 354** em 26 suítes, **93,78% das linhas**. `npx tsc --noEmit`: sem erros | [npm ci](docker-mobile-npm-ci.txt), [Jest](docker-mobile-tests.txt), [tsc](docker-mobile-tsc.txt) |
| Mobile: `npx expo install --check` | Local (clone limpo) | ❌ **Falhou** (A12): agora são **12 pacotes** abaixo do patch esperado pelo SDK 58 (eram 8 na rodada da madrugada), entre eles `expo` 58.0.26 (esperado ~58.1.2), `react-native` 0.88.1 (esperado 0.88.2) e `expo-modules-core` 58.1.0 (esperado ~58.2.1) | [Log](docker-mobile-expo-check.txt); rodada anterior: [log](mobile-expo-check.txt) |
| E2E mobile (Maestro) | CI | ✅ **1/1 fluxo** ("Login do participante e próximas visitas") no ae61d98. Os fluxos de RF19 e RF20 estão no PR #163 (T34.3), ainda sem CI verde (A8) | [Run 48227719922](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719922) |
| Lint do OpenAPI | Local | ✅ Com o `redocly.yaml` da T27.6: **válido, 0 erros, 1 aviso** (A15). Com as regras padrão: 0 erros, 82 avisos | [Log](openapi-lint.txt), [regras padrão](openapi-lint-regras-padrao.txt) |
| Aderência OpenAPI × `/v3/api-docs` | Local (Docker) | ✅ `OpenApiContractIntegrationTest` e `OpenApiOperationsTest` passaram dentro do `mvnw verify` | [Log](docker-backend-verify.txt) |

### Evidência da CI

| Workflow | Run | Commit | Resultado |
| --- | --- | --- | --- |
| CI | [48227655592](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227655592) | 0c68d80 (PR #155) | Todos os jobs `success`; última execução **completa** na `development` |
| CI | [48227719904](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719904) | ae61d98 (PR #159) | Web, E2E web, mobile e relatório `success`; backend `failure` por falha de rede no download do Maven (A14). O `mvnw verify` local da rodada com Docker cobre esse commit |
| CI (PR #156) | [48229029440](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48229029440) | 735878c (branch da T34.2) | Backend, Web, Mobile e **E2E Web 35/35** `success` |
| E2E Mobile | [48227719922](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719922) | ae61d98 (PR #159) | Maestro `success`; 1/1 fluxo |
| E2E Mobile (PR #162) | [48233712576](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48233712576) | branch desta task | 1ª tentativa: o `docker build` do backend não baixou o Maven (A14); 2ª tentativa: `success` |

Resumo teste a teste do bot (`docs/test-ci/development/`, PR do bot #146, branch `ci-reports/development`):

| Commit | Backend · JUnit | Web · Vitest | Web E2E · Playwright | Mobile · Jest | Total | Falhas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1c02f8c (#153) | 1099 | 621 | 24 | 354 | 2098 | 0 |
| 24f003e (#154) | 1099 | 628 | 24 | 354 | 2105 | 0 |
| 0c68d80 (#155) | 1130 | 628 | 24 | 354 | **2136** | 0 |
| ae61d98 (#159) | não executada na CI (A14); **1137 local** | 628 | 24 | 354 | — | 0 |

Os 7 testes a mais no backend local (1137 contra 1130) são os de `DemoSeedSprint4IntegrationTest`, que entraram com o #159.

### Cobertura

| Camada | Linhas | Ramos | Meta | Fonte |
| --- | --- | --- | --- | --- |
| Backend (JaCoCo) | **98,59%** (3210/3256) | 90,22% | 80% das linhas: **atendida** | `mvnw verify` local no ae61d98 ([log](docker-backend-verify.txt)); mesmo número na CI do 0c68d80 ([por pacote](backend-coverage-ci.csv)) |
| Web (Vitest) | 90,70% (2390/2635) | 83,44% | Limites por componente no `vite.config.ts`; job verde | `coverage-summary.json`, run 48227655592 (localmente o Vitest não gera o relatório quando há falha, A16) |
| Mobile (Jest) | **93,78%** (1537/1639) | 90,32% (CI) | 80% das linhas: **atendida** | Jest local no clone limpo ([log](docker-mobile-tests.txt)); mesmo número na CI (`lcov.info`, run 48227655592) |

Os menores pacotes do backend em linhas são `users.infrastructure` (71,43%), `visits.api` (90,00%) e `visits.application` (90,78%); com a T32.3, os quatro pacotes `patients.*` chegaram a 100%.

## Matriz de regressão RF01–RF22 e gestão de pacientes

Caminhos do backend relativos a `backend/src/test/java/clinicalstudypb/`; da web, a `web/`; do mobile, a `mobile/src/__tests__/`. Todas as suítes citadas passaram no `mvnw verify` local, no Vitest/Jest locais (exceto A16, que passa isolado e na CI) e na CI. A última coluna diz como o ponto crítico foi conferido contra a stack real nesta regressão.

| RF | Backend (JUnit) | Web (Vitest) | Mobile (Jest) | E2E | Conferência contra a stack real |
| --- | --- | --- | --- | --- | --- |
| RF01 Usuários | `users/User{Controller,Service,Integration}Test` | `src/pages/usuarios/listagem.test.tsx`, `src/components/usuarios/*` | — | — | Testes de integração (Testcontainers) |
| RF02 Login/logout | `auth/Auth{Service,Integration,ControllerValidation}Test`, `auth/JwtServiceTest` | `src/pages/login/login.test.tsx`, `src/services/auth.test.ts` | `authScreens`, `authProvider`, `session`, `loginForm` | `e2e/auth/login.spec.ts`, `e2e/auth/tab-session.spec.ts`; Maestro `login-proximas-visitas.yaml` | Playwright local; matriz da API (6 logins, 2 recusas) |
| RF03 Autorização | `auth/AuthorizationIntegrationTest`, `candidates/CandidateFlowPermissionMatrixIntegrationTest` | `src/components/auth/ProtectedRoute.test.tsx` | `navigation` | Bloqueios do Administrador em `rf21`/`rf22` | Matriz da API (403 no painel e em pacientes) |
| RF04 Estudos | `studies/Study{Controller,Service,Integration}Test` | `src/pages/estudos/listagem.test.tsx`, `visualizar.test.tsx`, `src/components/estudos/ModalEstudo.test.tsx` | — | `e2e/studies/create-study.spec.ts` | Playwright local |
| RF05 Critérios | `criteria/StudyCriterion{Service,Integration}Test` | `src/pages/estudos/criterios.test.tsx` | — | Fluxos E2E | Playwright local |
| RF06 Visitas previstas | `visits/PlannedVisitIntegrationTest` | `src/pages/estudos/visitas-previstas.test.tsx` | `plannedVisitCard` | Fluxos E2E | Playwright local |
| RF07 Estado do estudo | `studies/StudyStatusIntegrationTest`, `StudyLifecycleIntegrationTest`, `StudyProtocolFlowIntegrationTest`, `IntegratedStudyReadinessTest` | `src/pages/estudos/useRequisitosTransicao.test.tsx`, `src/components/estudos/SeloEstadoEstudo.test.tsx` | — | Fluxos E2E | Playwright local |
| RF08 Candidatos | `candidates/Candidate{Service,Integration,Concurrency}Test`, `auth/ActivationIntegrationTest` | `src/components/candidatos/ModalNovoCandidato.test.tsx`, `CardCandidato.test.tsx`, `ModalCancelarCandidatura.test.tsx` | `activationForm` | `e2e/flows/full-recruitment.spec.ts` | Playwright local |
| RF09 Elegibilidade | `candidates/EligibilityEvaluation{Service,Integration}Test`, `EligibilityConcurrencyIntegrationTest` | `src/components/candidatos/AvaliacaoElegibilidade.test.tsx` | — | `full-recruitment.spec.ts` | Playwright local |
| RF10 Consentimento simulado | `consent/SimulatedConsentIntegrationTest`, `StudyInvitation{Controller,Service}Test`, `candidates/CandidateFlowNegativePathsIntegrationTest` | `src/components/candidatos/ConsentimentoSimulado.test.tsx` | `invitations`, `invitationApi`, `invitationErrors` | — (Maestro não cobre) | Testes de integração; `convite@` existe sem senha (401 no login) |
| RF11 Inclusão | `participants/Participant{Service,Integration,Concurrency}Test` | `src/components/candidatos/ModalConfirmarInclusao.test.tsx`, `PainelParticipantesVagas.test.tsx` | — | `full-recruitment.spec.ts`, `reference-flow.spec.ts` | Playwright local |
| RF12 Agendamento | `scheduling/ScheduledVisit{Controller,Service,Integration,Lifecycle}Test` | `src/components/visitas/ModalAgendarVisita.test.tsx`, `VisitasParticipante.test.tsx` | — | `reference-flow.spec.ts` | Playwright local |
| RF13 Desfechos | `scheduling/ScheduledVisitIntegrationTest`, `ScheduledVisitTest` | `src/components/visitas/ModalDesfechoVisita.test.tsx`, `ListaVisitasAgendadas.test.tsx`, `src/pages/visitas/visitas.test.tsx` | — | `reference-flow.spec.ts` | Playwright local |
| RF14 Resultados | `results/ActivityResult{,Controller,Service,Integration}Test` | `src/components/visitas/ModalResultadosVisita.test.tsx`, `FormularioResultadoAtividade.test.tsx` | — | — | Testes de integração |
| RF15 Histórico | `history/ParticipantHistoryIntegrationTest` | `src/components/estudos/HistoricoParticipante.test.tsx` | — | — | Testes de integração |
| RF16 Retirada | `participants/ParticipantWithdrawalIntegrationTest`, `scheduling/ScheduledVisitParticipantWithdrawalTest` | `src/components/participantes/ModalRegistrarRetirada.test.tsx`, `src/pages/recrutamento/recrutamento.test.tsx` | — | `e2e/participants/withdrawal.spec.ts` | Playwright local |
| RF17 Meus estudos (app) | `me/ParticipantSelf{Controller,Service,Integration}Test` | — | `studies`, `studyApi`, `studyPresentation` | Maestro no PR #163 (A8) | Testes de integração |
| RF18 Minhas visitas (app) | `me/ParticipantSelf*Test` | — | `visits`, `visitApi`, `visitPresentation` | Maestro `login-proximas-visitas.yaml` | Matriz da API (`/api/me/visits` das 3 contas); Maestro na CI |
| RF19 Presença e reagendamento | `scheduling/VisitReschedule{,Request,Controller,Service,Integration}Test` | `src/pages/visitas/visitas.rf19.test.tsx`, `src/components/visitas/ModalDecisaoReagendamento.test.tsx`, `SolicitacoesReagendamento.test.tsx`, `PresencaConfirmada.test.tsx` | `visitPresenceReschedule`, `suggestedDateTimeField` | `e2e/sprint4/rf19-reschedule-request.spec.ts` (PR #156); Maestro no PR #163 | Playwright local (pedido, aceite e recusa na web); matriz da API (`reagendamento@` com pedido PENDING) |
| RF20 Retirada voluntária | `participants/WithdrawalRequest{Controller,Service,Integration}Test` | `src/components/estudos/ParticipantesEstudo.rf20.test.tsx`, `src/pages/recrutamento/recrutamento.rf20.test.tsx`, `src/hooks/useSolicitacoesRetirada.test.tsx` | `studyWithdrawal` | `e2e/sprint4/rf20-withdrawal-request.spec.ts` (PR #156); Maestro no PR #163 | Playwright local (efetivação na web e 409 no pedido repetido) |
| RF21 Painel | `monitoring/Monitoring{Controller,Service,DashboardIntegration}Test` | `src/pages/dashboard/visao-geral.test.tsx` | — | `e2e/sprint4/rf21-dashboard.spec.ts` (PR #156) | Playwright local (métricas exatas do estudo); matriz da API |
| RF22 Relatório e CSV | `monitoring/StudyReport{Integration,CsvExporter}Test` | `src/pages/relatorios/relatorios.test.tsx` | — | `e2e/sprint4/rf22-report.spec.ts` (PR #156) | Playwright local (relatório, cards e download real do CSV) |
| Pacientes (2.2–2.4) | `patients/Patient{Controller,Service,QueryRepository,ManagementIntegration}Test` | `src/pages/pacientes/listagem.test.tsx` | — | — | Matriz da API (`expirado@` listado como EXPIRED; 403 para Participante); testes de integração |
| Seeds | `support/DemoSeedIntegrationTest`, `support/DemoSeedSprint4IntegrationTest` | — | — | A stack E2E carrega as seeds | Cinco cargas duas vezes e após `down -v`, sem duplicar |
| Contrato | `support/OpenApiContractIntegrationTest`, `OpenApiOperationsTest` | — | — | — | `mvnw verify` local e lint Redocly |

## Achados

| ID | Achado | Tratamento |
| --- | --- | --- |
| A1 | O README dizia que o Flyway versiona **V1–V15** (seções 2 e 3); existem V16 (presença e reagendamento), V17 (solicitações de retirada) e V18 (arquivamento de contas). | **Corrigido** nas seções 2 e 3. Confirmado na instalação limpa: V1–V18. |
| A2 | A tabela de funcionalidades marcava RF19–RF22 como "Previstos para a Sprint 4" e não citava a gestão de pacientes; o texto dizia que painel e relatórios usavam protótipos. | **Corrigido**: uma linha por RF19–RF22, linha de Pacientes e texto do painel e do relatório com as rotas da API. |
| A3 | A lista de módulos do backend não incluía `monitoring` e `patients`; a descrição do mobile não citava RF19 e RF20. | **Corrigido** na seção 2. |
| A4 | Os comandos do teste por aba (T24.4) estavam fora de bloco de código. | **Corrigido**. |
| A5 | O [guia do backend](../../../../backend/docs/eligibility-integration.md#migrações), citado pelo README, listava só V7–V10. | **Corrigido**: V11–V18 descritas, sequência V1 a V18. |
| A6 | O [README mobile](../../../../mobile/README.md) dizia V1–V15 e "bloco reservado para RF19, sem botões ativos"; o detalhe do estudo não citava RF20; o roteiro mandava recarregar "as 4 seeds". | **Corrigido** (V1–V18, ações do RF19 e RF20, cinco seeds). |
| A7 | A tabela DevOps dizia "quatro cargas fictícias" e a seção do aplicativo, "as 4 seeds", depois da quinta carga do #159. Na seção de seeds, a frase "`DemoSeedIntegrationTest` executa os quatro scripts" não cita o `DemoSeedSprint4IntegrationTest`. | **Corrigido** fora da seção de seeds. A frase da seção de seeds fica com a T35.1 (registro da Release 2). |
| A8 | O E2E mobile (Maestro) na `development` tem **um único fluxo**. RF17, RF19 e RF20 no app não têm E2E. | **Em andamento — T34.3** (PR #163, de outro integrante). A revisão de QA pediu alterações: o E2E Mobile falha de forma intermitente por uma corrida no `launchApp` com `clearState`. |
| A9 | O Playwright na `development` (24 testes) não cobre RF19–RF22. | **Resolvido pela T34.2** (PR #156, pronto para revisão): **35/35** localmente e na CI. Falta o merge. |
| A10 | O README pede "Node.js 22"; o `npm ci` da web com Node 22.22.0 avisa `EBADENGINE` (`jsdom@30.1.3`, `@asamuzakjp/css-color@7.1.7` e outros pedem `^22.22.2`). Instalação e suítes funcionaram. Repetido na instalação limpa. | **Recomendação**: README pedir Node 22.22.2 ou superior (decisão da equipe). |
| A11 | Com Vitest, Jest e Maven em paralelo, a máquina não deu conta (workers sem resposta, testes acima de 5 s). | Ambiente (CPU e RAM). O README já orienta `--maxWorkers=1`; sem mudança. |
| A12 | `npx expo install --check` (passo do README) falha: `expo` 58.0.26 (esperado ~58.1.1) e outros 7 pacotes abaixo do patch atual do SDK 58. Na instalação limpa de 09/12 à noite, a lista subiu para **12 pacotes** (`@expo/ui`, `expo`, `expo-glass-effect`, `expo-image`, `expo-router`, `expo-secure-store`, `expo-splash-screen`, `expo-status-bar`, `react-native`, `react-native-screens`, `expo-modules-core` e `jest-expo`): o resultado depende das versões publicadas no dia, e a T26.5 tinha registrado "Dependencies are up to date". Jest e `tsc` passam com as versões travadas no `package-lock.json`. | **Pendente**: decidir entre `npx expo install --fix` (task mobile, com nova rodada de Jest e Maestro) ou registrar a exceção no README antes da tag. |
| A13 | Worktree criado sem `-c core.autocrlf=false` saiu com CRLF e o `format:check` falhou em 212 arquivos. | **Resolvido** pelo `.gitattributes` da T27.5 (#157); confirmado no clone limpo (`format:check` aprovado). |
| A14 | Na CI do ae61d98, o backend falhou antes de compilar: o Maven Wrapper não baixou o Maven (`wget: Failed to fetch`). O mesmo aconteceu no `docker build` do E2E Mobile do PR #162. | **Coberto localmente** pelo `mvnw verify` com Docker (1137 testes, 98,59%). Falta **reexecutar o job** na `development` para a T35.3 citar uma run verde do commit final. |
| A15 | Lint OpenAPI com o `redocly.yaml`: 1 aviso, `operation-2xx-response` em `PUT /api/studies/{studyId}/candidates/{candidateId}/consent` (rota retirada, só com respostas de erro). | Aceitável; registrar na Release 2 ou ajustar o `redocly.yaml`. |
| A16 | `web/src/pages/recrutamento/recrutamento.rf20.test.tsx` depende do tempo padrão de 1 s do `findByRole` para achar **Efetivar retirada**. Falhou na suíte completa também no clone limpo (1365 ms); isolado, passou 3 de 3. Passa na CI. | **Recomendação**: passar `{ timeout: … }` nessa espera, como em outros testes da web. Não alterado aqui (fora do escopo da regressão). |
| A17 | Na 1ª subida da stack E2E (`npm run e2e:stack:up`), o contêiner do banco foi **recriado** cerca de 45 s depois de o backend aplicar as migrações. Como o banco é `tmpfs`, ficou vazio; o backend continuou "healthy" e a seed falhou com `relation "users" does not exist` (o script parou com código 3). O Playwright rodado em seguida teve 23 falhas, todas por falta de dados. Com `e2e:stack:down` e uma nova subida, tudo passou. Não houve OOM nem reinício do contêiner (`RestartCount=0`, `OOMKilled=false`). | **Corrigido no README** (seção do E2E web): se a carga falhar com essa mensagem, rodar `npm run e2e:stack:down` e subir de novo. Vale observar se acontece na CI. |
| A18 | As visitas da seed usadas por RF19 e RF20 (05/01/2027) têm data fixa. A partir de 05/01/2027 elas deixam de ser futuras e quebram os fluxos Maestro de RF19, o E2E web e o roteiro de demonstração. | **Pendente — T34.1**: mover as datas (ou torná-las relativas) antes de 04/01/2027, se a Review ou a demonstração cair depois disso. |

Outras desatualizações fora do README principal, para o registro da Release 2 (T35.1) e os diagramas:

- `releases/release2/README.md` ainda marca RF19–RF22 como "Sprint 4" sem implementação, RF21/RF22 como protótipos e a tag para 07/12/2026.
- A tabela da equipe no README principal não tem a coluna da Sprint 4.
- `docs/diagrams/README.md` cita V1–V15 e o diagrama de casos de uso vai até RF18.
- As seções "Retirada de participantes na web (T22.3)" e "Solicitações voluntárias de retirada na web (T29.6 / RF20)" estão depois da seção 7, fora da numeração; RF19 na web (T28.6), o painel (T30.4) e o relatório (T31.2) não têm seção de uso própria no README.

## Predecessoras e PRs relacionados

| Task / PR | Situação em 09/12/2026 | Impacto na T34.4 |
| --- | --- | --- |
| T34.1 — seeds da Sprint 4 (#159) | **Integrado** | Cinco cargas conferidas duas vezes na instalação limpa |
| T31.2/T31.3 — relatório web RF22 (#154) | **Integrado** | RF22 na web, coberto pelo Playwright local |
| T32.3 — testes backend de pacientes (#155) | **Integrado** | `patients.*` a 100% das linhas |
| T27.5 — CI e LF (#157) | **Integrado** | Resolve A13 |
| T27.6 — lint OpenAPI (#158) | **Integrado** | Lint com configuração do projeto (A15) |
| T34.2 — E2E web RF19–RF22 (#156) | **Pronto para revisão**; 35/35 na CI e localmente | Resolve A9 quando integrado |
| T34.3 — Maestro RF19/RF20 (#163) | **Alterações pedidas** na revisão de QA (E2E Mobile intermitente) | Resolve A8 quando integrado |
| T35.3 — evidências da Sprint 4 (#160) | Aberto | Usa os números deste relatório |
| T33.2, T35.1 | Nenhum PR encontrado no GitHub | Verificar no board |

## O que fica de fora

- **Maestro local:** a máquina não tem emulador Android. A evidência do app é a CI (`mobile-e2e.yml`).
- **Navegação manual exploratória** na web (`npm run dev`) e no app (`npm run android`): não foi feita por uma pessoa. Os pontos críticos de cada RF foram conferidos contra a stack real por Playwright (35 testes), pela matriz da API e pelos testes de integração, como mostra a última coluna da matriz. Fica para a Review.
- **Merges pendentes:** os specs de RF19–RF22 (#156) e os fluxos Maestro de RF19/RF20 (#163) ainda não estão na `development`.
- **A12:** a decisão sobre o `expo install --check` é da equipe.

## Evidências

Logs sem códigos de cor; caminhos locais trocados por `<worktree>` e `<home>` e o usuário do sistema por `<usuário>`. Nenhum log contém os segredos do `.env`.

### Rodada com Docker (clone limpo do ae61d98)

| Arquivo | Comando | Resultado |
| --- | --- | --- |
| [docker-compose-up.txt](docker-compose-up.txt) | `docker compose up -d --build` (PowerShell; as linhas `NativeCommandError` são só o PowerShell embrulhando a saída de progresso do Docker) | Stack no ar |
| [docker-seeds-contagens.txt](docker-seeds-contagens.txt) | Contagem das tabelas antes e depois de cada carga das cinco seeds, e saída das cargas | Contagens idênticas |
| [docker-matriz-api.txt](docker-matriz-api.txt) | Script Node contra `http://localhost:8080` | 17/17 |
| [docker-backend-verify.txt](docker-backend-verify.txt) | `cd backend && ./mvnw -B verify` | BUILD SUCCESS; 1137 testes; JaCoCo 98,59% |
| [docker-web-npm-ci.txt](docker-web-npm-ci.txt) | `npm ci` | Aprovado; avisos `EBADENGINE` (A10) |
| [docker-web-format-check.txt](docker-web-format-check.txt), [docker-web-lint.txt](docker-web-lint.txt), [docker-web-build.txt](docker-web-build.txt) | `npm run format:check`, `npm run lint`, `npm run build` | Aprovados |
| [docker-web-tests.txt](docker-web-tests.txt) | `npm run test:coverage -- --maxWorkers=2` | 627/628 (A16) |
| [docker-e2e-stack-1.txt](docker-e2e-stack-1.txt), [docker-e2e-playwright-1.txt](docker-e2e-playwright-1.txt) | `npm run e2e:stack:up` e `npm run test:e2e -- --workers=1` (1ª tentativa) | Seed falhou (A17); 12/35 |
| [docker-e2e-stack-2.txt](docker-e2e-stack-2.txt), [docker-e2e-playwright-2.txt](docker-e2e-playwright-2.txt) | `npm run e2e:stack:down`, `npm run e2e:stack:up` e `npm run test:e2e -- --workers=1` | **35/35** |
| [docker-mobile-npm-ci.txt](docker-mobile-npm-ci.txt), [docker-mobile-tests.txt](docker-mobile-tests.txt), [docker-mobile-tsc.txt](docker-mobile-tsc.txt) | `npm ci`, `npm run test:report -- --ci --runInBand --coverage`, `npx tsc --noEmit` | 1095 pacotes; **354/354**, 93,78% das linhas; `tsc` sem erros |
| [docker-mobile-expo-check.txt](docker-mobile-expo-check.txt) | `npx expo install --check` | Falhou: 12 pacotes (A12) |

### Rodada sem Docker

| Arquivo | Comando | Commit | Resultado |
| --- | --- | --- | --- |
| [backend-checkstyle.txt](backend-checkstyle.txt) | `./mvnw -B -ntp checkstyle:check` | ae61d98 | 0 violações |
| [backend-unit-tests.txt](backend-unit-tests.txt) | `./mvnw -B -ntp test '-Dtest=!*IntegrationTest*' -Dsurefire.failIfNoSpecifiedTests=false` | ae61d98 | 461 testes, 0 falhas |
| [backend-unit-tests-1-filtro-sem-aninhadas.txt](backend-unit-tests-1-filtro-sem-aninhadas.txt) | Mesmo comando com `-Dtest=!*IntegrationTest` | 1c02f8c | 468 testes, 25 erros só nas classes aninhadas de integração (sem Docker) |
| [backend-coverage-ci.csv](backend-coverage-ci.csv) | Extração do `jacoco.csv` do artefato `jacoco-report` | 0c68d80 (run 48227655592) | 98,59% das linhas |
| [web-npm-ci.txt](web-npm-ci.txt) | `npm ci` | 1c02f8c | 309 pacotes; avisos `EBADENGINE` (A10) |
| [web-format-check.txt](web-format-check.txt), [web-format-check-eol-auto.txt](web-format-check-eol-auto.txt) | `npm run format:check` e `npx prettier --check . --end-of-line auto` | 1c02f8c | Falha só por CRLF (A13) |
| [web-lint.txt](web-lint.txt) | `npm run lint` | 1c02f8c | Aprovado |
| [web-tests.txt](web-tests.txt) | `npm run test:coverage -- --maxWorkers=1` | ae61d98 | 627/628 (A16) |
| [web-tests-1-maxworkers2-concorrente.txt](web-tests-1-maxworkers2-concorrente.txt) | `npm run test:coverage -- --maxWorkers=2`, com Jest e Maven em paralelo | 1c02f8c | 536/537; 2 arquivos não iniciaram (A11) |
| [web-rf20-isolado.txt](web-rf20-isolado.txt), [2](web-rf20-isolado-2.txt), [3](web-rf20-isolado-3.txt), [4](web-rf20-isolado-4.txt) | `npx vitest run src/pages/recrutamento/recrutamento.rf20.test.tsx` | ae61d98 | 1 falha (com Jest em paralelo) e 3 aprovações |
| [web-build.txt](web-build.txt) | `npm run build` | ae61d98 | Aprovado |
| [mobile-npm-ci.txt](mobile-npm-ci.txt) | `npm ci` | 1c02f8c | 1095 pacotes |
| [mobile-tests.txt](mobile-tests.txt) | `npm run test:report -- --ci --runInBand --coverage` | ae61d98 | 354/354; 93,78% das linhas |
| [mobile-tests-1-concorrente.txt](mobile-tests-1-concorrente.txt) | Mesmo comando, com Vitest e Maven em paralelo | 1c02f8c | 350/354 (tempo de 5 s, A11) |
| [mobile-tsc.txt](mobile-tsc.txt) | `npx tsc --noEmit` | ae61d98 | Aprovado |
| [mobile-expo-check.txt](mobile-expo-check.txt) | `npx expo install --check` | 1c02f8c (dependências iguais no ae61d98) | Falhou (A12) |
| [openapi-lint.txt](openapi-lint.txt) | `npx --yes @redocly/cli@2.88.0 lint backend/openapi.yaml`, com `redocly.yaml` | ae61d98 | Válido, 1 aviso |
| [openapi-lint-regras-padrao.txt](openapi-lint-regras-padrao.txt) | Mesmo comando, sem `redocly.yaml` | 1c02f8c | Válido, 82 avisos |

## Critérios de aceitação

- [x] **Instalação limpa concluída sem passos fora do README:** clone novo, `.env` a partir do modelo, `docker compose up -d --build`, Flyway V1–V18, Swagger 200 e as cinco seeds duas vezes sem duplicar, tudo com os comandos do README. Os únicos ajustes foram os já documentados (`MSYS_NO_PATHCONV=1` no Git Bash) e a nova subida da stack E2E (A17).
- [x] **Cobertura ≥ 80% comprovada:** backend 98,59% das linhas no `mvnw verify` local do ae61d98 e na CI do 0c68d80; web 90,70% e mobile 93,78% das linhas (Jest local e CI).
- [ ] **Todas as suítes verdes:** verdes, com três ressalvas registradas: A16 (1 teste da web lento só nesta máquina, verde isolado e na CI), A12 (`expo install --check`, decisão da equipe) e o job de backend da CI no ae61d98 a reexecutar (A14). Os E2E da Sprint 4 dependem do merge do #156 (web) e do #163 (Maestro).
