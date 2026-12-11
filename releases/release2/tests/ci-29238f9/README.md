# CI do commit de fechamento da Sprint 4 (`29238f9`)

[Voltar aos testes da Release 2](../README.md) · [Evidências da Sprint 4](../../evidencias/sprint4/README.md) · [Galeria](../../images/README.md#sprint-4)

Evidências exportadas em 10/12/2026 para a T35.3. O commit avaliado é `development` **29238f9b13bfe6cebb20dc9f26607cc04b0c2893** (merge do PR #167, T35.1). É o último da `development` em 10/12/2026 e já contém todas as entregas da Sprint 4: RF19–RF22, gestão de pacientes, telas simplificadas (T33), E2E web (T34.2), E2E mobile (T34.3), seeds (T34.1) e regressão (T34.4).

A [execução 48624557248](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48624557248) da CI foi disparada pelo push desse commit em 10/12/2026 16:08 (America/Fortaleza) e aprovou os quatro jobs e o relatório de execução. Os arquivos desta pasta são cópias dos logs e artefatos dessa execução. Os códigos de cor ANSI foram removidos, e os segredos aparecem mascarados (`***`) pelo próprio GitHub Actions.

| Job | Resultado | Testes | Cobertura | Evidência |
| --- | --- | --- | --- | --- |
| Backend (Maven, Checkstyle, JUnit, JaCoCo) | Aprovado; "All coverage checks have been met"; `BUILD SUCCESS` | **1137**, 0 falhas, 0 erros, 0 ignorados, em 70 classes | **98,59% das linhas (3210/3256)**; ramos 90,22% (978/1084); instruções 98,07% (14908/15202) | [Log](backend-ci.txt), [suítes](backend-suites.csv), [JaCoCo CSV](backend-coverage.csv) |
| Web (ESLint, Vitest, build) | Aprovado | **631** em 59 arquivos | 91,72% das linhas (2372/2586); statements 89,10%; ramos 84,19%; funções 90,31% | [Log](web-ci.txt) |
| E2E Web (Playwright) | Aprovado | **35** contra backend e PostgreSQL reais (`compose.e2e.yaml`), incluindo os 11 de RF19–RF22 (T34.2) | Não se aplica | [Log](e2e-ci.txt) |
| Mobile (Jest) | Aprovado | **354** em 26 suítes | 93,77% das linhas; statements 93,78%; ramos 90,32%; funções 97,68% | [Log](mobile-ci.txt) |
| Relatório de execução dos testes (T25.1) | Aprovado | **2157** no total, todos aprovados, nenhum ignorado nem instável | — | [Relatório teste a teste](relatorio-execucao.md) |

## Cobertura do backend (JaCoCo)

A meta da disciplina é de 80% das linhas do backend. O [`pom.xml`](../../../../backend/pom.xml) faz a CI reprovar o build se a cobertura de linhas ficar abaixo de 80%:
- no conjunto (`BUNDLE`);
- em cada pacote de `participants`, `scheduling`, `me`, `history`, `results`, `monitoring` e `patients`;
- nas classes de serviço listadas no próprio `pom.xml`.

Ficam fora da medição apenas `ClinicalStudyPBApplication` e as classes `*Configuration` e `*Config`.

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
| `patients` | 100,00% (189/189) | 100,00% (58/58) | Gestão de pacientes (2.2–2.4) |
| `results` | 100,00% (94/94) | 100,00% (20/20) | RF14 |
| `scheduling` | 99,06% (631/637) | 95,45% (231/242) | RF12, RF13, RF19 |
| `shared` | 96,77% (60/62) | 80,00% (16/20) | — |
| `studies` | 97,20% (243/250) | 86,96% (120/138) | RF04, RF07 |
| `users` | 95,58% (173/181) | 77,08% (37/48) | RF01 |
| `visits` | 91,79% (179/195) | 64,44% (58/90) | RF06 |
| **Total** | **98,59% (3210/3256)** | **90,22% (978/1084)** | |

Os módulos somam os subpacotes `api`, `application`, `domain` e `infrastructure` do [CSV do JaCoCo](backend-coverage.csv), que traz os contadores por classe. Com a T32.3 (#155), `patients` passou de 98,94% para 100% das linhas e entrou nas regras por pacote. Os ramos de `visits` (64,44%) e `users` (77,08%) continuam os pontos mais fracos; a meta é de linhas.

O relatório HTML completo está no artefato `jacoco-report` da [execução da CI](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48624557248), disponível por 90 dias. Os artefatos `web-coverage`, `mobile-coverage`, `junit-report`, `playwright-report`, `resultados-*` e `relatorio-execucao-testes` estão na mesma execução.

## E2E mobile no emulador Android

O workflow [E2E Mobile](../../../../.github/workflows/mobile-e2e.yml) só roda quando `mobile/`, `backend/`, `compose.e2e.yaml` ou o próprio workflow mudam. A última execução na `development` é a [48566533079](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48566533079), de 10/12/2026 11:20 (America/Fortaleza), no commit `2ec5a09` (merge do PR #163, T34.3). Entre `2ec5a09` e `29238f9` não houve alteração nesses caminhos (`git diff --name-only 2ec5a09 29238f9 -- mobile backend compose.e2e.yaml .github/workflows/mobile-e2e.yml` vazio), então o resultado vale para o commit avaliado.

Os **5 fluxos** passaram no emulador Android (API 34), contra a stack de `compose.e2e.yaml` com as cinco cargas:

| Fluxo | RF | Duração |
| --- | --- | --- |
| [`login-proximas-visitas.yaml`](../../../../mobile/e2e/maestro/login-proximas-visitas.yaml) — Login do participante e próximas visitas | RF02, RF18 | 1 min 6 s |
| [`rf19-confirmar-presenca-reagendar.yaml`](../../../../mobile/e2e/maestro/rf19-confirmar-presenca-reagendar.yaml) — Confirmação de presença e pedido de reagendamento | RF02, RF18, RF19 | 59 s |
| [`rf19-reagendamento-pendente.yaml`](../../../../mobile/e2e/maestro/rf19-reagendamento-pendente.yaml) — Pedido de reagendamento pendente | RF19 | 41 s |
| [`rf20-solicitar-retirada.yaml`](../../../../mobile/e2e/maestro/rf20-solicitar-retirada.yaml) — Solicitação de retirada voluntária | RF17, RF20 | 1 min 30 s |
| [`rf20-retirada-pendente.yaml`](../../../../mobile/e2e/maestro/rf20-retirada-pendente.yaml) — Solicitação de retirada pendente | RF17, RF20 | 51 s |

Evidências: [log do job](mobile-e2e-ci.txt) e [JUnit do Maestro](mobile-e2e-maestro.xml). As capturas do emulador (`takeScreenshot`) estão na [galeria](../../images/README.md#aplicativo-no-emulador-android-maestro-na-ci).

## Ambiente da CI

GitHub Actions com Ubuntu, Java 21 (Temurin), Node.js 22 e Docker. O E2E web usa a web compilada (`vite preview`) e a stack de `compose.e2e.yaml`, com banco PostgreSQL descartável e credenciais fictícias que só existem nessa stack.
