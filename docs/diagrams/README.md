# Diagramas da Release 2

[Voltar ao projeto](../../README.md#2-arquitetura-e-diagramas) · [Contrato OpenAPI](../../backend/openapi.yaml) · [Diagramas da Release 1 (tag `release1`)](https://github.com/livdenner/ClinicalStudyPB-project/tree/release1/docs/diagrams)

Os quatro tipos de diagrama mantêm o modelo Draw.io e a notação UML em preto e branco usados no projeto. Os arquivos `.drawio` são as fontes editáveis; os PDFs incluem todas as páginas; os PNGs permitem leitura direta no GitHub. Amplie a imagem ou abra o PDF para conferir os detalhes. A versão entregue na Release 1 continua disponível na tag `release1`.

| Tipo | Fonte | Exportação |
| --- | --- | --- |
| Casos de uso | [casos-de-uso.drawio](casos-de-uso.drawio) | [PDF](casos-de-uso.drawio.pdf), [PNG](casos-de-uso.png) |
| Classes/domínio | [classes.drawio](classes.drawio) | [PDF, 4 páginas](classes.drawio.pdf), [protocolo](classes.png), [recrutamento](classes-recrutamento.png), [acompanhamento](classes-acompanhamento.png), [monitoramento e pacientes](classes-monitoramento-pacientes.png) |
| Sequência | [sequencia.drawio](sequencia.drawio) | [PDF, 9 páginas](sequencia.drawio.pdf), imagens abaixo |
| Arquitetura | [arquitetura.drawio](arquitetura.drawio) | [PDF](arquitetura.drawio.pdf), [PNG](arquitetura.png) |

## Casos de uso

RF01–RF22 e a gestão de pacientes (2.2–2.4) são associados aos perfis efetivos. Alterações do protocolo e resultados das atividades pertencem ao pesquisador responsável; candidatos, inclusão, agenda, desfechos, decisões de reagendamento (RF19), retirada/efetivação (RF16/RF20) e gestão de contas de pacientes pertencem ao coordenador. Pesquisador e coordenador consultam protocolo, histórico (RF15), painel de acompanhamento (RF21) e relatório por estudo com exportação CSV (RF22). Desde a Sprint 3, o próprio candidato ativa a conta e decide o consentimento no aplicativo mobile, onde também consulta estudos (RF17), visitas (RF18), confirma presença ou pede reagendamento (RF19) e solicita retirada voluntária (RF20).

![Casos de uso](casos-de-uso.png)

## Classes e domínio

Nomes de classes, atributos, records e enums acompanham `backend/src/main/java/clinicalstudypb/` e as migrações V1–V18. As associações representam chaves estrangeiras lógicas: vários módulos armazenam IDs em vez de associações JPA navegáveis. Entidades detalhadas em outra página aparecem como referência, apenas com os atributos usados na relação.

| Página | Conteúdo | Mudanças das Sprints 3 e 4 |
| --- | --- | --- |
| 1 | Estudos e protocolo (RF01, RF04–RF07) | `User` ganhou `activationPending` (V11) e `archivedAt` (V18) com os métodos de ativação, suspensão e arquivamento de expiradas. |
| 2 | Convite, recrutamento, inclusão e retirada (RF08–RF11, RF16) | `CandidateActivationInvite` e conta/cancelamento em `Candidate` (V11), situação e retirada em `Participant` (V13), autor da decisão em `SimulatedConsent` (V14). |
| 3 | Acompanhamento: agenda, desfecho, resultados, reagendamento e retirada (RF12–RF16, RF19–RF20) | `ScheduledVisit` (V12 e `presenceConfirmedAt` na V16), `ActivityResult` (V15), `VisitRescheduleRequest` e `RescheduleRequestStatus` (V16), `WithdrawalRequest` e `WithdrawalRequestStatus` (V17). |
| 4 | Monitoramento, relatórios e gestão de pacientes (RF21–RF22, Backlog 2.2–2.4) | Records de leitura `MonitoringDashboard`, `MonitoringSummary`, `StudyMonitoringMetrics`, `StudyReport`, `StudySnapshot`, `StudyCounts`, `CandidateMetrics`, `ParticipantMetrics` e `VisitMetrics`; visão derivada `PatientAccountView`, `PatientStudySummary` e enum `PatientAccountStatus`. |

`PENDING` do consentimento, `CandidateStatus` e `PatientAccountStatus` são situações derivadas pela API, não colunas persistidas. O histórico (RF15), as rotas `/api/me` (RF17–RF20), `monitoring` e `patients` consultam as tabelas V1–V18 sem criar novas tabelas de domínio.

![Estudos e protocolo](classes.png)

![Convite, recrutamento, inclusão e retirada](classes-recrutamento.png)

![Acompanhamento](classes-acompanhamento.png)

![Monitoramento e pacientes](classes-monitoramento-pacientes.png)

## Sequências

As quatro primeiras páginas conservam os fluxos da Release 1. A página 5 traz o consentimento decidido pelo candidato, a página 6 registra a inclusão atômica (`ACTIVE`) e a página 7 cobre agendamento e desfecho. As páginas **8** e **9** são novas na Sprint 4, detalhando presença/reagendamento (RF19) e retirada voluntária/efetivação (RF20 e RF16). Retirada direta (RF16) e resultados (RF14) também constam nas notas da página 7 e no modelo de domínio. Chamadas HTTP abreviadas dentro de uma mesma linha de vida agrupam controllers do mesmo fluxo; não representam um novo controller Java. `Repositories / PostgreSQL` resume a persistência interna do módulo.

| Página no PDF | Fluxo | Imagem |
| --- | --- | --- |
| 1 | Autenticação e autorização (RF02–RF03) | [PNG](sequencia-autenticacao.png) |
| 2 | Cadastro de estudo (RF04) | [PNG](sequencia-estudo.png) |
| 3 | Critérios, visitas e estados (RF05–RF07) | [PNG](sequencia.png) |
| 4 | Candidato e elegibilidade (RF08–RF09) | [PNG](sequencia-elegibilidade.png) |
| 5 | Consentimento decidido pelo candidato (RF10) | [PNG](sequencia-consentimento.png) |
| 6 | Inclusão atômica e concorrência (RF11) | [PNG](sequencia-inclusao.png) |
| 7 | Agendamento e desfecho de visitas (RF12–RF13) | [PNG](sequencia-agendamento.png) |
| 8 | Presença e reagendamento (RF19) | [PNG](sequencia-rf19-reagendamento.png) |
| 9 | Retirada voluntária e efetivação (RF20 e RF16) | [PNG](sequencia-rf20-retirada.png) |

![Protocolo e estados](sequencia.png)

![Candidato e elegibilidade](sequencia-elegibilidade.png)

![Consentimento decidido pelo candidato](sequencia-consentimento.png)

![Inclusão de participante](sequencia-inclusao.png)

![Agendamento e desfecho de visitas](sequencia-agendamento.png)

![Presença e reagendamento](sequencia-rf19-reagendamento.png)

![Retirada voluntária e efetivação](sequencia-rf20-retirada.png)

## Arquitetura

Os catorze módulos de negócio são executados no mesmo backend em monólito modular. `scheduling`, `results`, `history` e `me` entraram na Sprint 3; `monitoring` e `patients` entraram na Sprint 4. `history`, `me`, `monitoring` e `patients` operam sem tabelas próprias sobre o esquema V1–V18. Os clientes não acessam o PostgreSQL diretamente. A web (equipe, painel, relatórios e pacientes) e o aplicativo mobile (`/api/auth` e `/api/me` para RF17–RF20) usam HTTP/JSON e JWT.

![Arquitetura modular](arquitetura.png)

## Como atualizar e exportar

Abra a fonte no diagrams.net/Draw.io e edite as páginas existentes, preservando a notação, o fundo branco e os nomes do código/contrato. Exporte PDF com **todas as páginas**, corte ao conteúdo e borda; exporte um PNG por página com fundo branco. Mantenha os nomes desta galeria e confira textos, setas e margens após a exportação.

As exportações desta revisão foram produzidas pelo Draw.io Desktop 30.0.2. Exemplo de CLI, adaptando os caminhos:

```bash
draw.io --export --format pdf --all-pages --crop --border 20 --embed-diagram --output classes.drawio.pdf classes.drawio
draw.io --export --format png --page-index 1 --scale 1.4 --border 20 --embed-diagram --output classes.png classes.drawio
draw.io --export --format png --page-index 2 --scale 1.4 --border 20 --embed-diagram --output classes-recrutamento.png classes.drawio
draw.io --export --format png --page-index 3 --scale 1.4 --border 20 --embed-diagram --output classes-acompanhamento.png classes.drawio
draw.io --export --format png --page-index 4 --scale 1.4 --border 20 --embed-diagram --output classes-monitoramento-pacientes.png classes.drawio
draw.io --export --format pdf --all-pages --crop --border 20 --embed-diagram --output sequencia.drawio.pdf sequencia.drawio
draw.io --export --format png --page-index 8 --scale 1.4 --border 20 --embed-diagram --output sequencia-rf19-reagendamento.png sequencia.drawio
draw.io --export --format png --page-index 9 --scale 1.4 --border 20 --embed-diagram --output sequencia-rf20-retirada.png sequencia.drawio
```

Nessa versão, `--page-index` inicia em 1 e, sem `--transparent`, o PNG sai com fundo branco. No Draw.io 32.x+, acrescente `--theme light` caso necessário. Mantenha fonte, PDF, PNG e links atualizados no mesmo PR.
