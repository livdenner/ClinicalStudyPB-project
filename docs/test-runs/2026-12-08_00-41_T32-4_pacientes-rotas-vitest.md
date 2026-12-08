# T32.4 — Pacientes e permissões de rota

- **Terminou em:** 2026-12-08 00:41 (America/Fortaleza)
- **Comando:** `npm run test -- src/pages/pacientes/listagem.test.tsx src/components/auth/ProtectedRoute.test.tsx --maxWorkers=1`
- HTTP simulado, sem banco/backend.

| Teste | Resultado | Observação |
|---|---|---|
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para ADMINISTRATOR sem consultar a API nem mostrar o menu` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para RESEARCHER sem consultar a API nem mostrar o menu` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: bloqueia /pacientes para PARTICIPANT sem consultar a API nem mostrar o menu` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) T32.4: coordenador acessa /pacientes e vê o menu dedicado` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) redireciona usuário não autenticado para /login ao acessar rota protegida` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) exibe apenas os itens de menu permitidos para o perfil RESEARCHER` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) exibe apenas os itens de menu permitidos para o perfil ADMINISTRATOR e bloqueia /estudos com 403` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) bloqueia acesso direto de RESEARCHER à rota /usuarios com página 403` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) bloqueia acesso direto de COORDINATOR a /usuarios sem consultar a API` | Passou |  |
| `Rotas protegidas e menu por perfil (T5.2) encaminha PARTICIPANT autenticado para tela 403 sem itens administrativos no menu` | Passou |  |
| `T32.4 — Gestão de pacientes 2.2: lista contas com os cinco estados canônicos e histórico de estudos, inclusive candidaturas canceladas` | Passou |  |
| `T32.4 — Gestão de pacientes 2.2: mostra carregamento e estado vazio sem ações` | Passou |  |
| `T32.4 — Gestão de pacientes 2.2: combina busca por nome/e-mail e situação no GET e limpa os filtros` | Passou |  |
| `T32.4 — Gestão de pacientes 2.2: ignora resposta antiga quando os filtros mudam durante a consulta` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3: só envia desativação após confirmar, impede envio duplo e recarrega preservando os filtros` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3: voltar da confirmação não altera a conta` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3: preserva erro de participação ativa e orienta retirada RF16 no estudo` | Passou |  |
| `T32.4 — Gestão de pacientes 2.4: oferece arquivamento apenas para EXPIRED e atualiza a conta pela resposta da API` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 409 (PATIENT_ALREADY_DEACTIVATED)` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3–2.4: Arquivar conta expirada mantém o modal e mostra literalmente o erro Confirmar arquivamento HTTP 409 (PATIENT_NOT_EXPIRED)` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 404 (NOT_FOUND)` | Passou |  |
| `T32.4 — Gestão de pacientes 2.3–2.4: Desativar conta mantém o modal e mostra literalmente o erro Confirmar desativação HTTP 500 (INTERNAL_ERROR)` | Passou |  |
| `T32.4 — Gestão de pacientes 2.2: mostra erro da consulta e permite tentar novamente` | Passou |  |
| **Total de testes: 23** | **Passaram: 23 (100.0%); falharam: 0 (0.0%)** | |
