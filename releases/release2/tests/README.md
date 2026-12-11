# Testes da Release 2

[Voltar à Release 2](../README.md) · [Capturas](../images/README.md)

As evidências ficam separadas por execução, como na [Release 1](../../release1/tests/README.md), para não misturar números de versões diferentes.

| Execução | Commit | O que registra |
| --- | --- | --- |
| [CI do commit de integração da Sprint 4 (T35.3)](ci-1c02f8c/README.md) | `development` **1c02f8c** (08/12/2026) | Logs dos quatro jobs da CI, cobertura JaCoCo por módulo, suítes JUnit, relatório teste a teste e E2E mobile no emulador Android. Resumo, matriz RF01–RF22 e capturas pendentes em [evidências da Sprint 4](../evidencias/sprint4/README.md). |
| [CI do commit final da Sprint 3](ci-e975d92/README.md) | `development` **e975d92** (23/11/2026) | Logs dos quatro jobs da CI, cobertura JaCoCo do backend, suítes JUnit, relatório teste a teste (T25.1) e E2E mobile no emulador Android. |
| [Regressão RF01–RF11 e instalação limpa (T26.5)](t26-5/README.md) | `development` **e975d92** (24/11/2026) | Instalação do zero pelo README, cargas executadas duas vezes sem duplicar, suítes de backend, web, E2E e mobile e conferência manual de RF01–RF07. |
| [Regressão RF01–RF22 e instalação limpa (T34.4)](t34-4/README.md) | `development` **ae61d98** (09/12/2026) | Instalação do zero pelo README com Docker, cinco cargas executadas duas vezes sem duplicar, `mvnw verify` com JaCoCo, web, Playwright com RF19–RF22, mobile, matriz de acesso pela API e achados do README. |
| [Regressão web de UX e sessão (T24.5)](t24-5/README.md) | `development` até `92b2f4f` | Matriz das observações sobre ações, cores, cards e sessão, com os testes executados. |
| [Fluxo de referência E2E (T19.5)](../evidencias/t19-5-fluxo-referencia/README.md) | Ver o README da evidência | Capturas do E2E Playwright: inclusão, agendamento, desfecho e agendamento duplicado. |

## Resumo da Sprint 3 (`e975d92`)

| Camada | Testes | Cobertura |
| --- | --- | --- |
| Backend: Checkstyle, JUnit, integração PostgreSQL e JaCoCo | **940 aprovados** | **97,96% das linhas (1972/2013)**; meta de 80% atendida |
| Web: Vitest | **513 aprovados** em 47 arquivos | 89,69% das linhas |
| E2E web: navegador, API e PostgreSQL | **24 aprovados** | Não se aplica |
| Mobile: Jest | **260 aprovados** em 23 suítes | 92,66% das linhas |
| E2E mobile: Maestro no emulador Android | **1 fluxo aprovado** (RF02 e RF18) | Não se aplica |

A meta de 80% vale para as linhas do backend e é verificada pela própria CI. O histórico automático de cada execução da CI fica em [docs/test-ci](../../../docs/test-ci/README.md).

## Resumo parcial da Sprint 4 (`1c02f8c`)

Números da [CI 48152520384](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48152520384) e do [E2E mobile 48099987593](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48099987593), de 08/12/2026. Ainda não é o commit da tag `release2`: os PRs #154, #155 e #156 estavam abertos.

| Camada | Testes | Cobertura |
| --- | --- | --- |
| Backend: Checkstyle, JUnit, integração PostgreSQL e JaCoCo | **1099 aprovados** | **98,53% das linhas (3208/3256)**; meta de 80% atendida |
| Web: Vitest | **621 aprovados** em 57 arquivos | 90,53% das linhas |
| E2E web: navegador, API e PostgreSQL | **24 aprovados** | Não se aplica |
| Mobile: Jest | **354 aprovados** em 26 suítes | 93,77% das linhas |
| E2E mobile: Maestro no emulador Android | **1 fluxo aprovado** (RF02 e RF18) | Não se aplica |
