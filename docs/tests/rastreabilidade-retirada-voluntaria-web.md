# Rastreabilidade — retirada voluntária na Web (T29.6 / RF20)

Autora: Lívia.

Os testes de componente simulam a consulta de solicitações e as respostas HTTP do RF16. Não precisam de banco ou backend. As suítes existentes de retirada, consentimento e recrutamento foram preservadas e adaptadas à nova consulta.

| Regra                                                        | Arquivo em `web/src/`                             | Cenário acrescentado                                                  |
| ------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------- |
| Consulta por estudo, autenticação e cancelamento da consulta | `services/solicitacoes-retirada.test.ts`          | GET com JWT e AbortSignal na rota RF20                                |
| Erro da API preservado                                       | `services/solicitacoes-retirada.test.ts`          | Mensagem e status 404 propagados                                      |
| Efetivação pelo modal RF16                                   | `components/estudos/ParticipantesEstudo.test.tsx` | Data, motivo preenchido, um único POST e conclusão retornada pela API |
| Pesquisador somente consulta                                 | `components/estudos/ParticipantesEstudo.test.tsx` | Indicativo visível sem efetivação ou recusa                           |
| Motivo opcional na solicitação e obrigatório no RF16         | `components/estudos/ParticipantesEstudo.test.tsx` | Pedido sem motivo abre campo vazio e bloqueia envio sem justificativa |
| Recuperação após falha                                       | `components/estudos/ParticipantesEstudo.test.tsx` | Erro literal, participantes preservados e nova consulta               |
| Isolamento entre estudos                                     | `components/estudos/ParticipantesEstudo.test.tsx` | Pedido de outro estudo não é associado ao participante                |
| Recrutamento e vagas                                         | `pages/recrutamento/recrutamento.test.tsx`        | Pedido destacado, conclusão, remoção de Agendar e vaga ainda ocupada  |

O cancelamento transacional das visitas e a conclusão atômica da solicitação são responsabilidades do backend RF16/RF20. Os mocks de componente não comprovam esses efeitos no banco; a demonstração integrada deve usar um pedido criado no aplicativo e conferir as visitas após a efetivação.

## Validação pendente

Os testes, o lint e o build desta entrega ainda não foram executados. Não há resultado ou percentual de cobertura declarado para a T29.6.

Na pasta `web/` do worktree T29.6:

```powershell
npm ci
npm run test:coverage -- --maxWorkers=2
npm run lint
npm run build
```

Registrar cada execução de testes conforme `docs/test-runs/README.md` antes de substituir os relatórios gerados.
