# Evidências da Sprint 4 — testes, cobertura, capturas e rastreabilidade (T35.3)

[Voltar à Release 2](../../README.md) · [Testes da Release 2](../../tests/README.md) · [CI de `29238f9`](../../tests/ci-29238f9/README.md) · [Galeria](../../images/README.md#sprint-4) · [Regressão T34.4](../../tests/t34-4/README.md) · [Histórico automático da CI](../../../../docs/test-ci/development/README.md)

Registro final da Sprint 4, de 10/12/2026, sobre o commit `development` **29238f9** (merge do PR #167). Esse commit já contém todas as entregas da sprint:
- RF19–RF22 no aplicativo e na web;
- a gestão de pacientes (T32);
- as telas simplificadas (T33);
- as seeds da Sprint 4 (T34.1);
- os E2E web (T34.2) e mobile (T34.3);
- a regressão com instalação limpa (T34.4).

**Regra das capturas.** Toda captura desta release foi feita contra backend e PostgreSQL reais com dados fictícios. Nenhuma foi gerada contra mocks ou com respostas HTTP interceptadas. Por isso, as capturas do artefato `playwright-report` do teste de layout da T24.3 (`web/e2e/layout/cards-layout.spec.ts`, que responde a API com `page.route`) **não** foram usadas.

## 1. Resumo de testes e cobertura

Fonte: [CI 48624557248](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48624557248) (10/12/2026 16:08, America/Fortaleza), sobre `29238f9`, e [E2E Mobile 48566533079](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48566533079) (10/12/2026 11:20), sobre `2ec5a09`. Entre os dois não há diferença em `mobile/`, `backend/` nem `compose.e2e.yaml`. Logs, CSV do JaCoCo, suítes JUnit e relatório teste a teste estão em [tests/ci-29238f9](../../tests/ci-29238f9/README.md).

| Camada | Testes | Cobertura | Situação |
| --- | --- | --- | --- |
| Backend: Checkstyle, JUnit, integração PostgreSQL e JaCoCo | **1137 aprovados** em 70 classes | **98,59% das linhas (3210/3256)**; ramos 90,22%; meta de 80% atendida ("All coverage checks have been met") | Aprovado |
| Web: Vitest | **631 aprovados** em 59 arquivos | 91,72% das linhas; ramos 84,19% | Aprovado |
| E2E web: Playwright com backend e PostgreSQL reais | **35 aprovados**, 11 deles de RF19–RF22 | Não se aplica | Aprovado |
| Mobile: Jest | **354 aprovados** em 26 suítes | 93,77% das linhas; ramos 90,32% | Aprovado |
| E2E mobile: Maestro no emulador Android | **5 fluxos aprovados** (RF02, RF17–RF20) | Não se aplica | Aprovado |
| **Relatório de execução (T25.1)** | **2157 testes**, 0 falhas, 0 ignorados, 0 instáveis | — | [Relatório teste a teste](../../tests/ci-29238f9/relatorio-execucao.md) |

Comparação com o fim da Sprint 3 (`e975d92`, CI 45287852924):
- backend: de 940 para 1137 testes, e de 97,96% para 98,59% das linhas;
- web: de 513 para 631 testes;
- mobile: de 260 para 354 testes;
- E2E web: de 24 para 35 testes;
- Maestro: de 1 para 5 fluxos.

A cobertura por módulo do backend está em [tests/ci-29238f9](../../tests/ci-29238f9/README.md#cobertura-do-backend-jacoco). A [regressão da T34.4](../../tests/t34-4/README.md) repetiu as suítes numa instalação limpa com Docker, sobre `ae61d98`, com os mesmos 1137 testes e 98,59% de linhas.

### Suítes dedicadas da Sprint 4 (contagens da CI 48624557248)

| Frente | Backend (JUnit) | Web (Vitest) | Mobile (Jest) | E2E |
| --- | --- | --- | --- | --- |
| RF19 presença e reagendamento | `VisitRescheduleIntegrationTest` (13), `VisitRescheduleServiceTest` (21), `VisitRescheduleControllerTest` (9), `VisitRescheduleRequestTest` (7) | `visitas.rf19.test.tsx` (5), `SolicitacoesReagendamento.test.tsx` (13), `ModalDecisaoReagendamento.test.tsx` (16), `PresencaConfirmada.test.tsx` (3) | `visitPresenceReschedule.test.tsx` (38), `visitPresentation.test.ts` (13) | Playwright `rf19-reschedule-request.spec.ts` (3); Maestro `rf19-confirmar-presenca-reagendar.yaml`, `rf19-reagendamento-pendente.yaml` |
| RF20 solicitação de retirada | `WithdrawalRequestIntegrationTest` (14), `WithdrawalRequestServiceTest` (24), `WithdrawalRequestControllerTest` (4) | `ParticipantesEstudo.rf20.test.tsx` (14), `recrutamento.rf20.test.tsx` (1), `useSolicitacoesRetirada.test.tsx` (5), `solicitacoes-retirada.test.ts` (2) | `studyWithdrawal.test.tsx` (18), `studyPresentation.test.ts` (10) | Playwright `rf20-withdrawal-request.spec.ts` (1); Maestro `rf20-solicitar-retirada.yaml`, `rf20-retirada-pendente.yaml` |
| RF21 painel | `MonitoringDashboardIntegrationTest` (7), `MonitoringServiceTest` (10), `MonitoringControllerTest` (4) | `visao-geral.test.tsx` (8) | — | Playwright `rf21-dashboard.spec.ts` (4) |
| RF22 relatório e CSV | `StudyReportIntegrationTest` (4), `StudyReportCsvExporterTest` (9) | `relatorios.test.tsx` (7) | — | Playwright `rf22-report.spec.ts` (3) |
| Gestão de pacientes (2.2–2.4) | `PatientManagementIntegrationTest` (14), `PatientServiceTest` (10), `PatientControllerTest` (6), `PatientQueryRepositoryTest` (2) | `pacientes/listagem.test.tsx` (34) | — | — |
| Telas simplificadas e navegação (T33) | — | `config/navigation.test.ts` (8), `NavegacaoFluxoEstudo.test.tsx` (2), `ProtectedRoute.test.tsx` (13) | — | — |
| Seeds e contrato | `DemoSeedIntegrationTest` (22), `DemoSeedSprint4IntegrationTest` (7), `OpenApiContractIntegrationTest` (3), `OpenApiOperationsTest` (4) | — | — | A stack E2E carrega as cinco seeds |

## 2. Capturas reais

A [galeria da Sprint 4](../../images/README.md#sprint-4) reúne **59 capturas** feitas em 10/12/2026, com ambiente, passos e resultado de cada uma:
- **46 capturas da web e do aplicativo pelo Expo para web**, sobre `29238f9`, na stack de `compose.e2e.yaml` com as cinco cargas;
- **13 capturas do emulador Android**, geradas pelos fluxos Maestro da CI 48566533079.

Cada frente tem pelo menos um caso de sucesso e um de erro ou validação:

| Frente | Sucesso | Erro ou validação |
| --- | --- | --- |
| RF19 no app | [Presença confirmada](../../images/rf19-app-sucesso-presenca-confirmada.png), [pedido em análise](../../images/rf19-app-sucesso-pedido-em-analise.png) | [Motivo obrigatório](../../images/rf19-app-erro-motivo-obrigatorio.png) |
| RF19 na web | [Reagendamento aceito](../../images/rf19-sucesso-reagendamento-aceito.png), [recusado](../../images/rf19-sucesso-reagendamento-recusado.png) | [Recusa sem justificativa](../../images/rf19-erro-recusa-sem-justificativa.png) |
| RF20 no app | [Retirada solicitada](../../images/rf20-app-sucesso-retirada-solicitada.png) | [Solicitação duplicada (409)](../../images/rf20-app-erro-retirada-ja-solicitada.png) |
| RF20 na web | [Retirada efetivada](../../images/rf20-sucesso-retirada-efetivada.png) | [Motivo obrigatório na efetivação](../../images/rf20-erro-motivo-obrigatorio-efetivacao.png) |
| RF21 | [Painel de todos os estudos](../../images/rf21-consulta-painel-todos-estudos.png), [painel do estudo](../../images/rf21-consulta-painel-estudo-diabetes.png) | [Painel indisponível (backend parado)](../../images/rf21-erro-painel-indisponivel.png), [Administrador sem acesso](../../images/rf21-erro-administrador-sem-acesso.png) |
| RF22 | [Relatório do estudo](../../images/rf22-consulta-relatorio-estudo.png), [CSV exportado](../../images/rf22-sucesso-csv-exportado.png) ([arquivo](rf22-relatorio-estudo-3.csv)) | [Período inválido](../../images/rf22-erro-periodo-invalido.png), [Administrador sem acesso](../../images/rf22-erro-administrador-sem-acesso.png) |
| Gestão de pacientes | [Conta arquivada](../../images/pacientes-sucesso-conta-arquivada.png), [conta desativada](../../images/pacientes-sucesso-conta-desativada.png) | [Participação ativa impede a desativação](../../images/pacientes-erro-desativar-participacao-ativa.png), [conta desativada não entra no app](../../images/pacientes-app-erro-conta-desativada.png) |
| Telas simplificadas (T33) | [Coordenador](../../images/navegacao-coordenador-inicio.png), [pesquisador](../../images/navegacao-pesquisador-inicio.png), [administrador](../../images/navegacao-administrador-inicio.png) | [Pesquisador sem acesso a pacientes](../../images/navegacao-erro-pesquisador-sem-pacientes.png) |

## 3. Matriz de rastreabilidade RF01–RF22

Situação em `29238f9`. Os caminhos de teste existem nesta branch, e as contagens são da CI 48624557248.

| RF | Requisito | Testes automatizados (CI verde em `29238f9`) | Captura real | Situação do lastro |
| --- | --- | --- | --- | --- |
| RF01 | Usuários | [`UserIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/users/UserIntegrationTest.java), [`usuarios/listagem.test.tsx`](../../../../web/src/pages/usuarios/listagem.test.tsx) | [Validação](../../tests/t26-5/conferencia/rf01-a-usuario-validacao.png), [cadastrado](../../tests/t26-5/conferencia/rf01-b-usuario-cadastrado.png) (T26.5) | Lastreado |
| RF02 | Login, logout e primeiro acesso | [`AuthIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/auth/AuthIntegrationTest.java), [`ActivationIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/auth/ActivationIntegrationTest.java), [`login.spec.ts`](../../../../web/e2e/auth/login.spec.ts), [`authScreens.test.tsx`](../../../../mobile/src/__tests__/authScreens.test.tsx), [Maestro](../../../../mobile/e2e/maestro/login-proximas-visitas.yaml) | [Credenciais inválidas no app](../../images/rf02-app-erro-credenciais.png), [senha definida](../../images/rf02-app-sucesso-senha-definida.png), [login e logout na web](../../tests/t26-5/conferencia/rf02-b-login-logout.png) | Lastreado |
| RF03 | Autorização por perfil | [`AuthorizationIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/auth/AuthorizationIntegrationTest.java), [`ProtectedRoute.test.tsx`](../../../../web/src/components/auth/ProtectedRoute.test.tsx) | [Coordenador em /usuarios](../../tests/t26-5/conferencia/rf03-coordenador-usuarios-403.png), [perfil sem acesso ao app](../../images/rf03-app-erro-perfil-sem-acesso.png) | Lastreado |
| RF04 | Estudos | [`StudyIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/studies/StudyIntegrationTest.java), [`create-study.spec.ts`](../../../../web/e2e/studies/create-study.spec.ts) | [Estudo cadastrado](../../tests/t26-5/conferencia/rf04-a-estudo-cadastrado.png), [listagem](../../tests/t26-5/conferencia/rf04-b-listagem-estudos.png) | Lastreado |
| RF05 | Critérios | [`StudyCriterionIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/criteria/StudyCriterionIntegrationTest.java), [`criterios.test.tsx`](../../../../web/src/pages/estudos/criterios.test.tsx) | [Validação](../../tests/t26-5/conferencia/rf05-a-criterio-validacao.png), [cadastrados](../../tests/t26-5/conferencia/rf05-b-criterios-cadastrados.png) | Lastreado |
| RF06 | Visitas previstas | [`PlannedVisitIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/visits/PlannedVisitIntegrationTest.java), [`visitas-previstas.test.tsx`](../../../../web/src/pages/estudos/visitas-previstas.test.tsx) | [Visita cadastrada](../../tests/t26-5/conferencia/rf06-visita-cadastrada.png) | Lastreado |
| RF07 | Estados do estudo | [`StudyStatusIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/studies/StudyStatusIntegrationTest.java), [`visualizar.test.tsx`](../../../../web/src/pages/estudos/visualizar.test.tsx) | [Bloqueado](../../tests/t26-5/conferencia/rf07-a-recrutamento-bloqueado.png), [aberto](../../tests/t26-5/conferencia/rf07-b-recrutamento-aberto.png) | Lastreado |
| RF08 | Candidatos com conta e convite | [`CandidateIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/candidates/CandidateIntegrationTest.java), [`full-recruitment.spec.ts`](../../../../web/e2e/flows/full-recruitment.spec.ts) | [Campos obrigatórios](../../images/rf08-erro-campos-obrigatorios.png), [convite emitido](../../images/rf08-sucesso-candidato-com-convite.png) | Lastreado |
| RF09 | Elegibilidade | [`EligibilityEvaluationIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/candidates/EligibilityEvaluationIntegrationTest.java), [`AvaliacaoElegibilidade.test.tsx`](../../../../web/src/components/candidatos/AvaliacaoElegibilidade.test.tsx) | [Elegibilidade (Release 1)](../../../release1/images/08-elegibilidade-sucesso.jpg) | Lastreado; captura da Release 1, regressão aprovada pela T26.5 |
| RF10 | Consentimento simulado no app | [`SimulatedConsentIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/consent/SimulatedConsentIntegrationTest.java), [`invitations.test.tsx`](../../../../mobile/src/__tests__/invitations.test.tsx) | [Aceito](../../images/rf10-app-sucesso-convite-aceito.png), [recusado](../../images/rf10-app-sucesso-convite-recusado.png) | Lastreado |
| RF11 | Inclusão | [`ParticipantIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/participants/ParticipantIntegrationTest.java), [`reference-flow.spec.ts`](../../../../web/e2e/flows/reference-flow.spec.ts) | [Limite de vagas](../../images/rf11-erro-limite-de-vagas.png), [participante incluído](../t19-5-fluxo-referencia/02-participante-incluido.png) | Lastreado |
| RF12 | Agendamento | [`ScheduledVisitIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/scheduling/ScheduledVisitIntegrationTest.java), [`ModalAgendarVisita.test.tsx`](../../../../web/src/components/visitas/ModalAgendarVisita.test.tsx) | [Agendada](../../images/rf12-sucesso-visita-agendada.png), [duplicado](../../images/rf12-erro-agendamento-duplicado.png) | Lastreado |
| RF13 | Desfecho de visitas | [`ScheduledVisitServiceTest`](../../../../backend/src/test/java/clinicalstudypb/scheduling/ScheduledVisitServiceTest.java), [`ModalDesfechoVisita.test.tsx`](../../../../web/src/components/visitas/ModalDesfechoVisita.test.tsx) | [Realizada](../../images/rf13-sucesso-visita-realizada.png), [sem justificativa](../../images/rf13-erro-cancelamento-sem-justificativa.png) | Lastreado |
| RF14 | Resultados | [`ActivityResultIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/results/ActivityResultIntegrationTest.java), [`ModalResultadosVisita.test.tsx`](../../../../web/src/components/visitas/ModalResultadosVisita.test.tsx) | [Salvo](../../images/rf14-sucesso-resultado-registrado.png), [obrigatório](../../images/rf14-erro-resultado-obrigatorio.png) | Lastreado |
| RF15 | Histórico do participante | [`ParticipantHistoryIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/history/ParticipantHistoryIntegrationTest.java), [`HistoricoParticipante.test.tsx`](../../../../web/src/components/estudos/HistoricoParticipante.test.tsx) | [Histórico com o nome da atividade (Sprint 4)](../../images/rf15-consulta-historico-participante-sprint4.png); [Sprint 3](../../images/rf15-historico-participante.png) | Lastreado; a nova captura confirma a T27.3 |
| RF16 | Retirada registrada | [`ParticipantWithdrawalIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/participants/ParticipantWithdrawalIntegrationTest.java), [`withdrawal.spec.ts`](../../../../web/e2e/participants/withdrawal.spec.ts) | [Registrada](../../images/rf16-sucesso-retirada-registrada.png), [motivo obrigatório](../../images/rf16-erro-motivo-obrigatorio.png) | Lastreado |
| RF17 | Estudos no app | [`ParticipantSelfIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/me/ParticipantSelfIntegrationTest.java), [`studies.test.tsx`](../../../../mobile/src/__tests__/studies.test.tsx) | [Meus estudos](../../images/rf17-app-meus-estudos.png), [protocolo](../../images/rf17-app-protocolo-do-estudo.png) | Lastreado |
| RF18 | Visitas no app | [`ParticipantSelfIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/me/ParticipantSelfIntegrationTest.java), [`visits.test.tsx`](../../../../mobile/src/__tests__/visits.test.tsx), [Maestro](../../../../mobile/e2e/maestro/login-proximas-visitas.yaml) | [Próximas](../../images/rf18-app-emulador-proximas-visitas-sprint4.png) e [histórico](../../images/rf18-app-emulador-historico-visitas-sprint4.png) no emulador (Maestro 48566533079) | Lastreado |
| RF19 | Confirmar presença e pedir reagendamento (app); decisão na web | [`VisitRescheduleIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/scheduling/VisitRescheduleIntegrationTest.java), [`VisitRescheduleServiceTest`](../../../../backend/src/test/java/clinicalstudypb/scheduling/VisitRescheduleServiceTest.java), [`visitPresenceReschedule.test.tsx`](../../../../mobile/src/__tests__/visitPresenceReschedule.test.tsx), [`visitas.rf19.test.tsx`](../../../../web/src/pages/visitas/visitas.rf19.test.tsx), [`ModalDecisaoReagendamento.test.tsx`](../../../../web/src/components/visitas/ModalDecisaoReagendamento.test.tsx), [`rf19-reschedule-request.spec.ts`](../../../../web/e2e/sprint4/rf19-reschedule-request.spec.ts), [Maestro](../../../../mobile/e2e/maestro/rf19-confirmar-presenca-reagendar.yaml) | App: [presença confirmada](../../images/rf19-app-sucesso-presenca-confirmada.png), [motivo obrigatório](../../images/rf19-app-erro-motivo-obrigatorio.png), [emulador](../../images/rf19-app-emulador-pedido-pendente.png). Web: [aceito](../../images/rf19-sucesso-reagendamento-aceito.png), [recusa sem justificativa](../../images/rf19-erro-recusa-sem-justificativa.png) | Lastreado |
| RF20 | Solicitar retirada (app); atendimento na web | [`WithdrawalRequestIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/participants/WithdrawalRequestIntegrationTest.java), [`WithdrawalRequestServiceTest`](../../../../backend/src/test/java/clinicalstudypb/participants/WithdrawalRequestServiceTest.java), [`studyWithdrawal.test.tsx`](../../../../mobile/src/__tests__/studyWithdrawal.test.tsx), [`ParticipantesEstudo.rf20.test.tsx`](../../../../web/src/components/estudos/ParticipantesEstudo.rf20.test.tsx), [`rf20-withdrawal-request.spec.ts`](../../../../web/e2e/sprint4/rf20-withdrawal-request.spec.ts), [Maestro](../../../../mobile/e2e/maestro/rf20-solicitar-retirada.yaml) | App: [retirada solicitada](../../images/rf20-app-sucesso-retirada-solicitada.png), [duplicada](../../images/rf20-app-erro-retirada-ja-solicitada.png), [emulador](../../images/rf20-app-emulador-retirada-pendente.png). Web: [efetivada](../../images/rf20-sucesso-retirada-efetivada.png), [motivo obrigatório](../../images/rf20-erro-motivo-obrigatorio-efetivacao.png) | Lastreado |
| RF21 | Painel de acompanhamento (web) | [`MonitoringDashboardIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/monitoring/MonitoringDashboardIntegrationTest.java), [`MonitoringServiceTest`](../../../../backend/src/test/java/clinicalstudypb/monitoring/MonitoringServiceTest.java), [`visao-geral.test.tsx`](../../../../web/src/pages/dashboard/visao-geral.test.tsx), [`rf21-dashboard.spec.ts`](../../../../web/e2e/sprint4/rf21-dashboard.spec.ts) | [Todos os estudos](../../images/rf21-consulta-painel-todos-estudos.png), [estudo](../../images/rf21-consulta-painel-estudo-diabetes.png), [indisponível](../../images/rf21-erro-painel-indisponivel.png), [administrador](../../images/rf21-erro-administrador-sem-acesso.png) | Lastreado |
| RF22 | Relatório por estudo e CSV (web) | [`StudyReportIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/monitoring/StudyReportIntegrationTest.java), [`StudyReportCsvExporterTest`](../../../../backend/src/test/java/clinicalstudypb/monitoring/StudyReportCsvExporterTest.java), [`relatorios.test.tsx`](../../../../web/src/pages/relatorios/relatorios.test.tsx), [`rf22-report.spec.ts`](../../../../web/e2e/sprint4/rf22-report.spec.ts) | [Relatório](../../images/rf22-consulta-relatorio-estudo.png), [CSV](../../images/rf22-sucesso-csv-exportado.png) ([arquivo](rf22-relatorio-estudo-3.csv)), [período inválido](../../images/rf22-erro-periodo-invalido.png), [administrador](../../images/rf22-erro-administrador-sem-acesso.png) | Lastreado |
| 2.2–2.4 | Gestão de pacientes (web, coordenador) | [`PatientManagementIntegrationTest`](../../../../backend/src/test/java/clinicalstudypb/patients/PatientManagementIntegrationTest.java), [`PatientServiceTest`](../../../../backend/src/test/java/clinicalstudypb/patients/PatientServiceTest.java), [`pacientes/listagem.test.tsx`](../../../../web/src/pages/pacientes/listagem.test.tsx), [rastreabilidade](../../../../docs/tests/rastreabilidade-gestao-pacientes-web.md) | [Lista](../../images/pacientes-consulta-lista.png), [arquivada](../../images/pacientes-sucesso-conta-arquivada.png), [desativada](../../images/pacientes-sucesso-conta-desativada.png), [participação ativa](../../images/pacientes-erro-desativar-participacao-ativa.png) | Lastreado (sem E2E dedicado; ver a seção 5) |
| — | Telas simplificadas e navegação por perfil (T33) | [`navigation.test.ts`](../../../../web/src/config/navigation.test.ts), [`NavegacaoFluxoEstudo.test.tsx`](../../../../web/src/components/estudos/NavegacaoFluxoEstudo.test.tsx), [`ProtectedRoute.test.tsx`](../../../../web/src/components/auth/ProtectedRoute.test.tsx) | [Coordenador](../../images/navegacao-coordenador-inicio.png), [pesquisador](../../images/navegacao-pesquisador-inicio.png), [administrador](../../images/navegacao-administrador-inicio.png), [acesso negado](../../images/navegacao-erro-pesquisador-sem-pacientes.png) | Lastreado |

**Resultado em `29238f9`:** RF01–RF22, a gestão de pacientes e as telas simplificadas estão **100% lastreados** por testes verdes da CI e por capturas reais. RF09 usa a captura da Release 1, com a regressão aprovada pela T26.5 e pela T34.4.

## 4. Como as capturas foram feitas

1. Clone limpo da `development` em `29238f9`, com `npm ci` na web e no mobile.
2. Stack de [`compose.e2e.yaml`](../../../../compose.e2e.yaml) com as cinco cargas de `backend/dev/` (serviço `seed`).
3. Web: `npm run build` e `vite preview` na porta 4173, com `API_PROXY_TARGET=http://localhost:18080`.
4. Aplicativo: `expo start --web --no-dev --minify`, com `EXPO_PUBLIC_API_BASE_URL` apontando para um proxy local de mesma origem (`/api` para o backend da stack e o resto para o Expo), porque o backend não libera CORS para outra origem.
5. Navegador Chromium do Playwright, automatizando só os cliques e a digitação: 1366 × 900 px na web e 412 × 915 px (escala 2) no aplicativo, fuso America/Fortaleza. Nenhuma rota foi interceptada.
6. Ordem: primeiro as consultas, depois as ações do aplicativo, as decisões da coordenação e as consultas posteriores. Por último, o painel com o contêiner do backend parado, para registrar a falha real de rede; o backend foi religado em seguida.

## 5. Observações das capturas

- **Período inválido no relatório (RF22).** Com a data inicial depois da final, a tela mostra o erro e destaca o campo, mas os indicadores da consulta anterior continuam visíveis abaixo, sem dizer a qual período se referem. É o ponto que a revisão de QA do PR #154 apontou como bloqueante. O PR foi integrado sem essa mudança. Sugestão: esconder o relatório enquanto o período for inválido (card de ajuste na web).
- **Data sugerida no aplicativo (RF19).** O seletor de data e hora é nativo (Android e iOS) e não abre no Expo para web. Por isso não há captura do erro "data passada". A validação está coberta por `visitPresenceReschedule.test.tsx`, e o envio sem data, pelo fluxo Maestro.
- **Solicitação duplicada (RF20).** O erro foi provocado de verdade: duas sessões da mesma conta, uma aberta antes da solicitação. O app só mostra o botão quando não há pedido, então numa única sessão o caso não aparece.
- **Conta desativada no app.** A mensagem é a genérica de credenciais inválidas, de propósito, para não revelar que a conta existe.
- **Gestão de pacientes sem E2E.** As ações de pacientes têm testes de integração (backend) e Vitest (web), e agora capturas reais, mas não têm spec Playwright.
- **Datas fixas na carga.** As visitas usadas em RF19 e RF20 são de 05/01/2027. Depois dessa data, deixam de ser futuras e as capturas não se reproduzem com a carga atual (T34.4, achado A18).
- **Registro da Release 2.** O [`releases/release2/README.md`](../../README.md) ainda descreve RF19–RF22 como previstos e RF21/RF22 como protótipos. A atualização desse registro é da T35.1.

## 6. Artefatos

Os artefatos da CI expiram em 90 dias. Os arquivos essenciais foram copiados para este repositório:
- os logs dos jobs, o CSV do JaCoCo, as suítes JUnit e o relatório teste a teste estão em [tests/ci-29238f9](../../tests/ci-29238f9/README.md);
- o JUnit do Maestro e as capturas do emulador estão na galeria;
- o CSV exportado pelo RF22 é o [`rf22-relatorio-estudo-3.csv`](rf22-relatorio-estudo-3.csv).
