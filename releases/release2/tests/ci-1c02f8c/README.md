# CI do commit de integração da Sprint 4 (`1c02f8c`)

[Voltar aos testes da Release 2](../README.md) · [Evidências da Sprint 4](../../evidencias/sprint4/README.md)

Evidências exportadas em 08/12/2026 para a T35.3. O commit avaliado é `development` **1c02f8c560c98564980b770ac1b42c164053174a** (merge do PR #153, T32.4 e T32.5), o último da `development` em 08/12/2026. A [execução 48152520384](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48152520384) da CI, disparada pelo push desse commit em 08/12/2026 17:20 (America/Fortaleza), aprovou os quatro jobs e o relatório de execução. Os arquivos desta pasta são cópias dos logs e artefatos dessa execução; os códigos de cor ANSI foram removidos, e os segredos aparecem mascarados (`***`) pelo próprio GitHub Actions.

Ainda **não** é o commit de fechamento da Release 2: os PRs #154 (T31.2/T31.3, relatório web do RF22), #155 (T32.3), #156 (T34.2, E2E web de RF19–RF22, rascunho), #157 e #158 estavam abertos em 08/12/2026. Os números abaixo devem ser refeitos sobre o commit da tag `release2`.

| Job | Resultado | Testes | Cobertura | Evidência |
| --- | --- | --- | --- | --- |
| Backend (Maven, Checkstyle, JUnit, JaCoCo) | Aprovado; "All coverage checks have been met"; `BUILD SUCCESS` | **1099**, 0 falhas, 0 erros, 0 ignorados, em 65 classes | **98,53% das linhas (3208/3256)**; ramos 89,76% (973/1084); instruções 98,03% (14903/15202) | [Log](backend-ci.txt), [suítes](backend-suites.csv), [JaCoCo CSV](backend-coverage.csv) |
| Web (ESLint, Vitest, build) | Aprovado | **621** em 57 arquivos | 90,53% das linhas (2315/2557); statements 87,94%; ramos 83,77%; funções 87,77% | [Log](web-ci.txt) |
| E2E Web (Playwright) | Aprovado | **24** contra backend e PostgreSQL reais (`compose.e2e.yaml`) | Não se aplica | [Log](e2e-ci.txt) |
| Mobile (Jest) | Aprovado | **354** em 26 suítes | 93,77% das linhas; statements 93,78% (1537/1639); ramos 90,32%; funções 97,68% | [Log](mobile-ci.txt) |
| Relatório de execução dos testes (T25.1) | Aprovado | **2098** no total, todos aprovados, nenhum ignorado nem instável | — | [Relatório teste a teste](relatorio-execucao.md) |

## Cobertura do backend (JaCoCo)

A meta da disciplina é de 80% das linhas do backend. O [`pom.xml`](../../../../backend/pom.xml) faz a CI reprovar o build se a cobertura de linhas ficar abaixo de 80% no conjunto (`BUNDLE`), em cada pacote de `participants`, `scheduling`, `me`, `history`, `results` e `monitoring`, e nas classes de serviço listadas no próprio `pom.xml` (participantes, retirada voluntária, agendamento, reagendamento e monitoramento). Ficam fora da medição apenas `ClinicalStudyPBApplication` e as classes `*Configuration` e `*Config`.

| Módulo | Linhas | Ramos | RF |
| --- | --- | --- | --- |
| `auth` | 100,00% (163/163) | 91,07% (51/56) | RF02, RF03 |
| `candidates` | 98,11% (363/370) | 92,86% (117/126) | RF08, RF09 |
| `consent` | 100,00% (158/158) | 92,86% (26/28) | RF10 |
| `criteria` | 100,00% (46/46) | 100,00% (6/6) | RF05 |
| `history` | 100,00% (44/44) | Sem ramos | RF15 |
| `me` | 100,00% (174/174) | 93,33% (28/30) | RF17–RF20 |
| `monitoring` | 100,00% (411/411) | 92,19% (118/128) | RF21, RF22 |
| `participants` | 100,00% (282/282) | 97,87% (92/94) | RF11, RF16, RF20 |
| `patients` | 98,94% (187/189) | 91,38% (53/58) | Gestão de pacientes (2.2–2.4) |
| `results` | 100,00% (94/94) | 100,00% (20/20) | RF14 |
| `scheduling` | 99,06% (631/637) | 95,45% (231/242) | RF12, RF13, RF19 |
| `shared` | 96,77% (60/62) | 80,00% (16/20) | — |
| `studies` | 97,20% (243/250) | 86,96% (120/138) | RF04, RF07 |
| `users` | 95,58% (173/181) | 77,08% (37/48) | RF01 |
| `visits` | 91,79% (179/195) | 64,44% (58/90) | RF06 |
| **Total** | **98,53% (3208/3256)** | **89,76% (973/1084)** | |

Os módulos somam os subpacotes `api`, `application`, `domain` e `infrastructure` do [CSV do JaCoCo](backend-coverage.csv), que traz os contadores por classe. Três classes ficam abaixo de 80% das linhas, todas fora das regras por classe do `pom.xml`: `users.infrastructure.Utf8SafePasswordEncoder` (15/21) e os registros internos `CandidateInvitationService.IssuedCode` e `CandidateService.Registration` (1/2 cada). Os ramos de `visits` (64,44%) e `users` (77,08%) são os pontos mais fracos e não fazem parte da meta, que é de linhas.

O relatório HTML completo está no artefato `jacoco-report` da [execução da CI](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48152520384), disponível por 90 dias. Os artefatos `web-coverage`, `mobile-coverage`, `junit-report`, `playwright-report`, `resultados-*` e `relatorio-execucao-testes` estão na mesma execução.

## E2E mobile no emulador Android

O workflow [E2E Mobile](../../../../.github/workflows/mobile-e2e.yml) só roda quando `mobile/`, `backend/`, `compose.e2e.yaml` ou o próprio workflow mudam. A última execução na `development` é a [48099987593](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48099987593), de 08/12/2026 12:57 (America/Fortaleza), no commit `77f71e9` (merge do PR #148): o fluxo "Login do participante e próximas visitas" ([`login-proximas-visitas.yaml`](../../../../mobile/e2e/maestro/login-proximas-visitas.yaml)) passou em 48 s no emulador Android, contra a stack de `compose.e2e.yaml` com a carga padrão. Entre `77f71e9` e `1c02f8c` não houve alteração nesses caminhos (`git diff --name-only 77f71e9 1c02f8c -- mobile backend compose.e2e.yaml .github/workflows/mobile-e2e.yml` vazio), então o resultado vale para o commit avaliado. Evidências: [log do job](mobile-e2e-ci.txt) e [JUnit do Maestro](mobile-e2e-maestro.xml). As duas capturas do emulador estão na [galeria](../../images/README.md#sprint-4) como RF18 da Sprint 4.

O fluxo Maestro ainda cobre só RF02 e RF18. RF19 e RF20 no aplicativo têm testes Jest (`visitPresenceReschedule.test.tsx`, 38 testes; `studyWithdrawal.test.tsx`, 18 testes), sem fluxo E2E no emulador.

## Ambiente da CI

GitHub Actions com Ubuntu, Java 21 (Temurin), Node.js 22 e Docker. O E2E web usa a web compilada (`vite preview`) e a stack de `compose.e2e.yaml`, com banco PostgreSQL descartável e credenciais fictícias que só existem nessa stack.
