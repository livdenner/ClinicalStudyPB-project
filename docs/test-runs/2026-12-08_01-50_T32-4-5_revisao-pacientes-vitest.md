# T32.4 / T32.5 — Revisão de cards e feedback

- **Terminou em:** 2026-12-08 01:50 (America/Fortaleza)
- **Comando:** `npm run test -- src/pages/pacientes/listagem.test.tsx src/components/auth/ProtectedRoute.test.tsx --maxWorkers=1`
- **Escopo:** 34 testes de pacientes e 10 testes de rotas; cinco regressões novas para rodapé sem conteúdo e limpeza do feedback anterior.
- HTTP simulado, sem banco/backend. Esta é uma rodada focada, sem nova medição de cobertura global.
- Avisos conhecidos de PressResponder/HeroUI apareceram; nenhum teste falhou.

| Teste | Resultado | Observação |
|---|---|---|
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para ADMINISTRATOR sem consultar a API nem mostrar o menu` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para RESEARCHER sem consultar a API nem mostrar o menu` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para PARTICIPANT sem consultar a API nem mostrar o menu` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: coordenador acessa /pacientes e vê o menu dedicado` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) redireciona usuário não autenticado para /login ao acessar rota protegida` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) exibe apenas os itens de menu permitidos para o perfil RESEARCHER` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) exibe apenas os itens de menu permitidos para o perfil ADMINISTRATOR e bloqueia /estudos com 403` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) bloqueia acesso direto de RESEARCHER à rota /usuarios com página 403` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) bloqueia acesso direto de COORDINATOR a /usuarios sem consultar a API` | Passou | |
| `Rotas protegidas e menu por perfil (T5.2) encaminha PARTICIPANT autenticado para tela 403 sem itens administrativos no menu` | Passou | |
| `T32.4 — Gestão de pacientes 2.2: lista contas com os cinco estados canônicos e histórico de estudos, inclusive candidaturas canceladas` | Passou | |
| `T32.4 — Gestão de pacientes 2.2: mostra carregamento e estado vazio sem ações` | Passou | |
| `T32.4 — Gestão de pacientes 2.2: combina busca por nome/e-mail e situação no GET e limpa os filtros` | Passou | |
| `T32.4 — Gestão de pacientes 2.2: ignora resposta antiga quando os filtros mudam durante a consulta` | Passou | |
| `T32.4 — Gestão de pacientes 2.3: só envia desativação após confirmar, impede envio duplo e recarrega preservando os filtros` | Passou | |
| `T32.4 — Gestão de pacientes 2.3: voltar da confirmação não altera a conta` | Passou | |
| `T32.4 — Gestão de pacientes 2.3: preserva erro de participação ativa e orienta retirada RF16 no estudo` | Passou | |
| `T32.4 — Gestão de pacientes 2.4: oferece arquivamento apenas para EXPIRED e atualiza a conta pela resposta da API` | Passou | |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 409 (PATIENT_ALREADY_DEACTIVATED)` | Passou | |
| `T32.4 — Gestão de pacientes 2.3–2.4: Arquivar conta expirada mantém o modal e mostra literalmente o erro Confirmar arquivamento HTTP 409 (PATIENT_NOT_EXPIRED)` | Passou | |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 404 (NOT_FOUND)` | Passou | |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 500 (INTERNAL_ERROR)` | Passou | |
| `T32.4 — Gestão de pacientes 2.2: mostra erro da consulta e permite tentar novamente` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro  (Todas) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro ACTIVE (Ativas) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro PENDING_ACTIVATION (Aguardando ativação) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro EXPIRED (Expiradas) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro ARCHIVED (Arquivadas) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: filtro DEACTIVATED (Desativadas) consulta a API e mostra somente a lista retornada` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: busca por nome envia o texto sem espaços externos e atualiza os resultados` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: busca por e-mail envia o texto sem espaços externos e atualiza os resultados` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.2: busca sem resultados remove os cards anteriores e mostra o estado vazio` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3–2.4: estado ACTIVE (Ativas) oferece somente as ações aplicáveis` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3–2.4: estado PENDING_ACTIVATION (Aguardando ativação) oferece somente as ações aplicáveis` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3–2.4: estado EXPIRED (Expiradas) oferece somente as ações aplicáveis` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3–2.4: estado ARCHIVED (Arquivadas) oferece somente as ações aplicáveis` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3–2.4: estado DEACTIVATED (Desativadas) oferece somente as ações aplicáveis` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.3: desativação bem-sucedida atualiza o selo e preserva os vínculos sem nova ação de desativar` | Passou | |
| `T32.5 — Filtros e ciclo de vida da conta do paciente 2.4: arquivar remove a conta da consulta de expiradas e mantém o filtro EXPIRED` | Passou | |
| `T32.4 / T32.5 — Revisão dos cards e do feedback omite o rodapé de conta desativada sem aviso e preserva o rodapé com ações` | Passou | |
| `T32.4 / T32.5 — Revisão dos cards e do feedback Aplicar filtros limpa o sucesso anterior imediatamente, mesmo com a consulta pendente` | Passou | |
| `T32.4 / T32.5 — Revisão dos cards e do feedback Limpar filtros limpa o sucesso anterior imediatamente, mesmo com a consulta pendente` | Passou | |
| `T32.4 / T32.5 — Revisão dos cards e do feedback Atualizar lista limpa o sucesso anterior imediatamente, mesmo com a consulta pendente` | Passou | |
| `T32.4 / T32.5 — Revisão dos cards e do feedback abrir outro modal limpa o sucesso anterior e mantém apenas o erro da nova operação` | Passou | |
| **Total de testes: 44** | **Passaram: 44 (100,0%); falharam: 0 (0,0%)** | |
