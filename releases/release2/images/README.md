# Capturas da Release 2 — Sprints 3 e 4

[Voltar à Release 2](../README.md) · [Testes](../tests/README.md) · [Evidências da Sprint 4](../evidencias/sprint4/README.md)

As seções até "Aplicativo" registram a Sprint 3; as capturas da Sprint 4 ficam na seção [Sprint 4](#sprint-4).

Capturas da Sprint 3 obtidas entre 23 e 24/11/2026 (America/Fortaleza) para a T25.2, sobre o commit avaliado `development` **e975d92**, o mesmo da [CI do fechamento da sprint](../tests/ci-e975d92/README.md). Nenhuma resposta HTTP foi interceptada.

- **Backend e banco:** stack descartável de [`compose.e2e.yaml`](../../../compose.e2e.yaml), construída de `e975d92`, com as quatro cargas de `backend/dev/` (usuários, estudos, recrutamento e acompanhamento), como no [roteiro de demonstração](../README.md#roteiro-de-demonstração).
- **Web:** build de produção de `e975d92` servido pelo `vite preview`, com proxy para a API. Janela de 1366 px de largura.
- **Aplicativo:** RF02, RF03, RF10 e RF17 foram capturados com o código de `e975d92` executado pelo Expo para web (`react-native-web`), numa janela de celular de 412 × 915 px, com as chamadas à API passando por um proxy local, sem alteração de código. O RF18 usa as capturas do emulador Android feitas pelo [E2E mobile da CI](../tests/ci-e975d92/README.md#e2e-mobile-no-emulador-android).
- **Dados:** contas, estudos, candidatos e resultados são fictícios. Os registros criados na sessão (candidatas "Candidata Evidência Release 2", agendamentos, resultados e motivo de retirada) também são fictícios.

**Sem credenciais.** Os campos de senha aparecem mascarados. No cadastro de candidato (RF08), o código de ativação exibido pela tela foi substituído pelo texto "código ocultado na captura" antes da captura; é a única alteração de conteúdo. Os e-mails visíveis são contas fictícias de demonstração.

**Aviso exclusivo da versão web do aplicativo.** No navegador não existe o armazenamento seguro do dispositivo, então o início do aplicativo mostra "A sessão não pôde ser salva no dispositivo". No Android e no iOS a sessão é gravada e o aviso não aparece.

## Evidências por requisito

Cada requisito da Sprint 3 tem pelo menos uma captura. O prefixo do arquivo indica o RF; `app` indica o aplicativo e a ausência dele, a web.

| RF | Evidência | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| RF02 | [Credenciais inválidas no app](rf02-app-erro-credenciais.png) | Erro | Entrar com `participante@…` e senha errada: mensagem genérica, sem indicar qual campo errou. |
| RF02 | [Código de ativação inválido](rf02-app-erro-codigo-ativacao.png) | Erro | Em **Primeiro acesso**, informar `convite@…` e um código inexistente: ativação recusada. |
| RF02 | [Confirmação de senha diferente](rf02-app-erro-confirmacao-senha.png) | Erro | Após ativar com o código da carga, digitar senhas diferentes: a troca não é enviada. |
| RF02 | [Senha definida e início do app](rf02-app-sucesso-senha-definida.png) | Sucesso | Confirmar a nova senha: a conta de Rosa Helena Prates entra no início do aplicativo. |
| RF03 | [Perfil sem acesso ao app](rf03-app-erro-perfil-sem-acesso.png) | Erro | Entrar no aplicativo como coordenador: "Acesso negado a este aplicativo". |
| RF03 | [Participante na web](rf03-erro-participante-na-web.png) | Erro | Entrar na web como participante: página 403, perfil sem permissão. |
| RF08 | [Campos obrigatórios](rf08-erro-campos-obrigatorios.png) | Erro | Em **Recrutamento → Novo candidato**, enviar o formulário vazio: nome, e-mail, telefone e idade obrigatórios. |
| RF08 | [Candidato com convite emitido](rf08-sucesso-candidato-com-convite.png) | Sucesso | Cadastrar candidata com e-mail e telefone no estudo da vacina: conta criada e código de ativação de 72 horas (ocultado). |
| RF10 | [Decisões na web](rf10-consulta-decisoes-na-web.png) | Consulta | Coordenador vê Aceitou, Recusou, Aguardando decisão e Convidado, sem poder registrar a decisão. |
| RF10 | [Convites pendentes](rf10-app-convites-pendentes.png) | Consulta | Rosa abre **Ver convites**: o convite da vacina aparece como pendente. |
| RF10 | [Detalhe do convite](rf10-app-detalhe-convite.png) | Consulta | Resumo do estudo, termo simulado e visitas previstas antes da decisão. |
| RF10 | [Confirmação do aceite](rf10-app-confirmar-aceite.png) | Confirmação | **Aceitar convite** pede confirmação e avisa que a decisão é única. |
| RF10 | [Convite aceito](rf10-app-sucesso-convite-aceito.png) | Sucesso | Após confirmar: "Consentimento aceito", com data e hora; a decisão fica somente leitura. |
| RF10 | [Convite recusado](rf10-app-sucesso-convite-recusado.png) | Sucesso | `participante@…` recusa o convite da vacina: "Consentimento recusado", somente leitura. |
| RF11 | [Limite de vagas](rf11-erro-limite-de-vagas.png) | Erro | Higiene do sono: Vera Lúcia Fonseca ocupa a última vaga; o painel mostra 3 de 3 e a inclusão de Wilson Barbosa Leite fica indisponível. |
| RF12 | [Visita agendada](rf12-sucesso-visita-agendada.png) | Sucesso | Agendar **Aplicação da vacina** de Benedito Souza Rocha para 10/12/2026 09:00: mensagem de sucesso e agenda atualizada. |
| RF12 | [Agendamento duplicado](rf12-erro-agendamento-duplicado.png) | Erro | Agendar a mesma visita de novo: erro da API e formulário preservado. |
| RF13 | [Agenda com os desfechos](rf13-agenda-com-quatro-desfechos.png) | Consulta | Estudo de diabetes em **Visitas**: agendada, realizada, ausente (com observação) e cancelada (com justificativa). |
| RF13 | [Cancelamento sem justificativa](rf13-erro-cancelamento-sem-justificativa.png) | Erro | Confirmar o cancelamento sem justificativa: campo obrigatório, nada é gravado. |
| RF13 | [Confirmação de realizada](rf13-confirmacao-realizada.png) | Confirmação | Avaliação inicial remarcada de João Batista Freitas: confirmação de desfecho final. |
| RF13 | [Visita realizada](rf13-sucesso-visita-realizada.png) | Sucesso | Após confirmar, a visita de 03/12/2026 passa a Realizada e ganha **Ver resultados**. |
| RF14 | [Resultados registrados](rf14-consulta-resultados-registrados.png) | Consulta | Pesquisador abre os resultados de Irene Gomes Vieira: hemoglobina glicada e orientação nutricional. |
| RF14 | [Resultado obrigatório](rf14-erro-resultado-obrigatorio.png) | Erro | Salvar atividade sem resultado na visita de João: mensagem de campo obrigatório. |
| RF14 | [Resultado salvo](rf14-sucesso-resultado-registrado.png) | Sucesso | Salvar as duas atividades da visita de João: selo "Registrado" e "Resultado salvo". |
| RF15 | [Histórico do participante](rf15-historico-participante.png) | Consulta | Histórico de Irene após a retirada: visita realizada com resultados, visita cancelada e retirada com motivo. |
| RF16 | [Motivo obrigatório](rf16-erro-motivo-obrigatorio.png) | Erro | **Registrar retirada** sem motivo: campo obrigatório, nada é gravado. |
| RF16 | [Retirada registrada](rf16-sucesso-retirada-registrada.png) | Sucesso | Retirada de Irene com motivo: situação Retirado; a visita futura é cancelada. |
| RF17 | [Meus estudos](rf17-app-meus-estudos.png) | Consulta | `participante@…` abre **Ver estudos**: estudo de diabetes em execução, participação ativa. |
| RF17 | [Protocolo do estudo](rf17-app-protocolo-do-estudo.png) | Consulta | Detalhe do estudo com objetivo, período e visitas previstas com atividades. |
| RF18 | [Próximas visitas (emulador)](rf18-app-emulador-proximas-visitas.png) | Consulta | Android, E2E mobile da CI: acompanhamento de 3 meses agendado em **Próximas**. |
| RF18 | [Histórico de visitas (emulador)](rf18-app-emulador-historico-visitas.png) | Consulta | Android, E2E mobile da CI: avaliação inicial realizada em **Histórico**. |

As capturas de inclusão, agendamento, desfecho e agendamento duplicado geradas pelo E2E do fluxo de referência ficam em [evidencias/t19-5-fluxo-referencia](../evidencias/t19-5-fluxo-referencia/README.md).

## Web

![Agenda do estudo com os quatro desfechos](rf13-agenda-com-quatro-desfechos.png)

![Agendamento duplicado recusado](rf12-erro-agendamento-duplicado.png)

![Resultado registrado pelo pesquisador](rf14-sucesso-resultado-registrado.png)

![Histórico do participante](rf15-historico-participante.png)

![Retirada registrada](rf16-sucesso-retirada-registrada.png)

## Aplicativo

<img src="rf02-app-sucesso-senha-definida.png" alt="Senha definida no primeiro acesso" width="240"> <img src="rf10-app-sucesso-convite-aceito.png" alt="Convite aceito" width="240"> <img src="rf17-app-protocolo-do-estudo.png" alt="Protocolo do estudo" width="240"> <img src="rf18-app-emulador-proximas-visitas.png" alt="Próximas visitas no emulador" width="240">

## Sprint 4

Capturas feitas para a T35.3 em 10/12/2026 (America/Fortaleza), todas contra backend e PostgreSQL reais com dados fictícios. Nenhuma resposta HTTP foi interceptada e nenhum mock foi usado.

- **Commit avaliado:** `development` **29238f9**, o mesmo da [CI de fechamento da Sprint 4](../tests/ci-29238f9/README.md).
- **Backend e banco:** stack descartável de [`compose.e2e.yaml`](../../../compose.e2e.yaml), com as cinco cargas de `backend/dev/`, incluindo `seed_demo_sprint4.sql` (T34.1). A imagem do backend foi construída de `d245078`; entre esse commit e `29238f9` o backend só mudou em documentação (`backend/docs/eligibility-integration.md`).
- **Web:** build de produção de `29238f9` servido pelo `vite preview`, com proxy para a API. Janela de 1366 × 900 px, fuso America/Fortaleza.
- **Aplicativo:** dois ambientes.
  - **Emulador Android:** capturas `takeScreenshot` dos fluxos Maestro da CI, [execução 48566533079](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48566533079), copiadas do artefato `maestro-report` sem edição.
  - **Expo para web:** o código de `29238f9`, servido pelo `expo start --web --no-dev --minify` (`react-native-web`), numa janela de celular de 412 × 915 px. As chamadas à API passam por um proxy local de mesma origem, sem alteração de código, como na Sprint 3. Os estados de erro e as telas depois das decisões da coordenação, que os fluxos Maestro não cobrem, foram capturados assim.
- **Contas:** `coordenador@`, `pesquisador@`, `administrador@`, `participante@`, `reagendamento@` (Marta Ribeiro Lins), `retirada@` (Paulo Sérgio Nunes) e `expirado@` (Sebastião Correia Dantas), todas `@clinicalstudypb.test` e fictícias. Os motivos digitados nas capturas também são fictícios.
- **Ordem das ações:** as capturas foram feitas na ordem das tabelas abaixo, numa única stack. As decisões da coordenação mudam os dados, por isso as telas de consulta vêm antes delas.

**Sem credenciais.** Os campos de senha aparecem mascarados. Nenhum código de ativação aparece nas capturas.

**Aviso exclusivo da versão web do aplicativo.** No navegador não existe o armazenamento seguro do dispositivo, então o aplicativo pode mostrar "A sessão não pôde ser salva no dispositivo". No Android e no iOS a sessão é gravada e o aviso não aparece.

O prefixo do arquivo indica o RF (ou `pacientes`/`navegacao`); `app` indica o aplicativo, `app-emulador` o emulador Android da CI e a ausência dos dois, a web.

### RF19 — Presença e reagendamento

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Detalhe da visita](rf19-app-consulta-detalhe-visita.png) | App (Expo web) | Consulta | `participante@` → **Ver visitas** → "Acompanhamento de 3 meses" (05/01/2027 11:00): **Confirmar presença** e **Solicitar reagendamento** disponíveis. |
| [Presença confirmada](rf19-app-sucesso-presenca-confirmada.png) | App (Expo web) | Sucesso | **Confirmar presença**: "Presença confirmada em …"; a visita continua agendada. |
| [Motivo obrigatório](rf19-app-erro-motivo-obrigatorio.png) | App (Expo web) | Erro | **Solicitar reagendamento** → **Continuar** sem motivo: "Informe o motivo do reagendamento."; nada é enviado. |
| [Confirmação do pedido](rf19-app-confirmar-pedido.png) | App (Expo web) | Confirmação | Motivo "Viagem a trabalho", sem data sugerida → **Continuar**: diálogo "Confirmar o pedido de reagendamento?". |
| [Pedido em análise](rf19-app-sucesso-pedido-em-analise.png) | App (Expo web) | Sucesso | **Enviar pedido**: selo Pendente e "Pedido de reagendamento em análise. O agendamento atual continua válido até a resposta da coordenação." |
| [Pedido pendente da carga](rf19-app-consulta-pedido-pendente-seed.png) | App (Expo web) | Consulta | `reagendamento@`: pedido de 02/12/2026 com motivo e data sugerida (12/01/2027 15:00) da `seed_demo_sprint4.sql`. |
| [Pedidos pendentes na web](rf19-consulta-pedido-pendente-web.png) | Web | Consulta | Coordenador → **Visitas** → estudo de diabetes → "Pedidos de reagendamento": pedido da Marta com visita original, data sugerida e motivo; presença confirmada da visita de 6 meses na agenda. |
| [Recusa sem justificativa](rf19-erro-recusa-sem-justificativa.png) | Web | Erro | **Recusar reagendamento** → **Confirmar recusa** sem justificativa: "Informe a justificativa da recusa."; o pedido continua pendente. |
| [Confirmação do aceite](rf19-confirmar-aceite.png) | Web | Confirmação | **Aceitar reagendamento** do pedido da Marta: nova data preenchida com a sugestão do participante (12/01/2027 15:00). |
| [Reagendamento aceito](rf19-sucesso-reagendamento-aceito.png) | Web | Sucesso | **Confirmar aceite**: "Solicitação de reagendamento aceita."; a visita original é cancelada e a nova entra na agenda. |
| [Reagendamento recusado](rf19-sucesso-reagendamento-recusado.png) | Web | Sucesso | Pedido do `participante@` → **Recusar reagendamento** com justificativa: "Solicitação de reagendamento recusada."; o agendamento original fica mantido. |
| [Pedidos decididos](rf19-consulta-pedidos-decididos.png) | Web | Consulta | Filtro "Todas as situações": pedido da Marta Aceito, com o novo agendamento, e pedido do `participante@` Recusado, com a data de finalização e a observação da decisão. |
| [Nova visita no app](rf19-app-consulta-lista-reagendamento-aceito.png) | App (Expo web) | Consulta | `reagendamento@` → **Ver visitas** → **Próximas**: a visita de 3 meses passa para 12/01/2027 15:00. |
| [Pedido aceito no app](rf19-app-consulta-reagendamento-aceito.png) | App (Expo web) | Consulta | **Histórico** → visita original: Cancelada "por reagendamento aceito"; quadro do pedido com selo Aceito e a nova data. |
| [Pedido recusado no app](rf19-app-consulta-reagendamento-recusado.png) | App (Expo web) | Consulta | `participante@` → visita de 3 meses: pedido Recusado com a justificativa da coordenação; o agendamento original continua. |

### RF20 — Solicitação de retirada voluntária

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Estudo com participação ativa](rf20-app-consulta-estudo-ativo.png) | App (Expo web) | Consulta | `participante@` → **Ver estudos** → estudo de diabetes: participação ativa e seção **Retirada do estudo**. |
| [Confirmação da retirada](rf20-app-confirmar-retirada.png) | App (Expo web) | Confirmação | **Solicitar retirada do estudo** → motivo opcional → **Continuar**: diálogo "Confirmar a solicitação de retirada?". |
| [Retirada solicitada](rf20-app-sucesso-retirada-solicitada.png) | App (Expo web) | Sucesso | `reagendamento@` → **Solicitar retirada**: aviso "Solicitação de retirada em andamento", com data e motivo; a participação continua ativa. |
| [Solicitação duplicada](rf20-app-erro-retirada-ja-solicitada.png) | App (Expo web) | Erro | Mesma conta numa segunda sessão aberta antes do pedido (como em outro aparelho): ao enviar de novo, a API responde 409 e o app mostra "Já existe uma solicitação de retirada em andamento para este estudo." |
| [Retirada em andamento (participante)](rf20-app-consulta-retirada-solicitada.png) | App (Expo web) | Consulta | `participante@` depois de solicitar: aviso em andamento e motivo informado; o botão de solicitar some. |
| [Retirada pendente da carga](rf20-app-consulta-retirada-em-andamento.png) | App (Expo web) | Consulta | `retirada@`: solicitação de 03/12/2026 da `seed_demo_sprint4.sql`. |
| [Solicitação pendente na web](rf20-consulta-solicitacao-pendente-web.png) | Web | Consulta | Coordenador → **Recrutamento** → estudo de diabetes: Paulo com "Retirada solicitada" e **Efetivar retirada**. |
| [Confirmação da efetivação](rf20-confirmar-efetivacao.png) | Web | Confirmação | **Efetivar retirada**: modal do RF16 com o motivo do participante preenchido e o aviso de que a retirada é definitiva. |
| [Motivo obrigatório na efetivação](rf20-erro-motivo-obrigatorio-efetivacao.png) | Web | Erro | Apagar o motivo e **Confirmar retirada**: campo obrigatório; nada é gravado. |
| [Retirada efetivada](rf20-sucesso-retirada-efetivada.png) | Web | Sucesso | Com o motivo: "Retirada registrada com sucesso."; a solicitação é concluída e as visitas futuras são canceladas. |
| [Participação retirada no app](rf20-app-consulta-participacao-retirada.png) | App (Expo web) | Consulta | Depois da efetivação da solicitação do `participante@` pela coordenação: o app mostra a participação retirada. |

### RF21 — Painel de acompanhamento

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Painel de todos os estudos](rf21-consulta-painel-todos-estudos.png) | Web | Consulta | Coordenador → **Visão geral**: 3 estudos ativos, 27 candidatos, 13 incluídos (12 ativos, 1 retirado), pendências e acompanhamento por estudo, vindos de `/api/monitoring/dashboard`. |
| [Painel do estudo de diabetes](rf21-consulta-painel-estudo-diabetes.png) | Web | Consulta | Escopo "Controle glicêmico no diabetes tipo 2": "Resumo do estudo" com os indicadores do estudo. |
| [Painel indisponível](rf21-erro-painel-indisponivel.png) | Web | Erro | Com o painel aberto, o contêiner do backend foi parado e **Atualizar painel** foi acionado: "Não foi possível carregar o painel. Verifique a conexão e tente novamente." Falha real de rede, sem mock; o backend foi religado em seguida. |
| [Administrador sem acesso](rf21-erro-administrador-sem-acesso.png) | Web | Erro | `administrador@` em `/dashboard`: "Acesso negado". |

### RF22 — Relatório por estudo e CSV

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Relatório do estudo](rf22-consulta-relatorio-estudo.png) | Web | Consulta | Coordenador → **Relatórios** → estudo de diabetes: 7 candidatos, 6 participantes, 3 visitas realizadas, 6 pendentes; blocos Recrutamento e Acompanhamento. |
| [CSV exportado](rf22-sucesso-csv-exportado.png) | Web | Sucesso | **Exportar CSV**: "CSV exportado com sucesso." O arquivo baixado é o [`rf22-relatorio-estudo-3.csv`](../evidencias/sprint4/rf22-relatorio-estudo-3.csv): `secao,indicador,valor`, só agregados, sem dados pessoais. |
| [Período inválido](rf22-erro-periodo-invalido.png) | Web | Erro | Período inicial 01/02/2027 e final 01/10/2026: "A data inicial não pode ser posterior à data final." e o campo final destacado. Os indicadores exibidos abaixo continuam sendo os da consulta anterior (todo o período); ver a observação nas [evidências da Sprint 4](../evidencias/sprint4/README.md#5-observações-das-capturas). |
| [Administrador sem acesso](rf22-erro-administrador-sem-acesso.png) | Web | Erro | `administrador@` em `/relatorios`: "Acesso negado". |

### Gestão de pacientes (2.2–2.4)

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Lista de pacientes](pacientes-consulta-lista.png) | Web | Consulta | Coordenador → **Pacientes**: 26 contas com situação, e-mail e estudos vinculados. |
| [Filtro de expiradas](pacientes-consulta-filtro-expiradas.png) | Web | Consulta | Situação da conta "Expiradas" → **Aplicar filtros**: contas com convite vencido e a ação **Arquivar conta expirada**. |
| [Participação ativa impede a desativação](pacientes-erro-desativar-participacao-ativa.png) | Web | Erro | **Desativar conta** de `participante@` → **Confirmar desativação**: a API recusa ("O paciente possui participação ativa…") e indica o estudo onde registrar a retirada; a conta fica inalterada. |
| [Conta arquivada](pacientes-sucesso-conta-arquivada.png) | Web | Sucesso | **Arquivar conta expirada** de `expirado@` → **Confirmar arquivamento**: "Conta arquivada com sucesso." |
| [Conta desativada](pacientes-sucesso-conta-desativada.png) | Web | Sucesso | Depois da retirada efetivada de `retirada@`: **Desativar conta** → **Confirmar desativação**. |
| [Filtro de desativadas](pacientes-consulta-filtro-desativadas.png) | Web | Consulta | Situação da conta "Desativadas": a conta de Paulo aparece desativada. |
| [Conta desativada no app](pacientes-app-erro-conta-desativada.png) | App (Expo web) | Erro | `retirada@` tenta entrar depois da desativação: mensagem genérica de credenciais inválidas, sem revelar que a conta existe. |

### RF15 — Histórico com o nome da atividade (regressão da T27.3)

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Histórico do participante](rf15-consulta-historico-participante-sprint4.png) | Web | Consulta | Recrutamento → estudo de diabetes → **Ver histórico** de Irene Gomes Vieira → **Ver detalhes e resultados**: resultados com os nomes "Hemoglobina glicada" e "Orientação nutricional", não "Atividade #N". |

### Navegação por perfil (telas simplificadas, T33)

| Evidência | Ambiente | Situação | Como reproduzir e resultado |
| --- | --- | --- | --- |
| [Início do coordenador](navegacao-coordenador-inicio.png) | Web | Consulta | `coordenador@`: menu com Visão geral, Estudos clínicos, Pacientes, Recrutamento, Visitas e Relatórios; painel com atalhos operacionais. |
| [Início do pesquisador](navegacao-pesquisador-inicio.png) | Web | Consulta | `pesquisador@`: entra em **Estudos clínicos**, com o menu do perfil. |
| [Início do administrador](navegacao-administrador-inicio.png) | Web | Consulta | `administrador@`: entra em **Usuários e acessos**; sem painel, pacientes nem relatórios. |
| [Pesquisador sem acesso a pacientes](navegacao-erro-pesquisador-sem-pacientes.png) | Web | Erro | `pesquisador@` abre `/pacientes` pelo endereço: "Acesso negado". |

### Aplicativo no emulador Android (Maestro na CI)

Capturas `takeScreenshot` da [execução 48566533079](https://github.com/livdenner/ClinicalStudyPB-project/actions/runs/48566533079) (commit `2ec5a09`, sem mudanças em `mobile/`, `backend/` e `compose.e2e.yaml` até `29238f9`), artefato `maestro-report`, sem edição.

| Evidência | RF | Fluxo | O que mostra |
| --- | --- | --- | --- |
| [Próximas visitas](rf18-app-emulador-proximas-visitas-sprint4.png) | RF18 | `login-proximas-visitas.yaml` | Aba **Próximas** com "Acompanhamento de 3 meses". |
| [Histórico de visitas](rf18-app-emulador-historico-visitas-sprint4.png) | RF18 | `login-proximas-visitas.yaml` | Aba **Histórico** com a avaliação inicial realizada. |
| [Detalhe da visita](rf19-app-emulador-detalhe-visita.png) | RF19 | `rf19-confirmar-presenca-reagendar.yaml` | Visita agendada com **Confirmar presença**. |
| [Presença confirmada](rf19-app-emulador-presenca-confirmada.png) | RF19 | `rf19-confirmar-presenca-reagendar.yaml` | "Presença confirmada em …". |
| [Confirmação do pedido](rf19-app-emulador-confirmar-pedido.png) | RF19 | `rf19-confirmar-presenca-reagendar.yaml` | Diálogo "Confirmar o pedido de reagendamento?", sem data sugerida. |
| [Pedido pendente](rf19-app-emulador-pedido-pendente.png) | RF19 | `rf19-confirmar-presenca-reagendar.yaml` | Quadro do pedido com selo Pendente e motivo. |
| [Destaques na lista](rf19-app-emulador-lista-destaques.png) | RF19 | `rf19-confirmar-presenca-reagendar.yaml` | Card com "Presença confirmada" e "Reagendamento em análise". |
| [Pedido pendente da carga](rf19-app-emulador-pedido-pendente-seed.png) | RF19 | `rf19-reagendamento-pendente.yaml` | Pedido da Marta com data sugerida de 12/01/2027. |
| [Estudo antes da retirada](rf20-app-emulador-detalhe-estudo.png) | RF17, RF20 | `rf20-solicitar-retirada.yaml` | Participação ativa e **Solicitar retirada do estudo**. |
| [Confirmação da retirada](rf20-app-emulador-confirmar-retirada.png) | RF20 | `rf20-solicitar-retirada.yaml` | Diálogo "Confirmar a solicitação de retirada?". |
| [Retirada em andamento](rf20-app-emulador-retirada-pendente.png) | RF20 | `rf20-solicitar-retirada.yaml` | Aviso de solicitação em andamento com o motivo; participação ainda ativa. |
| [Lista com a solicitação](rf20-app-emulador-lista-retirada-pendente.png) | RF20 | `rf20-solicitar-retirada.yaml` | Card com "Solicitação de retirada em andamento". |
| [Retirada pendente da carga](rf20-app-emulador-retirada-pendente-seed.png) | RF20 | `rf20-retirada-pendente.yaml` | Solicitação do Paulo de 03/12/2026. |

### Destaques

<img src="rf19-sucesso-reagendamento-aceito.png" alt="Reagendamento aceito na web" width="480"> <img src="rf21-consulta-painel-todos-estudos.png" alt="Painel de acompanhamento" width="480">

<img src="rf22-consulta-relatorio-estudo.png" alt="Relatório do estudo" width="480"> <img src="pacientes-erro-desativar-participacao-ativa.png" alt="Participação ativa impede a desativação" width="480">

<img src="rf19-app-sucesso-pedido-em-analise.png" alt="Pedido de reagendamento em análise no app" width="200"> <img src="rf19-app-consulta-reagendamento-aceito.png" alt="Reagendamento aceito no app" width="200"> <img src="rf20-app-erro-retirada-ja-solicitada.png" alt="Solicitação de retirada duplicada" width="200"> <img src="rf20-app-emulador-retirada-pendente.png" alt="Retirada em andamento no emulador" width="200">
