# T34.4 — Regressão integrada RF01–RF22 e instalação limpa pelo README

[Voltar aos testes da Release 2](../README.md) · [Release 2](../../README.md)

> **Relatório PARCIAL e preparatório.** Esta versão **não** fecha a T34.4. A máquina usada não tem Docker, por isso a instalação limpa pelo Docker Compose, a carga das seeds, os testes de integração com Testcontainers, o Playwright contra a stack e o Maestro **não foram executados aqui**. O que está como "Local" foi de fato rodado nesta máquina; o que está como "CI" cita a execução do GitHub Actions; o restante está **pendente**, com os comandos do README no [checklist](#checklist-para-concluir-a-t344). Nenhum número deste relatório foi estimado.

Base: `development` **ae61d98a50061dc6c98f216e1a5833c88498e6bb** (merge do PR #159), integrada na branch `test/regressao-release2-t34-4` em 09/12/2026. A primeira rodada local foi feita sobre o **1c02f8c** (merge do PR #153); depois do merge da `development` as suítes locais foram repetidas, como indicado em cada linha.

## Escopo

- Requisitos funcionais RF01–RF22 e a gestão de pacientes pelo coordenador (backlog 2.2–2.4: consulta, desativação e arquivamento de convite expirado).
- Instalação limpa seguindo **somente** o [README principal](../../../../README.md): PostgreSQL pelo Compose, Flyway V1–V18, as cinco seeds executadas duas vezes, backend, web e mobile.
- Suítes: Maven `verify` com JaCoCo (meta de 80% das linhas), Vitest, Jest, Playwright, Maestro e lint do OpenAPI.
- Regra da task: qualquer passo que falhar ou estiver omisso no README deve ser corrigido antes da tag `release2`.

## Ambiente desta execução parcial

| Ferramenta | Versão observada |
| --- | --- |
| Sistema | Windows 11, Git Bash e PowerShell 5.1 |
| Docker | **Não instalado** (motivo de a execução ser parcial) |
| Java | JDK 21.0.12 (`JAVA_HOME` apontado para ele) |
| Node.js / npm | 22.22.0 / 10.9.4 |
| Redocly CLI | 2.88.0 (via `npx`, como no README) |

O worktree foi criado a partir de `origin/development` sem copiar `node_modules`, `.env` ou builds de outra instalação; `npm ci` instalou as dependências do zero (web: 309 pacotes; mobile: 1095 pacotes). Os `package-lock.json` não mudaram entre 1c02f8c e ae61d98.

## Situação por etapa

Legenda: **Local** = executado nesta máquina; **CI** = execução do GitHub Actions; **Pendente** = precisa de máquina com Docker (e Android, no caso do Maestro).

| Etapa | Situação | Resultado | Evidência |
| --- | --- | --- | --- |
| Auditoria do README como instalação limpa | Local (leitura) | 16 achados; 7 corrigidos nesta branch, 1 resolvido pela T27.5 e os demais encaminhados | [Achados](#achados) |
| `docker compose up -d --build`, Flyway V1–V18, Swagger 200 | **Pendente** | — | Sem Docker |
| Cinco seeds executadas duas vezes, sem duplicar | **Pendente** | — | Sem Docker. Na CI, `DemoSeedIntegrationTest` (22 testes) e `DemoSeedSprint4IntegrationTest` (7 testes) passaram no PR #159 ([run 48163796031](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48163796031)) |
| Backend: Checkstyle | Local (ae61d98; também no 1c02f8c) | Aprovado: **0 violações** | [Log](backend-checkstyle.txt) |
| Backend: testes de unidade (sem Testcontainers) | Local (ae61d98) | **461 testes** em 38 classes, 0 falhas (`-Dtest=!*IntegrationTest*`; no 1c02f8c: 443). Um primeiro filtro (`!*IntegrationTest`) deixou passar as classes aninhadas de `CandidateFlowNegativePathsIntegrationTest`, que falharam por falta de Docker (25 erros do Testcontainers) | [Log](backend-unit-tests.txt) |
| Backend: `mvnw verify` completo + JaCoCo | CI | **1130 testes**, 0 falhas; JaCoCo **98,59% das linhas (3210/3256)** no 0c68d80 | [Run 48227655592](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227655592), [cobertura por pacote](backend-coverage-ci.csv) |
| Backend no commit ae61d98 | CI | **Não executado**: o Maven Wrapper não conseguiu baixar o Maven (`wget: Failed to fetch …apache-maven-3.9.9-bin.zip`); os demais jobs passaram (achado A14) | [Run 48227719904](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719904) |
| Web: `npm run lint` | Local (1c02f8c) | Aprovado, sem avisos | [Log](web-lint.txt) |
| Web: `npm run format:check` | Local (1c02f8c) | Falhou em 212 arquivos só por CRLF no worktree; com `--end-of-line auto`, todos formatados. Corrigido na `development` pelo `.gitattributes` da T27.5 (achado A13) | [Log](web-format-check.txt), [sem final de linha](web-format-check-eol-auto.txt) |
| Web: `npm run test:coverage -- --maxWorkers=1` | Local (ae61d98) | **628 testes** em 58 arquivos: 627 aprovados e **1 falha** (`recrutamento.rf20.test.tsx`, tempo de espera de 1 s do `findByRole`; achado A16). Com a falha, o Vitest não gerou o relatório de cobertura. O mesmo arquivo isolado passou em 3 de 4 execuções. Na 1ª rodada (1c02f8c, 2 workers concorrendo com Jest e Maven), 2 arquivos não iniciaram (A11) | [Log](web-tests.txt), [isolado](web-rf20-isolado.txt), [1ª rodada](web-tests-1-maxworkers2-concorrente.txt) |
| Web: `npm run build` | Local (ae61d98) | Aprovado (`tsc --noEmit` e `vite build`) | [Log](web-build.txt) |
| Web: Vitest na CI | CI | **628 testes**, 0 falhas, no 0c68d80 e no ae61d98; 90,70% das linhas (2390/2635) no 0c68d80 | Runs 48227655592 e 48227719904 |
| E2E web (Playwright) na CI | CI | **24 de 24** no ae61d98 (sem RF19–RF22, ver A9) | Run 48227719904 |
| E2E web contra a stack local | **Pendente** | — | Sem Docker |
| Mobile: `npm run test:report -- --runInBand --coverage` | Local (ae61d98) | **354 testes** em 26 suítes, 0 falhas; **93,78% das linhas**. Na 1ª rodada (1c02f8c, concorrendo com Vitest e Maven), 4 testes passaram de 5 s (A11) | [Log](mobile-tests.txt), [1ª rodada](mobile-tests-1-concorrente.txt) |
| Mobile: `npx tsc --noEmit` | Local (ae61d98; também no 1c02f8c) | Aprovado, sem erros | [Log](mobile-tsc.txt) |
| Mobile: `npx expo install --check` | Local (1c02f8c) | **Falhou**: 8 pacotes abaixo do patch esperado pelo Expo (achado A12) | [Log](mobile-expo-check.txt) |
| Mobile: Jest na CI | CI | **354 testes**, 0 falhas, no 0c68d80 e no ae61d98; 93,78% das linhas (1537/1639) no 0c68d80 | Runs 48227655592 e 48227719904 |
| E2E mobile (Maestro) | CI | **1/1 fluxo** ("Login do participante e próximas visitas") no ae61d98 | [Run 48227719922](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719922) |
| Lint do OpenAPI | Local | Com o `redocly.yaml` da T27.6: **válido, 0 erros, 1 aviso**. Antes, com as regras padrão: 0 erros, 82 avisos | [Log com a configuração](openapi-lint.txt), [log com as regras padrão](openapi-lint-regras-padrao.txt) |
| Teste de aderência OpenAPI × `/v3/api-docs` | CI | `OpenApiContractIntegrationTest` passou (exige Docker) | Run 48227655592 |
| Conferência manual de RF01–RF22 e pacientes | **Pendente** | — | Ver o [checklist](#checklist-para-concluir-a-t344) |

### Evidência da CI

| Workflow | Run | Commit | Resultado |
| --- | --- | --- | --- |
| CI | [48227655592](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227655592) | 0c68d80 (PR #155) | Todos os jobs `success`; última execução **completa** na `development` |
| CI | [48227719904](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719904) | ae61d98 (PR #159) | Web, E2E web, mobile e relatório `success`; backend `failure` por falha de rede no download do Maven (A14) |
| CI | [48163796031](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48163796031) | e403875 (branch do PR #159) | Todos `success`; backend 1106 testes, incluindo as seeds da Sprint 4 |
| CI | [48152520384](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48152520384) | 1c02f8c (PR #153) | Todos `success`; 2098 testes; JaCoCo 98,53% |
| E2E Mobile | [48227719922](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48227719922) | ae61d98 (PR #159) | Maestro `success`; 1/1 fluxo |
| E2E Mobile | [48099987593](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48099987593) | 77f71e9 (PR #148) | Maestro `success`; 1/1 fluxo |

Resumo teste a teste do bot (`docs/test-ci/development/`, PR do bot #146, branch `ci-reports/development`):

| Commit | Backend · JUnit | Web · Vitest | Web E2E · Playwright | Mobile · Jest | Total | Falhas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1c02f8c (#153) | 1099 | 621 | 24 | 354 | 2098 | 0 |
| 24f003e (#154) | 1099 | 628 | 24 | 354 | 2105 | 0 |
| 0c68d80 (#155) | 1130 | 628 | 24 | 354 | **2136** | 0 |
| ae61d98 (#159) | não executada (A14) | 628 | 24 | 354 | 1006 | 0 |

### Cobertura

| Camada | Linhas | Ramos | Meta | Fonte |
| --- | --- | --- | --- | --- |
| Backend (JaCoCo) | **98,59%** (3210/3256) | 90,22% | 80% das linhas: **atendida** | `jacoco.csv` do artefato `jacoco-report`, run 48227655592 (0c68d80) |
| Backend (JaCoCo), referência anterior | 98,53% (3208/3256) | 89,76% | Atendida | Run 48152520384 (1c02f8c) |
| Web (Vitest) | 90,70% (2390/2635) | 83,44% | Limites por componente no `vite.config.ts`; job verde | `coverage-summary.json`, run 48227655592 |
| Mobile (Jest) | 93,78% (1537/1639) | 90,32% | 80% das linhas: **atendida** | `lcov.info`, run 48227655592 |

Os menores pacotes do backend em linhas são `users.infrastructure` (71,43%), `visits.api` (90,00%) e `visits.application` (90,78%); com a T32.3, os quatro pacotes `patients.*` chegaram a 100%. A tabela completa está em [backend-coverage-ci.csv](backend-coverage-ci.csv). A comprovação final pede o `mvnw verify` numa máquina com Docker ou uma nova execução verde do backend na `development` (A14).

## Matriz de regressão RF01–RF22 e gestão de pacientes

Caminhos do backend relativos a `backend/src/test/java/clinicalstudypb/`; da web, a `web/`; do mobile, a `mobile/src/__tests__/`. "CI" = verde na última execução completa (run 48227655592, 0c68d80; Maestro na run 48227719922, ae61d98). "Manual pendente" = ponto crítico que exige a stack.

| RF | Backend (JUnit) | Web (Vitest) | Mobile (Jest) | E2E | CI | Manual pendente |
| --- | --- | --- | --- | --- | --- | --- |
| RF01 Usuários | `users/User{Controller,Service,Integration}Test` | `src/pages/usuarios/listagem.test.tsx`, `src/components/usuarios/*` | — | — | Verde | Cadastrar coordenador e ver na lista |
| RF02 Login/logout | `auth/Auth{Service,Integration,ControllerValidation}Test`, `auth/JwtServiceTest` | `src/pages/login/login.test.tsx`, `src/services/auth.test.ts` | `authScreens`, `authProvider`, `session`, `loginForm` | `e2e/auth/login.spec.ts`, `e2e/auth/tab-session.spec.ts`; Maestro `mobile/e2e/maestro/login-proximas-visitas.yaml` | Verde | Senha errada e logout na web e no app |
| RF03 Autorização | `auth/AuthorizationIntegrationTest`, `candidates/CandidateFlowPermissionMatrixIntegrationTest` | `src/components/auth/ProtectedRoute.test.tsx` | `navigation` | — | Verde | Coordenador em `/usuarios` recebe 403 |
| RF04 Estudos | `studies/Study{Controller,Service,Integration}Test` | `src/pages/estudos/listagem.test.tsx`, `visualizar.test.tsx`, `src/components/estudos/ModalEstudo.test.tsx` | — | `e2e/studies/create-study.spec.ts` | Verde | Cadastrar estudo |
| RF05 Critérios | `criteria/StudyCriterion{Service,Integration}Test` | `src/pages/estudos/criterios.test.tsx` | — | Fluxos E2E | Verde | Critério sem tipo |
| RF06 Visitas previstas | `visits/PlannedVisitIntegrationTest` | `src/pages/estudos/visitas-previstas.test.tsx` | `plannedVisitCard` | Fluxos E2E | Verde | Visita com atividade |
| RF07 Estado do estudo | `studies/StudyStatusIntegrationTest`, `StudyLifecycleIntegrationTest`, `StudyProtocolFlowIntegrationTest`, `IntegratedStudyReadinessTest` | `src/pages/estudos/useRequisitosTransicao.test.tsx`, `src/components/estudos/SeloEstadoEstudo.test.tsx` | — | Fluxos E2E | Verde | Recrutamento bloqueado sem protocolo; execução exige participante ativo (T27.2) |
| RF08 Candidatos | `candidates/Candidate{Service,Integration,Concurrency}Test`, `auth/ActivationIntegrationTest` | `src/components/candidatos/ModalNovoCandidato.test.tsx`, `CardCandidato.test.tsx`, `ModalCancelarCandidatura.test.tsx` | `activationForm` | `e2e/flows/full-recruitment.spec.ts` | Verde | Cadastro com código de convite |
| RF09 Elegibilidade | `candidates/EligibilityEvaluation{Service,Integration}Test`, `EligibilityConcurrencyIntegrationTest` | `src/components/candidatos/AvaliacaoElegibilidade.test.tsx` | — | `full-recruitment.spec.ts` | Verde | Avaliar candidato |
| RF10 Consentimento simulado | `consent/SimulatedConsentIntegrationTest`, `StudyInvitation{Controller,Service}Test`, `candidates/CandidateFlowNegativePathsIntegrationTest` | `src/components/candidatos/ConsentimentoSimulado.test.tsx` | `invitations`, `invitationApi`, `invitationErrors` | — (Maestro não cobre) | Verde | Ativar `convite@…` e decidir no app |
| RF11 Inclusão | `participants/Participant{Service,Integration,Concurrency}Test` | `src/components/candidatos/ModalConfirmarInclusao.test.tsx`, `PainelParticipantesVagas.test.tsx` | — | `full-recruitment.spec.ts`, `reference-flow.spec.ts` | Verde | Disputa pela última vaga |
| RF12 Agendamento | `scheduling/ScheduledVisit{Controller,Service,Integration,Lifecycle}Test` | `src/components/visitas/ModalAgendarVisita.test.tsx`, `VisitasParticipante.test.tsx` | — | `reference-flow.spec.ts` | Verde | Agendar e bloquear duplicidade |
| RF13 Desfechos | `scheduling/ScheduledVisitIntegrationTest`, `ScheduledVisitTest` | `src/components/visitas/ModalDesfechoVisita.test.tsx`, `ListaVisitasAgendadas.test.tsx`, `src/pages/visitas/visitas.test.tsx` | — | `reference-flow.spec.ts` | Verde | Realizada, ausente e cancelada com justificativa |
| RF14 Resultados | `results/ActivityResult{,Controller,Service,Integration}Test` | `src/components/visitas/ModalResultadosVisita.test.tsx`, `FormularioResultadoAtividade.test.tsx` | — | — | Verde | Registrar resultado em visita realizada |
| RF15 Histórico | `history/ParticipantHistoryIntegrationTest` | `src/components/estudos/HistoricoParticipante.test.tsx` | — | — | Verde | Histórico com nome da atividade (T27.3) |
| RF16 Retirada | `participants/ParticipantWithdrawalIntegrationTest`, `scheduling/ScheduledVisitParticipantWithdrawalTest` | `src/components/participantes/ModalRegistrarRetirada.test.tsx`, `src/pages/recrutamento/recrutamento.test.tsx` | — | `e2e/participants/withdrawal.spec.ts` | Verde | Retirada cancela visitas futuras e mantém a vaga |
| RF17 Meus estudos (app) | `me/ParticipantSelf{Controller,Service,Integration}Test` | — | `studies`, `studyApi`, `studyPresentation` | — (Maestro não cobre) | Verde | Lista e detalhe no emulador |
| RF18 Minhas visitas (app) | `me/ParticipantSelf*Test` | — | `visits`, `visitApi`, `visitPresentation` | Maestro `login-proximas-visitas.yaml` | Verde | Próximas e histórico |
| RF19 Presença e reagendamento | `scheduling/VisitReschedule{,Request,Controller,Service,Integration}Test` | `src/pages/visitas/visitas.rf19.test.tsx`, `src/components/visitas/ModalDecisaoReagendamento.test.tsx`, `SolicitacoesReagendamento.test.tsx`, `PresencaConfirmada.test.tsx` | `visitPresenceReschedule`, `suggestedDateTimeField` | **Nenhum** na `development` (web na T34.2, PR #156; Maestro não cobre) | Verde | `reagendamento@…` no app; aprovar/recusar o pedido na web |
| RF20 Retirada voluntária | `participants/WithdrawalRequest{Controller,Service,Integration}Test` | `src/components/estudos/ParticipantesEstudo.rf20.test.tsx`, `src/pages/recrutamento/recrutamento.rf20.test.tsx`, `src/hooks/useSolicitacoesRetirada.test.tsx` | `studyWithdrawal` | **Nenhum** na `development` (PR #156) | Verde | `retirada@…`: efetivar na web e ver **Solicitação concluída** |
| RF21 Painel | `monitoring/Monitoring{Controller,Service,DashboardIntegration}Test` | `src/pages/dashboard/visao-geral.test.tsx` | — | **Nenhum** na `development` (PR #156) | Verde | Números do painel batem com a carga |
| RF22 Relatório e CSV | `monitoring/StudyReport{Integration,CsvExporter}Test` | `src/pages/relatorios/relatorios.test.tsx` (T31.3, PR #154) | — | **Nenhum** na `development` (PR #156) | Verde | Relatório e download do CSV em `/relatorios` |
| Pacientes (2.2–2.4) | `patients/Patient{Controller,Service,QueryRepository,ManagementIntegration}Test` (T32.3) | `src/pages/pacientes/listagem.test.tsx` (T32.5) | — | — | Verde | Filtros, bloqueio de desativação com participação ativa, arquivar `expirado@…` |
| Seeds | `support/DemoSeedIntegrationTest`, `support/DemoSeedSprint4IntegrationTest` | — | — | A stack E2E carrega as seeds | Verde (`DemoSeedSprint4IntegrationTest` na run 48163796031, do PR #159) | Cinco cargas duas vezes, sem duplicar |
| Contrato | `support/OpenApiContractIntegrationTest`, `OpenApiOperationsTest` | — | — | — | Verde | — |

## Achados

| ID | Achado | Tratamento |
| --- | --- | --- |
| A1 | O README dizia que o Flyway versiona **V1–V15** (seções 2 e 3); existem V16 (presença e reagendamento), V17 (solicitações de retirada) e V18 (arquivamento de contas). | **Corrigido** nas seções 2 e 3. Na seção de seeds, a T34.1 (#159) já passou para V1–V18. |
| A2 | A tabela de funcionalidades marcava RF19–RF22 como "Previstos para a Sprint 4" e não citava a gestão de pacientes; o texto dizia que painel e relatórios usavam protótipos. | **Corrigido**: uma linha por RF19–RF22, linha de Pacientes e texto do painel e do relatório com as rotas da API (RF22 integrado pelo #154). |
| A3 | A lista de módulos do backend não incluía `monitoring` e `patients`; a descrição do mobile não citava RF19 e RF20. | **Corrigido** na seção 2. |
| A4 | Os comandos do teste por aba (T24.4) estavam fora de bloco de código. | **Corrigido**. |
| A5 | O [guia do backend](../../../../backend/docs/eligibility-integration.md#migrações), citado pelo README, listava só V7–V10. | **Corrigido**: V11–V18 descritas, sequência V1 a V18. |
| A6 | O [README mobile](../../../../mobile/README.md) dizia V1–V15 e "bloco reservado para RF19, sem botões ativos"; o detalhe do estudo não citava RF20; o roteiro mandava recarregar "as 4 seeds". | **Corrigido** (V1–V18, ações do RF19 e RF20, cinco seeds). |
| A7 | A tabela DevOps dizia "quatro cargas fictícias" e a seção do aplicativo, "as 4 seeds", depois da quinta carga do #159. | **Corrigido** fora da seção de seeds. Na seção de seeds (da T34.1), a frase "`DemoSeedIntegrationTest` executa os quatro scripts" continua certa para esse teste, mas não cita o `DemoSeedSprint4IntegrationTest`: **pendente — T34.1/T35.1**. |
| A8 | O E2E mobile (Maestro) tem **um único fluxo** (`mobile/e2e/maestro/login-proximas-visitas.yaml`). RF10, RF17, RF19 e RF20 no app não têm E2E. | **Pendente**: task para fluxos Maestro de RF19 e RF20 antes da tag, ou registro explícito da limitação na Release 2. |
| A9 | O Playwright na `development` (24 testes) não cobre RF19–RF22 nem pacientes. | **Pendente — T34.2** (PR #156, draft). |
| A10 | O README pede "Node.js 22"; o `npm ci` da web com Node 22.22.0 avisa `EBADENGINE` em `jsdom@30.1.3`, `w3c-xmlserializer@6.0.0`, `@asamuzakjp/css-color@7.1.7` e `@asamuzakjp/dom-selector@10.0.4`, que pedem `^22.22.2`. A instalação e as suítes funcionaram. | **Recomendação**: README pedir Node 22.22.2 ou superior (decisão da equipe). |
| A11 | Nesta máquina, o Vitest com 2 workers concorrendo com o Jest e o Maven não iniciou 2 arquivos (`Timeout waiting for worker to respond`) e 1 teste de RF20 passou do tempo de espera; o Jest teve 4 testes acima de 5 s. Isolados, os resultados estão na tabela acima. | Ambiente (CPU). O README já orienta `--maxWorkers=1`; sem mudança. Logs da 1ª rodada preservados. |
| A12 | `npx expo install --check` (passo do README) falha: `expo` 58.0.26 (esperado ~58.1.1), `expo-modules-core`, `expo-router`, `@expo/ui`, `expo-image`, `expo-splash-screen`, `expo-glass-effect` e `jest-expo` abaixo do patch atual do SDK 58. O resultado depende das versões publicadas no dia; a T26.5 tinha registrado "Dependencies are up to date". | **Pendente**: decidir entre `npx expo install --fix` (task mobile, com nova rodada de Jest e Maestro) ou registrar a exceção no README antes da tag. |
| A13 | O worktree, criado sem `-c core.autocrlf=false`, saiu com CRLF e o `format:check` falhou em 212 arquivos (só final de linha). | Resolvido na `development` pelo `.gitattributes` (`* text=auto eol=lf`) da T27.5 (#157). Conferir na instalação limpa. |
| A14 | Na CI do ae61d98, o job de backend falhou antes de compilar: o Maven Wrapper não baixou o Maven (`wget: Failed to fetch`). Falha de rede, não de teste; o bot registrou o commit como "incompleta". | **Pendente**: reexecutar o job (ou aguardar o próximo merge) para ter backend e JaCoCo verdes no commit final. |
| A15 | Lint OpenAPI com o `redocly.yaml` (T27.6): 1 aviso, `operation-2xx-response` em `PUT /api/studies/{studyId}/candidates/{candidateId}/consent` (rota retirada, só com respostas de erro). | Aceitável; registrar na Release 2 ou ajustar o `redocly.yaml`. |
| A16 | `web/src/pages/recrutamento/recrutamento.rf20.test.tsx` depende do tempo padrão de 1 s do `findByRole` para achar **Efetivar retirada**; numa máquina lenta a página leva mais que isso. Falhou na suíte completa e em 1 de 4 execuções isoladas; passa na CI. | **Recomendação**: passar `{ timeout: … }` nessa espera, como em outros testes da web, para a suíte local ficar estável. Não alterado aqui (fora do escopo da regressão). |

Outras desatualizações fora do README principal, para o registro da Release 2 (T35.1) e os diagramas:

- `releases/release2/README.md` ainda marca RF19–RF22 como "Sprint 4" sem implementação, RF21/RF22 como protótipos e a tag para 07/12/2026.
- A tabela da equipe no README principal não tem a coluna da Sprint 4.
- `docs/diagrams/README.md` cita V1–V15 e o diagrama de casos de uso vai até RF18.
- As seções "Retirada de participantes na web (T22.3)" e "Solicitações voluntárias de retirada na web (T29.6 / RF20)" estão depois da seção 7, fora da numeração; RF19 na web (T28.6), o painel (T30.4) e o relatório (T31.2) não têm seção de uso própria no README.

## Pendências de predecessoras e PRs relacionados

| Task / PR | Situação em 09/12/2026 | Impacto na T34.4 |
| --- | --- | --- |
| T34.1 — seeds da Sprint 4 (#159) | **Integrado** | Cinco cargas no README; falta executá-las duas vezes na stack |
| T31.2/T31.3 — relatório web RF22 (#154) | **Integrado** | RF22 na web |
| T32.3 — testes backend de pacientes (#155) | **Integrado** | `patients.*` a 100% das linhas |
| T27.5 — CI e LF (#157) | **Integrado** | Resolve A13 |
| T27.6 — lint OpenAPI (#158) | **Integrado** | Lint com configuração do projeto (A15) |
| T34.2 — E2E web RF19–RF22 (#156) | **Draft**; última CI 33/35, falhas de RF22 em reexecução após o #154 | Playwright completo (A9) |
| T35.3 — evidências da Sprint 4 (#160) | **Draft** | Mesmos números de CI deste relatório (run 48152520384) |
| T34.3, T33.2, T35.1 | Nenhum PR encontrado no GitHub | Verificar no board |
| T32.5 | Integrada no #153 | Atendida |

## Checklist para concluir a T34.4

Numa máquina com Docker, JDK 21, Node 22.22.2+ e Android (emulador ou Expo Go), depois do merge do #156 e sobre o commit final da `development`:

- [ ] Clone novo: `git clone -c core.autocrlf=false https://github.com/livdenner/ClinicalStudyPB-project.git`, `cd ClinicalStudyPB-project`, `git checkout development`.
- [ ] `.env` a partir do modelo (`cp .env.example .env` ou `Copy-Item .env.example .env`), com `DB_PASSWORD` e `JWT_SECRET_BASE64` gerados (`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`); `docker compose config`.
- [ ] `docker compose up -d --build`, `docker compose ps`, `docker compose logs -f backend`: Flyway aplica **V1–V18**; conferir `flyway_schema_history`.
- [ ] Swagger UI e OpenAPI respondem 200: `(Invoke-WebRequest -UseBasicParsing http://localhost:8080/swagger-ui/index.html).StatusCode` e o mesmo para `/v3/api-docs`.
- [ ] Carga fictícia, **duas vezes**, em PowerShell (no Git Bash, prefixe o segundo comando com `MSYS_NO_PATHCONV=1`):
  ```bash
  docker compose cp backend/dev/. db:/tmp/seed
  docker compose exec db psql -U clinicalstudypb -d clinicalstudypb -v ON_ERROR_STOP=1 -f /tmp/seed/seed_demo_users.sql -f /tmp/seed/seed_demo_studies.sql -f /tmp/seed/seed_demo_recruitment.sql -f /tmp/seed/seed_demo_followup.sql -f /tmp/seed/seed_demo_sprint4.sql
  ```
  Contar as linhas das tabelas depois de cada carga; as contagens devem ser idênticas.
- [ ] `docker compose down -v` e `docker compose up -d`: migrações reaplicadas e carga repetida.
- [ ] Backend: `cd backend` e `./mvnw verify` (ou `.\mvnw.cmd verify`): testes, Checkstyle e JaCoCo em `backend/target/site/jacoco/index.html` (**≥ 80% das linhas**).
- [ ] Web: `npm ci`, `npm run format:check`, `npm run lint`, `npm run test:coverage` (se os workers não iniciarem, `-- --maxWorkers=1`), `npm run build`.
- [ ] E2E web: `npx playwright install chromium`, `npm run e2e:stack:up`, `npm run test:e2e` (com os specs da T34.2), `npm run e2e:stack:down`.
- [ ] Mobile: `npm ci`, `npm run test:report -- --runInBand --coverage`, `npx tsc --noEmit`, `npx expo install --check` (resolver A12).
- [ ] Maestro conforme [`mobile/README.md`](../../../../mobile/README.md#testes-e2e-maestro), ou citar a run verde do `mobile-e2e.yml` no commit final.
- [ ] Lint OpenAPI: `npx --yes @redocly/cli@2.88.0 lint backend/openapi.yaml`; aderência: `cd backend && ./mvnw test -Dtest='OpenApi*Test'`.
- [ ] Web em `npm run dev` e app com `npm start`/`npm run android` apontando para a stack: conferir a coluna "Manual pendente" da matriz com as contas `participante@`, `convite@`, `reagendamento@`, `retirada@` e `expirado@`, com capturas em `conferencia/`.
- [ ] CI verde do backend no commit final (A14).
- [ ] Corrigir no README o que falhar ou faltar, atualizar este relatório e retirar o aviso de parcial; acrescentar `t34-4` ao índice `releases/release2/tests/README.md`.

## Evidências

Logs desta execução parcial, sem códigos de cor; caminhos locais trocados por `<worktree>` e `<home>` e o usuário do sistema por `<usuário>`:

| Arquivo | Comando | Commit | Resultado |
| --- | --- | --- | --- |
| [backend-checkstyle.txt](backend-checkstyle.txt) | `./mvnw -B -ntp checkstyle:check` | ae61d98 | 0 violações |
| [backend-unit-tests.txt](backend-unit-tests.txt) | `./mvnw -B -ntp test '-Dtest=!*IntegrationTest*' -Dsurefire.failIfNoSpecifiedTests=false` | ae61d98 | 461 testes, 0 falhas |
| [backend-unit-tests-1-filtro-sem-aninhadas.txt](backend-unit-tests-1-filtro-sem-aninhadas.txt) | Mesmo comando com `-Dtest=!*IntegrationTest` | 1c02f8c | 468 testes, 25 erros só nas classes aninhadas de integração (sem Docker) |
| [backend-coverage-ci.csv](backend-coverage-ci.csv) | Extração do `jacoco.csv` do artefato `jacoco-report` | 0c68d80 (run 48227655592) | 98,59% das linhas |
| [web-npm-ci.txt](web-npm-ci.txt) | `npm ci` | 1c02f8c | 309 pacotes; avisos `EBADENGINE` (A10) |
| [web-format-check.txt](web-format-check.txt), [web-format-check-eol-auto.txt](web-format-check-eol-auto.txt) | `npm run format:check` e `npx prettier --check . --end-of-line auto` | 1c02f8c | Falha só por CRLF; código formatado (A13) |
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

- [ ] Instalação limpa concluída sem passos fora do README — **pendente** (sem Docker).
- [ ] Todas as suítes verdes e cobertura ≥ 80% comprovada — **parcial**: CI completa verde no 0c68d80 (backend 98,59% das linhas); no ae61d98 o backend não rodou por falha de rede (A14); faltam a execução com Docker, os E2E da Sprint 4 (#156) e a resolução do `expo install --check` (A12).
