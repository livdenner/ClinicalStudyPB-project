# Rastreabilidade — retirada voluntária na Web (T29.6 e T29.7 / RF20)

Autora: Lívia.

A T29.6 implementa o atendimento das solicitações; a T29.7 organiza e amplia seus testes dedicados. Os casos RF20 antes presentes nas suítes gerais foram movidos para arquivos `.rf20.test.tsx`, preservando a cobertura existente do RF16. `ModalRegistrarRetirada.test.tsx` permanece sem alterações.

## Cenários RF20

| Regra                          | Arquivo em `web/src/`                                  | Verificação                                                                                                                             |
| ------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Lista pendente, data e motivo  | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Pedidos do app aparecem associados ao participante correto                                                                              |
| Efetivação pelo RF16           | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Modal preenchido, um POST e conclusão confirmada pela API em tabela e cards                                                             |
| Pesquisador somente consulta   | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Indicativo e motivo visíveis, sem efetivação nem recusa                                                                                 |
| Solicitação sem motivo         | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | RF16 exige justificativa antes do envio                                                                                                 |
| Estado vazio                   | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Nenhum pedido pendente com ou sem participantes; retirada manual RF16 preservada                                                        |
| Consulta em andamento          | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Carregamento visível e ação bloqueada antes da resposta                                                                                 |
| Estados do servidor            | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | PENDING, COMPLETED e CANCELLED distintos; contagem apenas dos pendentes                                                                 |
| Isolamento de estudo           | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Pedido de outro estudo não é associado ao participante                                                                                  |
| Falha na consulta              | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Erro 500 literal, participantes preservados e atualização recuperável                                                                   |
| Conflitos na efetivação        | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | 409 PARTICIPANT_ALREADY_WITHDRAWN e STUDY_READ_ONLY mantêm modal, motivo e estado anterior, sem falso sucesso                           |
| Falha e nova tentativa         | `components/estudos/ParticipantesEstudo.rf20.test.tsx` | Erro 500 não conclui o pedido; motivo editável e novo envio bem-sucedido                                                                |
| Recrutamento e vagas           | `pages/recrutamento/recrutamento.rf20.test.tsx`        | HTTP simulado por rota; GET de solicitações é repetido após o POST; Agendar desaparece, Ver visitas permanece e a vaga continua ocupada |
| Resposta canônica              | `hooks/useSolicitacoesRetirada.test.tsx`               | Atualização aguarda resposta do servidor sem antecipar COMPLETED                                                                        |
| Isolamento e ciclo da consulta | `hooks/useSolicitacoesRetirada.test.tsx`               | Sem consulta sem estudo; troca de estudo/sessão e saída da tela abortam a consulta; resposta antiga é ignorada                          |
| Transporte HTTP                | `services/solicitacoes-retirada.test.ts`               | Rota RF20 com JWT e AbortSignal; mensagem/status 404 preservados                                                                        |

A suíte dedicada acrescenta cenários aos testes migrados, sem duplicá-los nas suítes gerais. Os testes RF16 de validação do motivo, confirmação, permissões e retirada manual permanecem nos arquivos originais.

## Isolamento e execução

Toda interação HTTP é simulada. Fixtures são fictícias e usam datas fixas. Promessas controladas e as esperas do Testing Library sincronizam as respostas; os casos não dependem de pausas fixas, banco, backend ou Docker. A ausência de flutuação e a cobertura devem ser conferidas nas execuções locais e na CI.

O cancelamento transacional das visitas e a conclusão atômica da solicitação são responsabilidades do backend RF16/RF20. Os testes de componente não comprovam esses efeitos no banco.

## Validação da T29.7

Execução local confirmada pelo relatório Vitest: **535/535 testes aprovados**, incluindo os 20 cenários das suítes RF20 e os 11 testes originais de `ModalRegistrarRetirada.test.tsx`. Cobertura global de linhas: **89,86%**. Os componentes `AcaoRegistrarRetirada.tsx`, `ConsultaSolicitacoesRetirada.tsx` e `IndicadorSolicitacaoRetirada.tsx` atingiram **100% em todos os indicadores**. Os limites de cobertura existentes no Vitest foram preservados.

A autora informou a execução de lint e build; suas saídas não são registradas no JSON do Vitest. Conferir ausência de erros nesses comandos antes de abrir a PR.

Registro dos testes: [execução de 03/12/2026 00:08](../test-runs/2026-12-03_00-08_T29-6_T29-7_web-vitest.md).

Na pasta `web/` do worktree T29.6, na branch `feat/web-withdrawal-requests-t29-6`:

```powershell
npm ci
npm run test:coverage -- --maxWorkers=2
npm run lint
npm run build
```

Conferir a suíte completa, incluindo `ModalRegistrarRetirada.test.tsx`, e os limites de cobertura. Registrar cada execução conforme `docs/test-runs/README.md`, antes de substituir os relatórios gerados em `web/test-reports/vitest.json` e `web/coverage/coverage-summary.json`.
