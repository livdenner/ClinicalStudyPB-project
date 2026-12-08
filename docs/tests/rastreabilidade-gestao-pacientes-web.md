# Gestão de pacientes na Web — T32.4 e T32.5

Autora: Lívia.

## Contrato e implementação

- Predecessoras integradas: T32.1 (PR #131) e T32.2 (PR #144).
- Rota `/pacientes`, menu e consultas exclusivos de COORDINATOR.
- `GET /api/patients`, com `search` (até 120 caracteres) e `status` opcionais.
- `POST /api/patients/{userId}/deactivate`, sem corpo.
- `POST /api/patients/{userId}/archive-expired`, sem corpo.
- Estados canônicos da API: ACTIVE, PENDING_ACTIVATION, EXPIRED, ARCHIVED, DEACTIVATED.
- Histórico inclui candidaturas CANCELLED e participações ACTIVE/WITHDRAWN.
- Nenhum dado é excluído fisicamente. Não há criação ou edição de pacientes via `/api/users`.

## Rastreabilidade dos testes de componente

HTTP simulado; fixtures fictícias, sem banco ou backend para o Vitest.

| Regra | Suíte / cenário |
|---|---|
| 2.2 — lista, cinco estados e estudos, incluindo candidaturas canceladas | `pages/pacientes/listagem.test.tsx`: lista contas com os cinco estados canônicos |
| 2.2 — carregamento e lista vazia | mesma suíte: mostra carregamento e estado vazio |
| 2.2 — busca, situação, limite de busca e limpeza | mesma suíte: combina busca por nome/e-mail e situação no GET |
| 2.2 — resposta antiga não substitui a consulta atual | mesma suíte: ignora resposta antiga quando os filtros mudam |
| 2.3 — confirmação, envio único e atualização com filtros preservados | mesma suíte: só envia desativação após confirmar |
| 2.3 — fechar confirmação não altera a conta | mesma suíte: voltar da confirmação não altera a conta |
| 2.3 — bloqueio com participação ativa e orientação para RF16 | mesma suíte: preserva erro de participação ativa |
| 2.4 — somente EXPIRED permite arquivamento; lista atualizada após sucesso | mesma suíte: oferece arquivamento apenas para EXPIRED |
| 2.3/2.4 — mensagens literais, modal mantido em erro e ausência de falso sucesso | mesma suíte: parametrizados PATIENT_ALREADY_DEACTIVATED, PATIENT_NOT_EXPIRED, 404 e 500 |
| 2.2 — falha de consulta e nova tentativa | mesma suíte: mostra erro da consulta e permite tentar novamente |
| Exclusividade da rota e do menu, sem consulta indevida à API | `components/auth/ProtectedRoute.test.tsx`: T32.4 com ADMINISTRATOR, RESEARCHER, PARTICIPANT e COORDINATOR |

### Complementos dedicados da T32.5

Na mesma `pages/pacientes/listagem.test.tsx`, o grupo **T32.5 — Filtros e ciclo de
vida da conta do paciente** preserva os testes anteriores e acrescenta:

| Regra | Cenário |
|---|---|
| 2.2 — filtros por estado | Seis casos: Todas, Ativas, Aguardando ativação, Expiradas, Arquivadas e Desativadas; validam o parâmetro enviado e a substituição da lista pelo retorno simulado da API |
| 2.2 — busca textual | Dois casos separados para nome e e-mail, normalização de espaços externos, parâmetro `search` e atualização dos cards |
| 2.2 — nenhum resultado | Busca sem correspondência mostra estado vazio e remove dados/ações da consulta anterior |
| 2.3/2.4 — ações aplicáveis | Cinco estados: arquivar apenas EXPIRED; desativar não aparece em DEACTIVATED, mas permanece disponível para ARCHIVED conforme o contrato |
| 2.3 — sucesso da desativação | Mostra DEACTIVATED com nome, e-mail e vínculos preservados, sem nova ação de desativar |
| 2.4 — sucesso com filtro | Arquivar em EXPIRED consulta novamente com o mesmo filtro e remove a conta da lista de expiradas |

Os complementos não implementam filtragem de negócio no cliente: os mocks
representam respostas do servidor e os testes verificam os parâmetros do GET e
o que a interface exibe. O cenário de bloqueio 409 por participação ativa continua
na suíte existente, com a mensagem literal e a orientação para RF16.

## Comandos de validação

Na pasta `web`:

```powershell
npm ci
npm run test -- src/pages/pacientes/listagem.test.tsx src/components/auth/ProtectedRoute.test.tsx --maxWorkers=1
npm run test:coverage -- --maxWorkers=1
npm run lint
npm run build
```

Registrar cada execução de testes em `docs/test-runs/`, conforme as regras dessa pasta.

## Resultados locais da T32.4 — 08/12/2026

- Rodada focada: [23/23 testes de pacientes e rotas](../test-runs/2026-12-08_00-41_T32-4_pacientes-rotas-vitest.md).
- Rodada completa: [552/552 testes em 52 arquivos](../test-runs/2026-12-08_00-53_T32-4_web-vitest-coverage.md).
- Foram acrescentados 17 cenários: 13 de pacientes e 4 de acesso/rota/menu.
- Cobertura de linhas: Web 90,1%; lista de pacientes 100%; modal 95,23%; página 97,29%; serviço 100%.
- Prettier dos arquivos alterados, ESLint e TypeScript/build passaram. O build
  conserva o aviso de bundle maior que 500 kB; o Vitest emite avisos de HeroUI/React.
- Docker Desktop não estava ativo e o backend não respondeu em `localhost:8080`.
  A validação manual abaixo não foi executada.

## Resultados locais da T32.5 — 08/12/2026

- Rodada focada: [39/39 testes de pacientes e rotas](../test-runs/2026-12-08_01-15_T32-5_pacientes-rotas-vitest.md).
- Rodada completa: [568/568 testes em 52 arquivos](../test-runs/2026-12-08_01-23_T32-5_web-vitest-coverage.md).
- Os 16 casos novos complementam os anteriores: são 29 testes da tela de pacientes, além das verificações de rota e menu.
- Cobertura global de linhas mantida em 90.1%. Lista de pacientes 100%, modal 95,23%, página 97,29% e serviço 100%.
- Formatação, ESLint e TypeScript/build passaram. A CI será conferida após publicar a PR.
- Esta task complementou testes e documentação na mesma branch da T32.4; a validação manual da funcionalidade com a API real continua pendente.

## Revisão de cards e feedback — 08/12/2026

- Contas DEACTIVATED sem aviso de participação ativa passam `acoes=undefined` ao
  CardPadrao, evitando rodapé e borda sem conteúdo. Os cards com ações ou aviso
  mantêm o rodapé.
- O sucesso anterior é limpo ao aplicar/limpar filtros, atualizar a lista
  manualmente, tentar novamente uma consulta ou abrir outro modal. A atualização
  automática após desativação/arquivamento preserva a mensagem da operação atual.
- Cinco regressões acrescentadas: ausência de rodapé vazio; limpeza imediata ao
  aplicar filtros, limpar filtros e atualizar a lista, mesmo com HTTP pendente;
  abertura de outro modal seguida de erro sem manter sucesso antigo.
- [44/44 testes focados aprovados](../test-runs/2026-12-08_01-50_T32-4-5_revisao-pacientes-vitest.md):
  34 da tela e 10 de permissões de rota. HTTP simulado.
- Prettier, ESLint e TypeScript/build passaram. O build conserva o aviso de tamanho
  de bundle. Não houve nova rodada completa nem nova medição de cobertura nesta revisão.

## Validação manual contra a API real — pendente

Os testes simulados não comprovam a integração real. Com banco, backend e Web ativos:

1. Autenticar como COORDINATOR e abrir `/pacientes`. Conferir contas PARTICIPANT,
   seus vínculos e os cinco filtros contra os dados disponíveis.
2. Buscar por parte do nome e do e-mail, combinar com a situação e limpar os filtros.
3. Desativar uma conta sem participação ativa após confirmação. Conferir feedback,
   estado DEACTIVATED e histórico preservado, sem recarregar a página.
4. Tentar desativar uma conta com participação ACTIVE. Conferir o erro 409 original
   e a orientação para abrir o estudo e efetivar retirada via RF16. Não deve ocorrer
   desativação nem retirada automática pela tela de pacientes.
5. Arquivar conta nunca ativada em EXPIRED. Conferir ARCHIVED, preservação de
   vínculos e desaparecimento da conta se o filtro EXPIRED estiver aplicado.
6. Conferir conflitos de conta já desativada ou que deixou de estar EXPIRED em outra
   sessão; a API deve decidir e a Web deve manter a mensagem no modal.
7. Acessar `/pacientes` como ADMINISTRATOR, RESEARCHER e PARTICIPANT. Conferir
   acesso negado e ausência do item no menu.

Não publicar credenciais, tokens ou dados de pacientes reais nas evidências.
