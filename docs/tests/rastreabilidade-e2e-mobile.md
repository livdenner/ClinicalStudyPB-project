# Rastreabilidade do E2E mobile (T23.5 e T34.3)

Os fluxos de [`mobile/e2e/maestro/`](../../mobile/e2e/maestro/) rodam com o [Maestro](../../mobile/README.md#decisão-de-ferramenta-maestro) num emulador Android, com o APK de release instalado, contra o backend e o PostgreSQL reais da stack [`compose.e2e.yaml`](../../compose.e2e.yaml). Não há HTTP simulado.

O primeiro fluxo, [`login-proximas-visitas.yaml`](../../mobile/e2e/maestro/login-proximas-visitas.yaml), é da T23.5. A T34.3 acrescentou quatro fluxos para a confirmação de presença e o pedido de reagendamento (RF19) e para a solicitação de retirada voluntária (RF20). Todos os fluxos, inclusive o E2E-MOB-01 desde a revisão da T34.3, entram com o subfluxo [`subflows/login.yaml`](../../mobile/e2e/maestro/subflows/login.yaml). O subfluxo repete a abertura do app (`retry`) quando a tela de login não aparece (ver [Resultado](#t343-e2e-mob-01-a-e2e-mob-05)). O Maestro só roda como teste os arquivos da raiz da pasta, então o subfluxo não é executado sozinho.

## Dados e dependências

- **Seed:** o serviço `seed` de `compose.e2e.yaml` roda os cinco scripts de `backend/dev/`, incluindo `seed_demo_sprint4.sql` (T34.1).
- **Contas** (senha `Demo@Clinical2026`):
  - `participante@clinicalstudypb.test`, de `seed_demo_users.sql`, com participação ativa no estudo "Controle glicêmico no diabetes tipo 2". Visitas de `seed_demo_followup.sql` (T26.6) e de `seed_demo_sprint4.sql`:
    - "Acompanhamento de 3 meses", agendada (`SCHEDULED`) para 05/01/2027, sem confirmação de presença e sem pedido de reagendamento;
    - "Acompanhamento de 6 meses", agendada para 05/04/2027, com presença já confirmada;
    - "Avaliação inicial", realizada (`DONE`) em 05/10/2026.
  - `reagendamento@clinicalstudypb.test` (Marta Ribeiro Lins), de `seed_demo_sprint4.sql`: visita "Acompanhamento de 3 meses" de 05/01/2027 com pedido de reagendamento pendente, motivo "Viagem a trabalho na semana da visita." e sugestão de 12/01/2027.
  - `retirada@clinicalstudypb.test` (Paulo Sérgio Nunes), de `seed_demo_sprint4.sql`: solicitação de retirada pendente de 03/12/2026, no mesmo estudo.
- **Fluxos que gravam dados:** E2E-MOB-02 e E2E-MOB-04 alteram a conta `participante@`. Repetidos no mesmo banco, falham, porque a presença já estará confirmada e os pedidos já existirão (409). Na CI o banco é descartável (`tmpfs`); na máquina local, derrubar e subir a stack de E2E antes de repetir. Os demais fluxos só leem dados.
- **Ordem:** os fluxos não dependem da ordem de execução. A solicitação de retirada pendente não bloqueia as ações do RF19 (o backend só recusa quando a participação já foi retirada), e nenhum fluxo de escrita muda o que E2E-MOB-01 confere.
- **Validade das datas:** as visitas da seed têm datas fixas. A partir de 05/01/2027, a visita de 3 meses deixa de ser futura e os fluxos de RF19 precisam de datas novas na seed.
- **Rede:** o app usa `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:18080/api`. O build de E2E (`CLINICALSTUDYPB_E2E=1`) libera HTTP sem TLS pelo plugin `mobile/plugins/withE2eCleartextTraffic.js`; os demais builds não mudam.
- **Texto digitado:** os motivos digitados pelo Maestro usam só caracteres sem acento ("Viagem a trabalho", "Nova rotina de trabalho"), para evitar a limitação do Maestro ao digitar caracteres fora do ASCII no Android. As asserções, que só leem a tela, usam acentos normalmente.

## Cenários

| Identificador | Fluxo | Etapas | Requisitos |
| --- | --- | --- | --- |
| E2E-MOB-01 | `login-proximas-visitas.yaml` — Login do participante e próximas visitas | Abre o app sem sessão (`clearState`) e espera a tela de login. Preenche e-mail e senha (`testID` `login-email` e `login-password`) e toca em **Entrar**. Confere a saudação "Olá, Participante!" e o e-mail da conta. Abre **Ver visitas** e confere, em **Próximas**, a visita "Acompanhamento de 3 meses" do estudo de diabetes, sem a "Avaliação inicial". Abre **Histórico** e confere a "Avaliação inicial", sem a visita agendada. Guarda uma captura de cada aba. | RF02, RF18 |
| E2E-MOB-02 | `rf19-confirmar-presenca-reagendar.yaml` — Confirmação de presença e pedido de reagendamento | Entra com `participante@` e abre a visita "Acompanhamento de 3 meses" (situação Agendada). Toca em **Confirmar presença** e confere o aviso "Presença confirmada em …", sem o botão. Toca em **Solicitar reagendamento**, digita o motivo (`testID` `reschedule-reason`), toca em **Continuar**, confere o diálogo "Confirmar o pedido de reagendamento?" sem data sugerida e toca em **Enviar pedido**. Confere o quadro do pedido com o selo Pendente, o aviso de análise e o motivo, sem os botões de ação. Volta à lista e confere o card com "Presença confirmada" e "Reagendamento em análise". | RF02, RF18, RF19 |
| E2E-MOB-03 | `rf19-reagendamento-pendente.yaml` — Pedido de reagendamento pendente | Entra com `reagendamento@` e confere, na lista, o card da visita de 3 meses com "Reagendamento em análise". No detalhe, confere o selo Pendente, o aviso de análise, o motivo e a data sugerida (12/01/2027) da seed, sem **Confirmar presença** nem **Solicitar reagendamento**. | RF02, RF18, RF19 |
| E2E-MOB-04 | `rf20-solicitar-retirada.yaml` — Solicitação de retirada voluntária | Entra com `participante@`, abre **Ver estudos** e o estudo de diabetes (Participação ativa), sem pedido em andamento. Toca em **Solicitar retirada do estudo**, digita o motivo (`testID` `withdrawal-reason`), toca em **Continuar**, confere o diálogo "Confirmar a solicitação de retirada?" e toca em **Solicitar retirada**. Confere o aviso de solicitação em andamento com o motivo informado, a participação ainda ativa e a ausência do botão. Volta à lista e confere o card com "Solicitação de retirada em andamento". | RF02, RF17, RF20 |
| E2E-MOB-05 | `rf20-retirada-pendente.yaml` — Solicitação de retirada pendente | Entra com `retirada@`, confere na lista de estudos o card com "Solicitação de retirada em andamento" e, no detalhe, o aviso com a data (03/12/2026) e o motivo da seed, a participação ainda ativa e a ausência de **Solicitar retirada do estudo**. | RF02, RF17, RF20 |

Os fluxos guardam capturas das telas principais (`rf19-…` e `rf20-…`) no artefato `maestro-report`.

## Execução

Os passos para rodar na máquina local estão no [README mobile](../../mobile/README.md#rodar-localmente). Na CI, o workflow [`mobile-e2e.yml`](../../.github/workflows/mobile-e2e.yml) roda todos os fluxos da pasta num emulador Android (API 34, x86_64) e publica o JUnit e as capturas no artefato `maestro-report`. Os fluxos da T34.3 não exigiram mudança no workflow.

## Resultado

### T23.5 (E2E-MOB-01)

| Execução | Commit | Ambiente | Resultado |
| --- | --- | --- | --- |
| [45101299867](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/45101299867) | `2cd5fbe` | CI, emulador Android API 34 (x86_64, `google_apis`, perfil `pixel_6`) | **Não passou.** O APK compilou e instalou, e o app abriu no login. O launcher do Android travou e o diálogo "Pixel Launcher isn't responding" cobriu a tela, então a primeira asserção expirou em 30 s. Corrigido em `c2e2c22`: o workflow desliga os diálogos de erro do sistema (`hide_error_dialogs`) e o fluxo toca em **Wait** se o diálogo aparecer. |
| [45102859416](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/45102859416) | `c2e2c22` | CI | Cancelada antes do fim. O commit automático do relatório de testes chegou ao PR e reiniciou o workflow. Corrigido em `d867a1e`, com `cancel-in-progress: false`. |
| [45103422414](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/45103422414) | `d20ac74` (código de `c2e2c22`) | CI, emulador Android API 34 | **Passou.** `1/1 Flow Passed in 1m 4s`. JUnit: `Login do participante e próximas visitas`, `status="SUCCESS"`, 64,0 s. Capturas `proximas-visitas.png` e `historico-visitas.png` no artefato `maestro-report`. Job completo: 19 min, incluindo a stack, o build nativo e o emulador. |

Nas capturas, a visita agendada aparece como "05/01/2027 14:00" e a realizada como "05/10/2026 14:00". O emulador da CI usa UTC, e a seed grava 11:00 no horário de Brasília (UTC−3). Os fluxos não conferem horários, só nomes, datas, abas e estudo.

### T34.3 (E2E-MOB-01 a E2E-MOB-05)

| Execução | Commit | Ambiente | Resultado |
| --- | --- | --- | --- |
| [48371745180](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48371745180) | `31a8f6f` | CI, emulador Android API 34 (x86_64, `google_apis`, perfil `pixel_6`) | **Passou** na primeira execução. O job "E2E Mobile (Maestro, emulador Android)" levou 19 min 37 s: a stack com as cinco seeds subiu em 1 min 23 s, o APK de release compilou em 11 min 5 s e o passo "Rodar o fluxo no emulador", que executa a pasta `mobile/e2e/maestro` inteira, terminou com sucesso em 6 min 6 s. JUnit e capturas no artefato `maestro-report` (3,1 MB). |
| [48372968082](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48372968082) | `c9a5997` (commit automático do relatório; fluxos de `31a8f6f`) | CI, emulador Android API 34 | **Passou.** Job de 23 min 5 s; o passo "Rodar o fluxo no emulador" levou 6 min 34 s. |
| [48377033118](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48377033118) | `aa5da38` | CI | Cancelada antes de começar. Esperava na fila (`cancel-in-progress: false`) e foi substituída pela execução de `07e0d88`, o commit automático do relatório que chegou em seguida. |
| [48378208271](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48378208271) (tentativa 1) | `07e0d88` (commit automático do relatório; fluxos de `31a8f6f`) | CI, emulador Android API 34 | **Não passou.** O passo "Rodar o fluxo no emulador" falhou após 5 min 20 s. Segundo a revisão de QA do PR #163, que leu o artefato `maestro-report`, o E2E-MOB-04 expirou esperando a tela de login no `subflows/login.yaml`, com o app parado na splash. |
| [48378208271](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48378208271) (tentativa 2) | `07e0d88` | CI, emulador Android API 34 | **Não passou.** Mesmo sintoma, agora no E2E-MOB-02 (passo de 5 min 59 s). Pelo logcat citado na revisão, o `clearState` do `launchApp` força a parada do app, o Android reabre o processo (`next-top-activity`), o Maestro o mata ao iniciar a abertura (`signal 9`) e o app não volta a abrir; a captura mostra a splash até o limite de 30 s. **Corrigido** em `76621a8`: a abertura do subfluxo de login fica num `retry` (até 2 repetições), e o E2E-MOB-01 passou a usar o mesmo subfluxo, em vez de repetir o trecho de abertura. |
| [48428686681](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48428686681) | `76621a8` | CI, emulador Android API 34 | **Passou.** Job de 20 min 32 s; o passo "Rodar o fluxo no emulador" levou 7 min 27 s. Artefato `maestro-report` (3,3 MB). |
| [48429826416](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48429826416) | `8633de8` (commit automático do relatório; fluxos de `76621a8`) | CI, emulador Android API 34 | **Passou.** Rodou logo depois da anterior, como segunda rodada seguida. Job de 23 min 10 s; o passo "Rodar o fluxo no emulador" levou 6 min 48 s. Artefato `maestro-report` (3,2 MB). |

Os mesmos fluxos passaram em `31a8f6f` e `c9a5997` e falharam nas duas tentativas de `07e0d88`, sempre na abertura do app e num fluxo diferente. A falha é intermitente e não depende das asserções nem dos dados; aumentar o tempo de espera não resolve, porque o processo do app deixa de existir. Com o `retry` de `76621a8`, as duas rodadas seguidas passaram. Os logs pedem login no GitHub e não foram lidos neste registro, então não se sabe se alguma abertura precisou da repetição.

O Maestro ainda não entra no relatório automático de execução (`scripts/relatorio-testes`, histórico em `docs/test-ci`); o resultado fica neste documento e no artefato `maestro-report` de cada execução.
