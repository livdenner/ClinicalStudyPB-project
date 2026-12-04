# Histórico do participante — nome das atividades (T27.3 / RF15)

Autora: Lívia.

O OpenAPI define `activityName` como campo obrigatório de `ActivityResult`. A Web usa esse nome em cada resultado do histórico; o fallback `Atividade #id` só é usado em respostas legadas nas quais o campo esteja ausente ou nulo.

## Rastreabilidade

Suíte: `web/src/components/estudos/HistoricoParticipante.test.tsx`.

| Regra                            | Verificação                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Nome da API em cada resultado    | Aferição de pressão arterial e Orientação de saúde aparecem junto dos respectivos valores, sem rótulos por identificador |
| Nome ausente em resposta legada  | O primeiro resultado recebe Atividade #10; o segundo mantém o nome fornecido pela API                                    |
| Nome nulo em resposta legada     | Mesmo comportamento seguro, sem alterar o tipo obrigatório do contrato atual                                             |
| Ordem cronológica e apresentação | Testes existentes de ordem da API, datas, desfechos, detalhes e retirada preservados                                     |

As fixtures de `FormularioResultadoAtividade.test.tsx` e `ModalResultadosVisita.test.tsx` também passam a incluir o nome obrigatório. Os mocks permanecem isolados de backend e banco. Layout e cores semânticas do histórico foram preservados.

## Validação

Execução Vitest confirmada: **538/538 testes aprovados**, incluindo os 11 casos do histórico. `HistoricoParticipante.tsx` atingiu **100% de linhas, statements e funções** e **90% de branches**. A cobertura global de linhas foi **89,86%**.

Registro: [execução de 04/12/2026 01:15](../test-runs/2026-12-04_01-15_T27-3_web-vitest.md).

Conferência adicional: `npm run lint` e `npm run build` concluíram com código 0. O lint não apresentou avisos. O build mantém o aviso já existente no projeto sobre bundle JavaScript maior que 500 kB; não houve erro de TypeScript ou de geração da aplicação. A condição literal de build sem alertas permanece limitada por esse aviso global de tamanho.

Comandos de validação na pasta `web/` do worktree T27.3:

```powershell
npm ci
npm run test:coverage -- --maxWorkers=2
npm run lint
npm run build
```

Registrar novas execuções conforme `docs/test-runs/README.md` antes de substituir os relatórios gerados.
