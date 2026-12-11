# Processo das Sprints 3 e 4

[Release 2](../README.md) · [Sprint 4](#sprint-4) · [Backlog para a Sprint 5](#backlog-para-a-sprint-5-release-3) · [Sprint 3](#sprint-3) · [Board da equipe no Azure DevOps](https://dev.azure.com/engsw2/TEAM5)

Este documento registra o planejamento, os papéis, o rodízio de revisões, os burndowns, as revisões e as retrospectivas das Sprints 3 e 4, além do backlog formal encaminhado para a Sprint 5 (Release 3). Os dados da [Sprint 3](#sprint-3) são preservados integralmente abaixo da seção da Sprint 4.

---

## Sprint 4

### Planejamento e backlog da Sprint 4

| Item | Valor |
| --- | --- |
| Período planejado | 24/11 a 07/12/2026, a partir do Planning de 24/11: 14 dias corridos e 10 dias úteis de referência. |
| Fechamento real | As integrações na `development` avançaram até 10/12/2026 (+3 dias além do prazo planejado de 07/12), concluindo todas as frentes técnicas, simplificação web, E2E web/mobile, diagramas e evidências antes da publicação da Release 2 (T35.4 e T35.5). |
| Linha de base | `origin/development` (`5b85ca5`, pós-fechamento da Sprint 3 com PRs #124, #126 e #127) e `origin/main` (`eacff55`, PR #91). |
| Meta | Entregar RF19 (presença e reagendamento no app e na web), RF20 (retirada voluntária no app e efetivação via RF16 na web), RF21 (painel real de acompanhamento) e RF22 (relatório por estudo e CSV), além das correções pós-Sprint 3 (PBI-27), gestão dedicada de pacientes (Backlog 2.2–2.4 / PBI-32), remoção de protótipos e simplificação da navegação web (observação da professora / PBI-33), integração completa (PBI-34) e fechamento da Release 2 (PBI-35). |
| Prioridade e corte | 1º RF19–RF22, integração e publicação da Release 2; 2º correções críticas do PBI-27; 3º gestão de pacientes (PBI-32) e simplificação web (PBI-33). Se houvesse corte, começaria por ajustes visuais secundários do PBI-33 e pelo arquivamento 2.4 do PBI-32. **Nenhum item planejado foi cortado.** |
| Backlog | [9 PBIs](backlog-sprint4.csv) e [45 tasks técnicas](tarefas-sprint4.csv), além de 6 registros de cerimônias (`C4.1`–`C4.6`). |

Os CSVs transcrevem o planejamento da equipe (`SprintPlanning04_ClinicalStudyPB.xlsx`, abas *Tarefas*, *PBIs* e *Carga*) e acrescentam os PRs e as datas reais de integração na `development`. Horas representam estimativas de planejamento, não apontamentos de horas trabalhadas.

| PBI | Descrição | RF | Horas | Tasks | Integradas até 07/12 | Integradas até 10/12 |
| --- | --- | :---: | :---: | :---: | :---: | :---: |
| PBI-27 | Estabilização pós-Sprint 3, correções de defeitos e dívida técnica | RF15 / Qualidade / CI | 7,0 | 6 | 2 | 6 |
| PBI-28 | Confirmação de presença e solicitação de reagendamento de visita | RF19 | 20,5 | 7 | 5 | 7 |
| PBI-29 | Solicitação de retirada voluntária do estudo | RF20 | 14,5 | 7 | 7 | 7 |
| PBI-30 | Painel de acompanhamento e métricas por estudo | RF21 | 11,0 | 5 | 3 | 5 |
| PBI-31 | Relatório simplificado de recrutamento e acompanhamento | RF22 | 7,0 | 3 | 1 | 3 |
| PBI-32 | Gestão de candidatos/pacientes, desativação e contas expiradas | Backlog 2.2 / 2.3 / 2.4 | 12,5 | 5 | 2 | 5 |
| PBI-33 | Simplificação das telas e navegação web (observação da professora) | Qualidade / UX | 7,5 | 3 | 0 | 3 |
| PBI-34 | Integração completa, seeds e testes E2E (web e mobile) | Integração / Qualidade | 11,0 | 4 | 0 | 4 |
| PBI-35 | Documentação, processo e publicação da Release 2 | Entrega Release 2 | 10,5 | 5 | 0 | 5 |
| **Total** | | | **101,5** | **45** | **20** | **45** |

Todas as **45 tasks técnicas (101,5 h planejadas)** foram concluídas até 10/12/2026: 43 tasks entregues via PRs até o PR #160 (T35.3) e as duas tasks finais de fechamento (T35.4, 2,5 h, e T35.5, 2,0 h) finalizadas na entrega oficial de 10/12/2026. Nota de rastreabilidade: no planejamento inicial, as migrações reservadas eram `V16` para RF20 (T29.2) e `V17` para RF19 (T28.2); na implementação integrada, a ordem foi invertida para `V16__add_visit_presence_and_reschedule_requests.sql` (RF19, PR #135) e `V17__create_withdrawal_requests.sql` (RF20, PR #136), mantendo `V18__add_user_archived_at.sql` (gestão de pacientes, PR #144) e preservando `V1`–`V15` intactas.

| Composição de carga (Sprint 4) | Horas |
| --- | :---: |
| Tasks técnicas (45 tasks) | 101,5 |
| Cerimônias (2 h por papel) | 12,0 |
| Total de tasks + cerimônias | 113,5 |
| Reserva para imprevistos (2 h por papel) | 12,0 |
| Alocação total planejada | 125,5 |

Diferentemente da Sprint 3 (134,5 h técnicas e sobrecarga de Backend), o planejamento da Sprint 4 retornou à referência histórica saudável da Sprint 2 (101,5 h de tasks; 125,5 h com cerimônias e reserva) e redistribuiu backend RF21–RF22 para a Gerência e os testes backend de gestão de pacientes (T32.3) para QA, mantendo todos os seis papéis entre 19,0 h e 23,5 h totais:

| Papel | Responsável | Tasks | Tasks (h) | Reserva (h) | Cerimônias (h) | Total (h) |
| --- | --- | :---: | :---: | :---: | :---: | :---: |
| Gerência e PO | Júlio | 9 | 19,0 | 2,0 | 2,0 | 23,0 |
| Backend | Lucas | 8 | 19,5 | 2,0 | 2,0 | 23,5 |
| Web 1 | Raffael | 7 | 17,0 | 2,0 | 2,0 | 21,0 |
| Web 2 | Lívia | 7 | 15,0 | 2,0 | 2,0 | 19,0 |
| Mobile | Allan | 6 | 16,0 | 2,0 | 2,0 | 20,0 |
| QA/DevOps | Júlia | 8 | 15,0 | 2,0 | 2,0 | 19,0 |
| **Total** | | **45** | **101,5** | **12,0** | **12,0** | **125,5** |

### Papéis e contribuições da Sprint 4

Os PRs contabilizados na Sprint 4 são os **37 PRs da equipe** integrados na `development` entre 26/11 e 10/12/2026, do [#128](https://github.com/livdenner/ClinicalStudyPB-project/pull/128) ao [#168](https://github.com/livdenner/ClinicalStudyPB-project/pull/168). O PR [#127](https://github.com/livdenner/ClinicalStudyPB-project/pull/127) (T26.4, integrado em 24/11/2026 às 04:23 -03:00) pertence ao fechamento da Sprint 3 e está contabilizado na seção correspondente. Os PRs automáticos do bot `clinicalstudypb-ci-reports[bot]` ([#132](https://github.com/livdenner/ClinicalStudyPB-project/pull/132), [#146](https://github.com/livdenner/ClinicalStudyPB-project/pull/146) e o PR aberto [#166](https://github.com/livdenner/ClinicalStudyPB-project/pull/166)) versionam apenas relatórios de execução da CI e ficam fora da contagem da equipe. A [lista completa de integrações (Sprints 3 e 4)](integracoes-pr.csv) traz sprint, título, tasks, data e revisores de cada PR.

| Pessoa / GitHub | Sprint 1 | Sprint 2 | Sprint 3 | Sprint 4 | Tasks planejadas (h) | PRs integrados na Sprint 4 |
| --- | --- | --- | --- | --- | :---: | --- |
| Júlio / `julioP-dev` | Mobile | Mobile | Mobile | Gerência e PO | 9 (19,0 h) | Contratos OpenAPI: [#128](https://github.com/livdenner/ClinicalStudyPB-project/pull/128) (T28.1), [#129](https://github.com/livdenner/ClinicalStudyPB-project/pull/129) (T29.1), [#130](https://github.com/livdenner/ClinicalStudyPB-project/pull/130) (T30.1), [#131](https://github.com/livdenner/ClinicalStudyPB-project/pull/131) (T32.1). Backend RF21–RF22: [#138](https://github.com/livdenner/ClinicalStudyPB-project/pull/138) (T30.2), [#139](https://github.com/livdenner/ClinicalStudyPB-project/pull/139) (T31.1). Diagramas e README: [#167](https://github.com/livdenner/ClinicalStudyPB-project/pull/167) (T35.1). Fechamento e publicação da Release 2: T35.4 e T35.5 (10/12/2026). |
| Lucas / `lucrasn` | Backend | Gerência | Backend | Backend | 8 (19,5 h) | Correções pós-S3 e `EXECUTION`: [#133](https://github.com/livdenner/ClinicalStudyPB-project/pull/133) (T27.1), [#134](https://github.com/livdenner/ClinicalStudyPB-project/pull/134) (T27.2). Backend e testes RF19/RF20/RF21/Pacientes: [#135](https://github.com/livdenner/ClinicalStudyPB-project/pull/135) (T28.2), [#136](https://github.com/livdenner/ClinicalStudyPB-project/pull/136) (T29.2), [#137](https://github.com/livdenner/ClinicalStudyPB-project/pull/137) (T29.3), [#141](https://github.com/livdenner/ClinicalStudyPB-project/pull/141) (T28.3), [#142](https://github.com/livdenner/ClinicalStudyPB-project/pull/142) (T30.3), [#144](https://github.com/livdenner/ClinicalStudyPB-project/pull/144) (T32.2). |
| Raffael / `Raffael-Wagner` | Web 1 | Web 1 | Web 1 | Web 1 | 7 (17,0 h) | Painel RF21 e testes: [#150](https://github.com/livdenner/ClinicalStudyPB-project/pull/150) (T30.4, T30.5). Relatório CSV RF22 e testes: [#154](https://github.com/livdenner/ClinicalStudyPB-project/pull/154) (T31.2, T31.3). Remoção de protótipos e simplificação web: [#161](https://github.com/livdenner/ClinicalStudyPB-project/pull/161) (T33.1), [#164](https://github.com/livdenner/ClinicalStudyPB-project/pull/164) (T33.2, T33.3). |
| Lívia / `livdenner` | Gerência | Backend | Web 2 | Web 2 | 7 (15,0 h) | Correção RF15: [#149](https://github.com/livdenner/ClinicalStudyPB-project/pull/149) (T27.3). Atendimento RF20/RF19 e gestão de pacientes com testes: [#147](https://github.com/livdenner/ClinicalStudyPB-project/pull/147) (T29.6, T29.7), [#152](https://github.com/livdenner/ClinicalStudyPB-project/pull/152) (T28.6, T28.7), [#153](https://github.com/livdenner/ClinicalStudyPB-project/pull/153) (T32.4, T32.5). |
| Allan / `allangrm` | Web 2 | Web 2 | Gerência | Mobile | 6 (16,0 h) | Mobile RF20/RF19 e testes Jest: [#140](https://github.com/livdenner/ClinicalStudyPB-project/pull/140) (T29.4), [#143](https://github.com/livdenner/ClinicalStudyPB-project/pull/143) (T29.5), [#145](https://github.com/livdenner/ClinicalStudyPB-project/pull/145) (T28.4), [#151](https://github.com/livdenner/ClinicalStudyPB-project/pull/151) (T28.5). E2E Maestro e README mobile: [#163](https://github.com/livdenner/ClinicalStudyPB-project/pull/163) (T34.3), [#168](https://github.com/livdenner/ClinicalStudyPB-project/pull/168) (T35.2). |
| Júlia / `juliaPamplona` | QA/DevOps | QA/DevOps | QA/DevOps | QA/DevOps | 8 (15,0 h) | Estabilidade E2E, CI e OpenAPI: [#148](https://github.com/livdenner/ClinicalStudyPB-project/pull/148) (T27.4), [#157](https://github.com/livdenner/ClinicalStudyPB-project/pull/157) (T27.5), [#158](https://github.com/livdenner/ClinicalStudyPB-project/pull/158) (T27.6). Testes backend pacientes e seeds S4: [#155](https://github.com/livdenner/ClinicalStudyPB-project/pull/155) (T32.3), [#159](https://github.com/livdenner/ClinicalStudyPB-project/pull/159) (T34.1). E2E web, regressão e evidências finais: [#156](https://github.com/livdenner/ClinicalStudyPB-project/pull/156) (T34.2), [#162](https://github.com/livdenner/ClinicalStudyPB-project/pull/162) (T34.4), [#160](https://github.com/livdenner/ClinicalStudyPB-project/pull/160) (T35.3). |

Nas entregas web, seis PRs consolidaram implementação e testes da mesma frente no mesmo fluxo revisado: `#147` (T29.6 + T29.7), `#150` (T30.4 + T30.5), `#152` (T28.6 + T28.7), `#153` (T32.4 + T32.5), `#154` (T31.2 + T31.3) e `#164` (T33.2 + T33.3).

### Revisão cruzada e rodízio de revisores

Todos os **37 PRs** da Sprint 4 tiveram revisão registrada no GitHub por pelo menos uma pessoa de outro papel antes do merge: **26** com um revisor, **8** com dois revisores e **3** com três revisores distintos (excluindo autoavaliações e bots), somando **51 revisões** (critério idêntico ao da Sprint 3).

| Revisor \ Autor | Gerente | Backend | Web 1 | Web 2 | Mobile | QA | Total |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Gerente | — | 7 | 4 | 3 | 4 | 7 | **25** |
| Backend | 7 | — | 0 | 0 | 0 | 2 | **9** |
| Web 1 | 1 | 0 | — | 3 | 0 | 0 | **4** |
| Web 2 | 3 | 0 | 0 | — | 0 | 0 | **3** |
| Mobile | 0 | 0 | 0 | 0 | — | 2 | **2** |
| QA | 4 | 1 | 0 | 0 | 3 | — | **8** |

Comparação do rodízio entre a Sprint 3 (71 revisões em 53 PRs) e a Sprint 4 (51 revisões em 37 PRs):

| Frente revisora | Sprint 3 | Sprint 4 | Variação na distribuição |
| --- | :---: | :---: | --- |
| Gerência | 32 (45,1%) | 25 (49,0%) | +3,9 p.p. (concentração manteve-se alta no fechamento) |
| Backend | 20 (28,2%) | 9 (17,6%) | −10,6 p.p. (desafogou em relação à S3) |
| QA/DevOps | 5 (7,0%) | 8 (15,7%) | +8,7 p.p. (crescimento expressivo, atuando em mobile, backend e contratos) |
| Web 1 + Web 2 | 10 (14,1%) | 7 (13,7%) | −0,4 p.p. (Web 2 revisou 3 contratos iniciais; Web 1 revisou RF19 e Pacientes web) |
| Mobile | 4 (5,6%) | 2 (3,9%) | −1,7 p.p. (revisou E2E web `#156` e evidências `#160`) |
| **Total Gerência + Backend** | **73,2%** | **66,7%** | Redução de 6,5 p.p., ainda acima do ideal |

**Leitura objetiva:** o envolvimento de **QA/DevOps** mais do que dobrou proporcionalmente (7,0% → 15,7%) e o peso de **Backend** caiu 10,6 p.p., enquanto Web 2 entrou já nos primeiros PRs de contrato (`#129`, `#130`, `#131`). Ainda assim, a ação da retrospectiva da Sprint 3 de descentralizar revisões para fora de Gerência/Backend foi **apenas parcialmente atendida**: no pico de integração entre 07 e 10/12, a Gerência centralizou a fila de revisão final da Web, do Mobile e de QA (49,0% das revisões).

### Burndown da Sprint 4

#### Burndown de integração da Sprint 4

Como na Sprint 3, o gráfico é reconstruído das datas reais de merge na `development` convertidas para America/Fortaleza, em **horas planejadas restantes** (45 tasks técnicas = 101,5 h; exclui as 12 h de cerimônias). A linha tracejada indica a referência linear entre `24/11` e o prazo planejado em `07/12`; a faixa destacada à direita (`07/12` a `10/12`) marca os três dias extras necessários para fechar as integrações finais.

![Burndown de integração da Sprint 4](burndown-sprint4.png)

| Data | Horas planejadas restantes | Tasks restantes | Referência linear (até 07/12) | Marcos integrados |
| --- | :---: | :---: | :---: | --- |
| 24/11 | 101,5 | 45 | 101,50 | Planning e abertura da sprint |
| 27/11 | 95,0 | 41 | 78,08 | Contratos OpenAPI RF19–RF22 e Pacientes (T28.1, T29.1, T30.1, T32.1) |
| 30/11 | 75,0 | 33 | 54,65 | Correções PBI-27, backends RF19/RF20/RF21/RF22 e Mobile RF20 |
| 03/12 | 57,0 | 26 | 31,23 | Testes backend, Mobile RF19, Backend Pacientes (V18) e Web RF20 |
| 07/12 | 55,0 | 25 | 0,00 | **Prazo planejado:** Testes Jest RF19 (26 tasks esperando revisão/ajuste web e QA) |
| 08/12 | 33,5 | 15 | — | Web RF15 fix, E2E login A3, Web RF19, RF21, RF22 e Gestão de Pacientes |
| 09/12 | 27,0 | 11 | — | CI `paths-ignore`/LF, lint OpenAPI, testes backend Pacientes e seeds S4 |
| 10/12 | 0,0 | 0 | — | Simplificação web (PBI-33), E2E Web + Maestro, regressão T34.4, diagramas T35.1, README mobile T35.2, evidências T35.3 e fechamento T35.4/T35.5 |

A série diária completa de `24/11` a `10/12` está no [CSV da Sprint 4](burndown-sprint4.csv).

**Planejado x integrado.** Até o prazo planejado de **07/12**, 20 das 45 tasks técnicas (46,5 h de 101,5 h, ou **45,8%**) estavam integradas na `development`, enquanto Web, QA e fechamento aguardavam encadeamento, ajustes de CI/revisão e validação integrada. Entre **08 e 10/12**, a equipe concluiu as 25 tasks restantes (**55,0 h**), fechando todos os PBIs funcionais, de qualidade e de entrega (**45 de 45 tasks; 101,5 h = 100%**), contemplando os 37 PRs integrados (`#128`–`#168`) e o encerramento final da documentação e publicação da Release 2 (T35.4 e T35.5).

**Ritmo.** Os quatro contratos OpenAPI entraram até `27/11` e destravaram Backend e Mobile no ritmo esperado até `03/12` (`57,0 h` restantes). Entre `04/12` e `07/12` houve platô na integração na `development` (apenas `2,0 h` integradas) enquanto PRs maiores da web (`#150`, `#152`, `#153`, `#154`), infraestrutura E2E (`#148`, `#156`) e testes de regressão acumulavam rodadas de revisão e ajustes de CI — desembocando na onda de integração e fechamento entre `08/12` e `10/12`.

#### Burndown do Azure DevOps (Sprint 4)

Captura do widget de burndown da Sprint 4 no [Azure DevOps (TEAM5)](https://dev.azure.com/engsw2/TEAM5), registrada no fechamento em 10/12/2026. O gráfico acompanha o trabalho restante (*Remaining Work*) apontado nas tasks entre `24/11/2026` e `10/12/2026` (13 dias úteis, pulando finais de semana): parte de **111,5 h** (próximo das 113,5 h planejadas somando tasks e cerimônias), mantém média de **7 h por dia útil** (*Average burndown: 7*, `Items not estimated: 0`) e zera em `10/12/2026`.

![Burndown da Sprint 4 no Azure DevOps](burndown-azure-sprint4.png)

| Data | Azure: trabalho restante | Integração: horas planejadas restantes |
| --- | :---: | :---: |
| 24/11 | 111,5 | 101,5 |
| 27/11 | ~73 | 95,0 |
| 30/11 | ~53,5 | 75,0 |
| 03/12 | ~30 | 57,0 |
| 07/12 | ~23 | 55,0 |
| 08/12 | ~19 | 33,5 |
| 10/12 | 0 | 0,0 |

Os valores intermediários do Azure foram lidos diretamente no gráfico e arredondados; a coluna de integração vem do [burndown de integração da Sprint 4](#burndown-de-integração-da-sprint-4) (que não soma as 12 h de cerimônias).

**Planejado x realizado.** No Azure DevOps, o trabalho restante ficou abaixo da tendência ideal entre `27/11` e `07/12` e atingiu **0 h** no fechamento em `10/12`. Comparando os dois gráficos, repetiu-se o padrão observado na Sprint 3: o apontamento no board andou à frente das integrações na `development` — em `03/12` o Azure registrava ~30 h contra `57,0 h` não integradas, e no prazo planejado de `07/12` apontava ~23 h contra `55,0 h` ainda aguardando revisão, ajustes de CI e merge. Assim como na Sprint 3, o widget exibiu `Completed 0%` e `Total Scope Increase −111,5` porque o *Remaining Work* foi zerado ao longo da sprint sem transição prévia dos cartões para a coluna *Done*.

### Revisão da Sprint 4

O incremento completa integralmente o escopo da Release 2: no aplicativo, o participante agora confirma presença e solicita reagendamento (RF19) e solicita retirada voluntária (RF20); na web, o coordenador atende os pedidos de reagendamento atomicamente e efetiva retiradas voluntárias via RF16, acompanha o painel real de métricas (RF21), consulta e exporta relatórios agregados em CSV com proteção contra *formula injection* (RF22) e gerencia contas de pacientes com desativação segura e arquivamento de convites expirados (Backlog 2.2–2.4). Além disso, `PrototiposContext` foi removido, as rotas e telas web foram simplificadas por perfil (PBI-33), a regra de `EXECUTION` passou a exigir ao menos um participante ativo (T27.2) e o histórico passou a exibir nomes reais das atividades (T27.3).

A qualidade final no commit avaliado (`29238f9`) registra **2157 testes aprovados e 0 falhas** (1137 backend com **98,59%** das linhas no JaCoCo, 631 Vitest com **91,72%** das linhas, 35 E2E Playwright, 354 Jest no mobile com **93,77%** das linhas e 5/5 fluxos Maestro no emulador Android), lastreados pelas **59 capturas reais** da Sprint 4 (T35.3) e pela regressão com instalação limpa (T34.4). O roteiro completo de demonstração está no [README da Release 2](../README.md#roteiro-de-demonstração).

### Retrospectiva da Sprint 4

| Impedimento / observação | Evidência verificável no repositório | Ação encaminhada para a Sprint 5 (Release 3) |
| --- | --- | --- |
| Atraso de 3 dias na integração final após o prazo planejado (`07/12` → `10/12`) | Platô entre `04/12` e `07/12` (`55,0 h` ainda abertas em `07/12` no [burndown de integração](burndown-sprint4.csv)); 23 tasks integradas entre `08` e `10/12`. | Antecipar *freeze* de features para 48 h antes do encerramento da sprint, deixando os dois últimos dias exclusivos para E2E, regressão e documentação. |
| Concentração de revisões na Gerência | Gerência respondeu por **49,0%** das revisões na Sprint 4 (25/51), mesmo com QA subindo para 15,7%. | Definir rodízio nominal obrigatório por frente no *Planning* (ex.: pares cruzados Web↔Mobile e Web↔QA antes de envolver a Gerência). |
| Instabilidades intermitentes de ambiente e build na CI/E2E | Falha pontual no download do Maven Wrapper na CI do `ae61d98` e no PR #162 (achado A14 da [T34.4](../tests/t34-4/README.md)); recriação de contêiner `tmpfs` na 1ª subida local da stack E2E (achado A17). | Avaliar cache de dependências Maven no workflow da CI e manter verificação de saúde pós-seed documentada na stack E2E. |
| Divergência pós-revisão sobre comportamento de RF22 em período inválido | Apontado na revisão de QA do PR `#154` e registrado na seção 5 das [evidências da Sprint 4](../evidencias/sprint4/README.md#5-observações-das-capturas): indicadores da consulta anterior permanecem visíveis abaixo do erro de período. | Endereçar em card próprio de ajuste na Sprint 5 e padronizar critério de bloqueio/consenso em PRs de revisão cruzada. |
| Sensibilidade temporal de seeds e pacotes Expo | Datas fixas de `05/01/2027` na `seed_demo_sprint4.sql` (achado A18 da T34.4) e divergência crescente de patches em `npx expo install --check` (achado A12). | Tornar datas das seeds relativas à data de carga e decidir atualização controlada (`npx expo install --fix` + `npm audit`) na abertura da Sprint 5. |

**O que funcionou e deve continuar na Release 3:** contratos OpenAPI fechados logo nos dois primeiros dias da sprint; redistribuição de módulos entre Backend e Gerência eliminando gargalo de carga; validação automatizada de OpenAPI × Swagger (`/v3/api-docs`) e Redocly na CI (T27.6); eliminação de segunda CI em `docs/test-ci/**` e padronização de LF em `.gitattributes` (T27.5); cobertura JaCoCo acima de 98% e suíte E2E cobrindo web (35 specs) e Android (5 fluxos Maestro).

---

## Backlog para a Sprint 5 (Release 3)

Os quatro itens funcionais e arquiteturais abaixo foram formalmente registrados fora do escopo comprometido da Sprint 4 no planejamento da equipe (`SprintPlanning04_ClinicalStudyPB.xlsx`, aba *Premissas* e seção 8.2 do plano) para preservar estabilidade e prazo de entrega da Release 2:

| Item adiado | Origem | Descrição / encaminhamento na Sprint 5 |
| --- | --- | --- |
| Notificações e caixa de avisos | Observação da professora (adiada na S3 e S4) | Sistema interno de avisos persistidos e caixa de pendências/notificações para coordenador e participante (sem push/e-mail inicialmente). |
| Envio de código de ativação por e-mail (2.1) | Backlog Prévio S4 — item 2.1 | Substituir ou complementar a exibição do código na tela do coordenador por envio via SMTP ou serviço de e-mail configurável. |
| Ação direta do coordenador remarcar visita (2.5) | Backlog Prévio S4 — item 2.5 | Permitir ao coordenador remarcar uma visita em 1 passo mesmo sem pedido prévio do participante (atualmente exige cancelar + agendar nova). |
| Unificação de formatos de erro (`ProblemDetail` vs `ApiError`) | Backlog Prévio S4 — dívida técnica | Padronizar respostas 401/403 (`ApiError`) e 400/404/409 (`ProblemDetail`) com campo `code` consistente em toda a API. |

Além dos quatro itens formais acima, a regressão integrada ([T34.4](../tests/t34-4/README.md#achados)) e a coleta final de evidências ([T35.3](../evidencias/sprint4/README.md#5-observações-das-capturas)) registraram as seguintes melhorias técnicas recomendadas para priorização na Sprint 5:

| Melhoria técnica / dívida registrada | Origem | Encaminhamento recomendado |
| --- | --- | --- |
| Ocultar ou limpar indicadores de RF22 quando o período informado for inválido | Observação PR `#154` / T35.3 | Evitar exibição de números de consulta anterior abaixo da mensagem de erro de período inválido. |
| Adicionar spec Playwright dedicado para gestão de pacientes (`/pacientes`, 2.2–2.4) | T35.3 (seção 5) | Complementar os testes de integração e Vitest existentes com fluxo E2E real de listagem, desativação bloqueada/permitida e arquivamento. |
| Substituir datas fixas (`05/01/2027`) em `seed_demo_sprint4.sql` por datas relativas | T34.4 — achado A18 | Evitar que visitas da carga deixem de ser futuras após `05/01/2027`. |
| Aumentar timeout explícito em `recrutamento.rf20.test.tsx` | T34.4 — achado A16 | Evitar falha local intermitente quando `findByRole` ultrapassa 1 s em máquinas carregadas. |
| Atualizar patches do Expo SDK 58 (`npx expo install --fix`) e reexecutar `npm audit` | T34.4 — achado A12 / `mobile/README.md` | Alinhar dependências travadas no `package-lock.json` e revalidar Jest + Maestro em Android. |
| Tratar aviso de Redocly (`operation-2xx-response`) na rota descontinuada de consentimento e atualizar versão mínima recomendada do Node no README (`>= 22.22.2`) | T34.4 — achados A10 e A15 | Silenciar falso aviso de rota 403 intencional e alinhar requisito de runtime aos `engines` das dependências web. |

---

## Sprint 3

*(Registro histórico preservado da Sprint 3 — fechado no PR [#127](https://github.com/livdenner/ClinicalStudyPB-project/pull/127) em 24/11/2026.)*

### Planejamento e backlog

| Item | Valor |
| --- | --- |
| Período | 10 a 23/11/2026, a partir do Planning de 10/11: 14 dias corridos e 9 dias úteis de referência (20/11 é feriado nacional). |
| Meta | Entregar o escopo obrigatório da Sprint 3 do enunciado (RF12 a RF16 na web, login no aplicativo, RF17 e RF18) e as observações urgentes da professora sobre a Release 1: identidade e consentimento do candidato (PBI-17), UX da web e sessão por aba (PBI-24) e rastreabilidade dos testes (PBI-25). |
| Prioridade | Primeiro o escopo do enunciado, depois as observações urgentes, depois as demais. Se houvesse corte, ele começaria pelo PBI-24 e pelo PBI-25, nunca pelos RF do enunciado. Não houve corte. |
| Backlog | [10 PBIs](backlog-sprint3.csv) e [52 tasks](tarefas-sprint3.csv), além de 6 registros de cerimônias. |

Os CSVs da Sprint 3 transcrevem o planejamento da equipe (`SprintPlanning03_ClinicalStudyPB.xlsx`, abas Tarefas e PBIs) e acrescentam o PR e a data de integração de cada task. Horas são estimativas de planejamento, não apontamentos de trabalho realizado.

| PBI | Descrição | RF | Horas | Tasks | Integradas até 23/11 |
| --- | --- | :---: | :---: | :---: | :---: |
| PBI-17 | Identidade, primeiro acesso e consentimento do candidato + login mobile | RF01, RF08, RF10, RF11; RF02 e RF03 no app | 34 | 11 | 11 |
| PBI-18 | Agendamento de visitas | RF12 | 14,5 | 5 | 5 |
| PBI-19 | Desfecho de visitas | RF13 | 12,5 | 5 | 5 |
| PBI-20 | Resultados fictícios das avaliações | RF14 | 12,5 | 5 | 5 |
| PBI-21 | Histórico do participante | RF15 | 8,5 | 3 | 3 |
| PBI-22 | Retirada de participante | RF16 | 9,5 | 4 | 4 |
| PBI-23 | Estudos e visitas no aplicativo | RF17 e RF18 | 14 | 5 | 5 |
| PBI-24 | UX urgente da web e sessão por aba | Qualidade | 11 | 5 | 5 |
| PBI-25 | Rastreabilidade de testes e evidências | Qualidade | 5 | 2 | 1 |
| PBI-26 | Linha de base, documentação e registro da Sprint 3 | Qualidade | 13 | 7 | 5 |
| **Total** | | | **134,5** | **52** | **49** |

As três tasks que passaram de 23/11 são de fechamento e foram todas integradas em 24/11/2026: T25.2 (evidências, PR [#124](https://github.com/livdenner/ClinicalStudyPB-project/pull/124)), T26.5 (regressão RF01–RF11 e instalação limpa, PR [#126](https://github.com/livdenner/ClinicalStudyPB-project/pull/126)) e T26.4 (este registro, PR [#127](https://github.com/livdenner/ClinicalStudyPB-project/pull/127), completando 52 de 52 tasks).

| Composição de carga (Sprint 3) | Horas |
| --- | :---: |
| Tasks | 134,5 |
| Cerimônias (2 h por papel) | 12 |
| Total de tasks + cerimônias | 146,5 |
| Reserva (2 h por papel) | 12 |
| Alocação total planejada | 158,5 |

A equipe decidiu não limitar o plano pela capacidade histórica: a base da Sprint 2 era de 118 h.

### Papéis e contribuições

Os PRs da Sprint 3 integrados na `development` (e o #91 na `main`) vão de 12 a 24/11/2026, do #71 ao #127 (com o #127 fechando a T26.4 às 04:23 -03:00 de 24/11). Os PRs #105 e #113, abertos pelo bot `clinicalstudypb-ci-reports[bot]`, só versionam relatórios da CI e ficam fora da contagem. A [lista de integrações](integracoes-pr.csv) traz sprint, título, tasks, data e revisores de cada PR.

| Pessoa / GitHub | Sprint 1 | Sprint 2 | Sprint 3 | Tasks da Sprint 3 (h) | PRs integrados |
| --- | --- | --- | --- | :---: | --- |
| Allan / `allangrm` | Web 2 | Web 2 | Gerência e PO | 11 (23,5 h) | Contratos: [#71](https://github.com/livdenner/ClinicalStudyPB-project/pull/71), [#73](https://github.com/livdenner/ClinicalStudyPB-project/pull/73), [#74](https://github.com/livdenner/ClinicalStudyPB-project/pull/74), [#75](https://github.com/livdenner/ClinicalStudyPB-project/pull/75), [#78](https://github.com/livdenner/ClinicalStudyPB-project/pull/78). Retirada, `/me` e histórico: [#81](https://github.com/livdenner/ClinicalStudyPB-project/pull/81), [#89](https://github.com/livdenner/ClinicalStudyPB-project/pull/89), [#94](https://github.com/livdenner/ClinicalStudyPB-project/pull/94), [#103](https://github.com/livdenner/ClinicalStudyPB-project/pull/103). Documentação: [#72](https://github.com/livdenner/ClinicalStudyPB-project/pull/72), [#98](https://github.com/livdenner/ClinicalStudyPB-project/pull/98), [#122](https://github.com/livdenner/ClinicalStudyPB-project/pull/122), [#127](https://github.com/livdenner/ClinicalStudyPB-project/pull/127). |
| Lucas / `lucrasn` | Backend | Gerência | Backend | 9 (27,5 h) | Conta, ativação e decisão do candidato: [#76](https://github.com/livdenner/ClinicalStudyPB-project/pull/76), [#77](https://github.com/livdenner/ClinicalStudyPB-project/pull/77), [#93](https://github.com/livdenner/ClinicalStudyPB-project/pull/93), [#85](https://github.com/livdenner/ClinicalStudyPB-project/pull/85). Agenda, desfecho e resultados: [#79](https://github.com/livdenner/ClinicalStudyPB-project/pull/79), [#86](https://github.com/livdenner/ClinicalStudyPB-project/pull/86), [#88](https://github.com/livdenner/ClinicalStudyPB-project/pull/88), [#102](https://github.com/livdenner/ClinicalStudyPB-project/pull/102), [#97](https://github.com/livdenner/ClinicalStudyPB-project/pull/97), [#114](https://github.com/livdenner/ClinicalStudyPB-project/pull/114). Publicação dos relatórios da CI: [#90](https://github.com/livdenner/ClinicalStudyPB-project/pull/90), [#91](https://github.com/livdenner/ClinicalStudyPB-project/pull/91). |
| Raffael / `Raffael-Wagner` | Web 1 | Web 1 | Web 1 | 9 (21,5 h) | UX e sessão: [#87](https://github.com/livdenner/ClinicalStudyPB-project/pull/87), [#80](https://github.com/livdenner/ClinicalStudyPB-project/pull/80), [#101](https://github.com/livdenner/ClinicalStudyPB-project/pull/101), [#92](https://github.com/livdenner/ClinicalStudyPB-project/pull/92), [#115](https://github.com/livdenner/ClinicalStudyPB-project/pull/115). Histórico e retirada: [#119](https://github.com/livdenner/ClinicalStudyPB-project/pull/119), [#120](https://github.com/livdenner/ClinicalStudyPB-project/pull/120), [#110](https://github.com/livdenner/ClinicalStudyPB-project/pull/110), [#111](https://github.com/livdenner/ClinicalStudyPB-project/pull/111). |
| Lívia / `livdenner` | Gerência | Backend | Web 2 | 9 (21,5 h) | Candidato e convite: [#84](https://github.com/livdenner/ClinicalStudyPB-project/pull/84), [#96](https://github.com/livdenner/ClinicalStudyPB-project/pull/96). Agenda, desfecho e resultados: [#99](https://github.com/livdenner/ClinicalStudyPB-project/pull/99), [#100](https://github.com/livdenner/ClinicalStudyPB-project/pull/100), [#104](https://github.com/livdenner/ClinicalStudyPB-project/pull/104). Testes: [#116](https://github.com/livdenner/ClinicalStudyPB-project/pull/116). |
| Júlio / `julioP-dev` | Mobile | Mobile | Mobile | 6 (21,5 h) | Login, ativação e convites: [#95](https://github.com/livdenner/ClinicalStudyPB-project/pull/95), [#109](https://github.com/livdenner/ClinicalStudyPB-project/pull/109). Estudos e visitas: [#112](https://github.com/livdenner/ClinicalStudyPB-project/pull/112), [#117](https://github.com/livdenner/ClinicalStudyPB-project/pull/117). Testes e documentação: [#118](https://github.com/livdenner/ClinicalStudyPB-project/pull/118), [#123](https://github.com/livdenner/ClinicalStudyPB-project/pull/123). |
| Júlia / `juliaPamplona` | QA/DevOps | QA/DevOps | QA/DevOps | 8 (19 h) | Relatório por execução e matriz do candidato: [#82](https://github.com/livdenner/ClinicalStudyPB-project/pull/82), [#83](https://github.com/livdenner/ClinicalStudyPB-project/pull/83). E2E web e mobile: [#106](https://github.com/livdenner/ClinicalStudyPB-project/pull/106), [#108](https://github.com/livdenner/ClinicalStudyPB-project/pull/108), [#121](https://github.com/livdenner/ClinicalStudyPB-project/pull/121). Seeds, evidências e regressão: [#107](https://github.com/livdenner/ClinicalStudyPB-project/pull/107), [#124](https://github.com/livdenner/ClinicalStudyPB-project/pull/124), [#126](https://github.com/livdenner/ClinicalStudyPB-project/pull/126). |

O #85 não tem task própria no planejamento: fecha o ajuste de RF01 (proteção da própria conta e do último administrador ativo) apontado na revisão do #76. O #91 foi integrado direto na `main` porque o workflow que publica os relatórios é disparado por `workflow_run`, que usa a versão do workflow da branch padrão.

### Revisão cruzada

Nos 53 PRs da Sprint 3 integrados até o fechamento da análise (#71 ao #126, antes do #127 revisado por `juliaPamplona`), todos tiveram revisão registrada no GitHub por pelo menos uma pessoa de outro papel antes do merge: 37 com um revisor, 14 com dois e 2 com três, num total de 71 revisões. Contam aprovações, pedidos de mudança e comentários de revisão; comentários soltos na conversa do PR não entram.

| Revisor \ autor | Gerência | Backend | Web 1 | Web 2 | Mobile | QA | Total |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Gerência | — | 11 | 9 | 4 | 3 | 5 | **32** |
| Backend | 12 | — | 0 | 1 | 4 | 3 | **20** |
| Web 1 | 1 | 0 | — | 3 | 2 | 1 | **7** |
| Web 2 | 0 | 1 | 2 | — | 0 | 0 | **3** |
| Mobile | 1 | 0 | 1 | 1 | — | 1 | **4** |
| QA | 0 | 3 | 0 | 2 | 0 | — | **5** |

Cada frente teve o trabalho revisado por outra, mas a carga ficou concentrada: Gerência e Backend fizeram 52 das 71 revisões. A distribuição das revisões passou para a ação da [retrospectiva](#retrospectiva) executada na Sprint 4.

### Burndown

#### Burndown do Azure DevOps

Captura do widget de burndown da Sprint 3 no [Azure DevOps](https://dev.azure.com/engsw2/TEAM5), feita no fechamento. O gráfico usa o trabalho restante (*Remaining Work*) apontado pela equipe nas tasks, com as cerimônias: começa em cerca de 146 h, as 146,5 h do planejamento, e chega a zero em 23/11, com média de 11 h por dia. O eixo pula os dias sem expediente (14, 15 e 20 a 22/11).

![Burndown da Sprint 3 no Azure DevOps](burndown-azure-sprint3.png)

| Data | Azure: trabalho restante | Integração: horas planejadas ainda não integradas |
| --- | :---: | :---: |
| 10/11 | 146 | 134,5 |
| 13/11 | 93 | 123,0 |
| 16/11 | 77,5 | 99,0 |
| 19/11 | 27,5 | 66,0 |
| 23/11 | 0 | 5,5 |

Os valores do Azure foram lidos no gráfico e arredondados. A coluna de integração vem do [burndown de integração](#burndown-de-integração), que não inclui as 12 h de cerimônias.

**Planejado x realizado.** Pelo trabalho apontado no Azure, a sprint consumiu todo o planejado até 23/11. O restante ficou um pouco acima da tendência ideal o tempo todo e a alcançou no último dia. O apontamento, porém, andou bem à frente dos merges: em 19/11 o Azure tinha cerca de 27,5 h restantes, enquanto 66 h planejadas ainda não estavam integradas na `development`. A diferença é trabalho dado como feito que ainda esperava revisão, ajuste ou merge, o que confirma o principal impedimento da [retrospectiva](#retrospectiva).

O widget também mostra "Completed 0%" e "Total Scope Increase −146": para o Azure, as horas saíram do escopo em vez de serem contadas como concluídas. Isso acontece quando o trabalho restante é zerado sem que as tasks passem para *Done*. O estado das tasks no quadro precisa ser conferido antes da Review.

#### Burndown de integração

O gráfico é reconstruído das datas públicas de merge, como na [Release 1](../../release1/processo/README.md#burndown-de-integração), mas em **horas planejadas restantes**, para poder ser comparado ao do Azure. Cada task sai do saldo, com as horas que tinha no planejamento, no dia do merge do último PR que a entregou. As datas UTC do GitHub foram convertidas para America/Fortaleza. A reta cinza é só a referência linear entre o total e zero. Não são horas realizadas.

![Burndown de integração da Sprint 3](burndown-sprint3.png)

| Data | Horas planejadas restantes | Tasks restantes | Referência linear |
| --- | :---: | :---: | :---: |
| 13/11 | 123,0 | 47 | 103,5 |
| 16/11 | 99,0 | 40 | 72,4 |
| 20/11 | 61,5 | 26 | 31,0 |
| 23/11 | 5,5 | 3 | 0 |

A série diária completa está no [CSV](burndown-sprint3.csv).

**Planejado x integrado.** A sprint integrou 49 das 52 tasks até 23/11 (129 das 134,5 h planejadas). Os PBIs do enunciado (17 a 23) e o PBI-24 terminaram completos. As 5,5 h restantes entraram na madrugada de 24/11: T25.2 (1 h, PR #124), T26.5 (2 h, PR #126) e T26.4 (2,5 h, PR #127).

**Ritmo.** Os três contratos OpenAPI (T17.1, T18.1 e T20.1) estavam integrados em 13/11 e destravaram as frentes. Na metade do período, em 16/11, restavam 99 h, contra 72,4 h na referência. A integração se concentrou no fim: de 21 a 23/11 entraram 23 tasks (56 h planejadas), 11 delas em 23/11. Parte disso estava prevista: o planejamento deixava para 19–23/11 os E2E, as seeds, a regressão e a documentação, que dependem das telas e da API prontas.

### Linha de base da Sprint 3 (T26.2)

Verificação feita em 12/11/2026 para garantir que a Sprint 3 parte da versão publicada da Release 1, sem PRs pendentes nem migrações inconsistentes.

| Item | Resultado |
| --- | --- |
| Commit base | `development` **72bfdd4** (merge do PR #68). `main` **8e88d15**, com a tag `release1` (PR #70). |
| Divergência entre `development` e `main` | Nenhuma além do merge: `development` não tem commits fora de `main`; `main` tem só o commit de merge do PR #70. |
| CI no GitHub | [Execução do push em 72bfdd4](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/42756752300) (10/11/2026): Backend, Web, E2E e Mobile com sucesso. |
| Migrações | Flyway V1–V10; a Release 1 termina em `V10__create_participants.sql`. A próxima livre é V11, a combinar entre as frentes antes de criar. |
| PRs da Sprint 2 | Nenhum aberto em 12/11/2026. O único PR aberto é o #71, da Sprint 3. |
| Bloqueios | Nenhum. |

#### Execução local dos quatro jobs da CI

Mesmos comandos de [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml), executados sobre uma cópia limpa de 72bfdd4 em 12/11/2026 (Windows 11, Node.js 24, Java 21, Docker 29.9.2, Compose 5.6.1).

| Job | Comandos | Resultado |
| --- | --- | --- |
| Backend | `./mvnw -B -ntp verify` | 487 testes, 0 falhas; Checkstyle sem violações; JaCoCo 97,27% de linhas (891/916), regras de cobertura atendidas. |
| Web | `npm ci`, `format:check`, `lint`, `test:coverage`, `build` | Formatação, lint e build sem erros; Vitest com 25 arquivos e 200 testes aprovados; 86,75% de linhas. |
| Mobile | `npm ci`, `npm test -- --ci --coverage` | 2 suítes e 2 testes aprovados. |
| E2E | `npx playwright install chromium`, `e2e:stack:up`, `test:e2e`, `e2e:stack:down` | 8 testes aprovados contra backend e PostgreSQL reais. |

Na primeira execução local, o `test:coverage` da web falhou por sobrecarga da máquina, que rodava os outros jobs e o Docker ao mesmo tempo: três arquivos de teste não iniciaram (timeout do worker do Vitest) e um teste de login excedeu o tempo de espera. Repetido isoladamente, passou por completo. A CI do GitHub aprovou o mesmo commit.

#### Compose do zero e migrações (apenas testes)

Os dois cenários cobrem as duas situações de quem instala ou atualiza o projeto: começar com um banco vazio ou continuar com o banco que já tem. Ambos foram testados com o `compose.yaml` da raiz, em projetos Docker temporários e separados do ambiente de desenvolvimento, com credenciais fictícias; os contêineres, volumes e imagens de teste foram removidos ao final.

| Cenário | O que comprova | Resultado |
| --- | --- | --- |
| Banco novo (instalação limpa) | Uma instalação do zero chega ao esquema atual e aceita os seeds. | Imagem do backend construída; Flyway aplicou as 10 migrações (V1–V10); `/v3/api-docs` respondeu 200; os três seeds de `backend/dev/` foram carregados sem erro, como no README principal; login do coordenador de demonstração respondeu 200. |
| Banco existente (atualização) | Quem já tem um banco da Release 1 continua usando o mesmo banco, sem recriá-lo. | Sobre uma cópia de um banco local já em V10, o Flyway validou as 10 migrações, sem nenhuma pendente, e o backend iniciou normalmente. |

#### Branches antigas

Em 12/11/2026 o repositório tinha, além de `main`, `development` e da branch do PR #71, uma única branch antiga:

| Branch | Situação | Destino |
| --- | --- | --- |
| `test/3458-study-transitions` | Sem PR; um commit de 07/11/2026 com dois testes de estados do estudo na web, em conflito com a `development`. | Encerrada por decisão do Gerente em 12/11/2026. Os dois casos passam para os testes do PBI-24. |

### Correção documental da Release 1 (T26.1)

Em 18/11/2026, o [README da Release 1](../../release1/README.md) foi corrigido para refletir a versão realmente publicada:

| Item | Correção |
| --- | --- |
| Versão | Tag `release1` e [GitHub Release](https://github.com/livdenner/ClinicalStudyPB-project/releases/tag/release1) publicadas em 10/11/2026, sobre `main` **8e88d15** (PR #70). |
| Matriz RF09–RF11 | Testes de componentes de elegibilidade, consentimento, modal de inclusão e painel de vagas (PRs #68 e #69); consentimento consultado na API pela lista de candidatos (PR #67); E2E do fluxo completo (PR #65). |
| Testes | Números de uma execução nova na tag, em [tests/tag-release1](../../release1/tests/tag-release1/); os da consolidação anterior ficam como histórico. |
| Pendências | Ficaram só o login e os fluxos mobile e os rótulos do consentimento; E2E completo, testes de componentes e publicação da tag foram retirados por estarem concluídos. |
| Processo e galeria | Registram o fechamento da release depois do corte da Sprint 2 e que as capturas são anteriores à tag. |

Alteração apenas documental, integrada pela `development`: o conteúdo da tag `release1` não mudou.

### Revisão da Sprint 3

O incremento liga o recrutamento ao acompanhamento. O candidato passou a ter conta, ativa o acesso no aplicativo e decide o consentimento ali; o coordenador inclui, agenda visitas e registra desfechos; o pesquisador registra resultados; o histórico reúne tudo; a retirada cancela as visitas futuras. No aplicativo, o participante vê os próprios estudos e visitas. A [matriz de requisitos](../README.md#rastreabilidade-dos-requisitos) liga cada RF à implementação, aos testes e às capturas.

A demonstração segue o [roteiro da Release 2](../README.md#roteiro-de-demonstração), só com a carga fictícia, e cobre do PBI-17 ao PBI-24. A Review foi apresentada à professora em vídeo de até 10 minutos, gravado pela equipe, com os requisitos implementados, a estrutura do código, os relatórios de teste e as atualizações do Git.

Na coleta de evidências (T25.2) apareceu o defeito em RF15 ("Atividade #10" em vez do nome real), corrigido na Sprint 4 pelas tasks T27.1 (#133) e T27.3 (#149).

### Retrospectiva

Os impedimentos registrados na Sprint 3 e suas ações encaminhadas para a Sprint 4:

| Impedimento | Evidência | Ação adotada na Sprint 4 |
| --- | --- | --- |
| Migração com colunas obrigatórias quebrou testes de outra frente. | A `V11` tornou e-mail, telefone e conta obrigatórios no candidato; o fixture de agendamento do #79 ainda inseria candidatos sem esses campos e o PR recebeu pedido de mudanças em 14/11. | Quem cria coluna obrigatória ajusta fixtures, seeds e E2E no mesmo PR e avisa as frentes antes do merge. |
| Resolução de conflito desfez trechos do README principal. | O merge `66c9d90`, no PR #122, gravou uma versão antiga do `README.md`. Corrigido no PR #127 (T26.4). | Comparar com ambas as versões antes do commit e manter detalhes de task nos READMEs das releases. |
| Revisões concentradas em dois papéis. | Gerência e Backend fizeram 52 das 71 revisões ([revisão cruzada](#revisão-cruzada)). | Rodízio de revisores ampliando a participação de QA, Web e Mobile. |
| Vitest falha por timeout em máquina sobrecarregada. | Registros da T26.2 e da T24.5; os mesmos testes passam isolados e na CI. | Rodar localmente com `--maxWorkers=1` e tratar a CI como referência. |

**O que funcionou na Sprint 3 e seguiu na Sprint 4:** contratos OpenAPI antes das implementações; revisão por outra frente em todos os PRs; relatório de testes por execução gerado pela CI; cobertura do backend acima da meta de 80%; E2E web e mobile na CI.
