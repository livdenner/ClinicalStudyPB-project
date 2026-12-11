import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { App } from "../../main";
import { saveStoredSession } from "../../services/auth";
import type { UserRole } from "../../types/auth";

function seedSession(role: UserRole, name = "Usuário Teste") {
    saveStoredSession({
        accessToken: `jwt-${role.toLowerCase()}`,
        tokenType: "Bearer",
        expiresIn: 3600,
        user: {
            id: 10,
            name,
            email: `${role.toLowerCase()}@clinicalstudypb.test`,
            role,
            active: true,
        },
    });
}

function renderApp(initialRoute: string) {
    return render(
        <AuthProvider>
            <MemoryRouter initialEntries={[initialRoute]}>
                <App />
            </MemoryRouter>
        </AuthProvider>
    );
}

describe("Rotas protegidas e menu por perfil (T5.2)", () => {
    it.each<UserRole>(["ADMINISTRATOR", "RESEARCHER", "PARTICIPANT"])(
        "T32.4: bloqueia /pacientes para %s sem consultar a API nem mostrar o menu",
        async (role) => {
            const fetch = vi.spyOn(globalThis, "fetch");
            seedSession(role);
            renderApp("/pacientes");
            expect(
                await screen.findByRole("heading", { name: /acesso negado/i })
            ).toBeInTheDocument();
            expect(screen.queryByRole("link", { name: "Pacientes" })).not.toBeInTheDocument();
            expect(fetch).not.toHaveBeenCalled();
        }
    );

    it("T33.3: coordenador acessa /pacientes e vê todos os itens permitidos no menu", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("[]", { status: 200 }));
        seedSession("COORDINATOR");
        renderApp("/pacientes");
        expect(await screen.findByRole("heading", { name: "Pacientes" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Pacientes" })).toHaveAttribute(
            "href",
            "/pacientes"
        );
        const nav = screen.getByRole("navigation", { name: /navegação principal/i });
        for (const label of [
            "Visão geral",
            "Estudos clínicos",
            "Recrutamento",
            "Visitas",
            "Relatórios",
        ]) {
            expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
        }
        expect(within(nav).getByRole("link", { name: "Pacientes" })).toBeInTheDocument();
        expect(
            within(nav).queryByRole("link", { name: "Usuários e acessos" })
        ).not.toBeInTheDocument();
        await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.");
    });

    beforeEach(() => {
        window.localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        window.localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    it("redireciona usuário não autenticado para /login ao acessar rota protegida", async () => {
        renderApp("/estudos");

        expect(
            await screen.findByRole("heading", { name: /acesso ao sistema/i })
        ).toBeInTheDocument();
    });

    it("T33.3: pesquisador vê todos os itens permitidos e não vê Usuários ou Pacientes", async () => {
        seedSession("RESEARCHER", "Pesquisador Demo");
        renderApp("/estudos");

        expect(
            await screen.findByRole("heading", { name: /estudos clínicos/i })
        ).toBeInTheDocument();

        const nav = screen.getByRole("navigation", {
            name: /navegação principal/i,
        });

        expect(within(nav).getByRole("link", { name: /estudos clínicos/i })).toBeInTheDocument();
        expect(within(nav).getByRole("link", { name: /visão geral/i })).toBeInTheDocument();
        for (const label of ["Recrutamento", "Visitas", "Relatórios"]) {
            expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
        }
        expect(within(nav).queryByRole("link", { name: "Pacientes" })).not.toBeInTheDocument();

        expect(
            within(nav).queryByRole("link", { name: /usuários e acessos/i })
        ).not.toBeInTheDocument();
    });

    it("T33.3: administrador vê Usuários e não vê rotas de pesquisador ou coordenador", async () => {
        seedSession("ADMINISTRATOR", "Administrador Demo");
        renderApp("/estudos");

        expect(await screen.findByRole("heading", { name: /acesso negado/i })).toBeInTheDocument();

        expect(screen.getByText("403")).toBeInTheDocument();

        const nav = screen.getByRole("navigation", {
            name: /navegação principal/i,
        });

        expect(within(nav).getByRole("link", { name: /usuários e acessos/i })).toBeInTheDocument();

        expect(
            within(nav).queryByRole("link", { name: /estudos clínicos/i })
        ).not.toBeInTheDocument();
        for (const label of ["Visão geral", "Relatórios", "Pacientes"]) {
            expect(within(nav).queryByRole("link", { name: label })).not.toBeInTheDocument();
        }
    });

    it.each(["/dashboard", "/relatorios"])(
        "bloqueia %s para ADMINISTRATOR e oculta os atalhos sem consultar a API",
        async (path) => {
            const http = vi
                .spyOn(globalThis, "fetch")
                .mockRejectedValue(new Error("HTTP não esperado"));
            seedSession("ADMINISTRATOR");
            renderApp(path);

            expect(
                await screen.findByRole("heading", { name: /acesso negado/i })
            ).toBeInTheDocument();
            const nav = screen.getByRole("navigation", { name: /navegação principal/i });
            expect(
                within(nav).queryByRole("link", { name: "Visão geral" })
            ).not.toBeInTheDocument();
            expect(within(nav).queryByRole("link", { name: "Relatórios" })).not.toBeInTheDocument();
            expect(http).not.toHaveBeenCalled();
        }
    );

    it("bloqueia acesso direto de ADMINISTRATOR a /relatorios sem consultar a API", async () => {
        const fetchSpy = vi.spyOn(globalThis, "fetch");
        seedSession("ADMINISTRATOR", "Administrador Demo");
        renderApp("/relatorios");

        expect(await screen.findByRole("heading", { name: /acesso negado/i })).toBeInTheDocument();
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("bloqueia acesso direto de RESEARCHER à rota /usuarios com página 403", async () => {
        seedSession("RESEARCHER", "Pesquisador Demo");
        renderApp("/usuarios");

        expect(await screen.findByRole("heading", { name: /acesso negado/i })).toBeInTheDocument();

        expect(
            screen.getByText(
                /seu perfil \(pesquisador\) não possui permissão para acessar esta área/i
            )
        ).toBeInTheDocument();
    });

    it.each(["/usuarios"])(
        "bloqueia acesso direto de COORDINATOR a %s sem consultar a API",
        async (path) => {
            const fetchSpy = vi.spyOn(globalThis, "fetch");

            seedSession("COORDINATOR", "Coordenador Demo");
            renderApp(path);

            expect(
                await screen.findByRole("heading", { name: /acesso negado/i })
            ).toBeInTheDocument();

            expect(screen.getByText("403")).toBeInTheDocument();

            const nav = screen.getByRole("navigation", {
                name: /navegação principal/i,
            });

            expect(within(nav).getByRole("link", { name: /recrutamento/i })).toBeInTheDocument();

            expect(
                within(nav).queryByRole("link", { name: /usuários e acessos/i })
            ).not.toBeInTheDocument();

            expect(
                within(nav).getByRole("link", { name: /estudos clínicos/i })
            ).toBeInTheDocument();

            expect(fetchSpy).not.toHaveBeenCalled();
        }
    );

    it("encaminha PARTICIPANT autenticado para tela 403 sem itens administrativos no menu", async () => {
        seedSession("PARTICIPANT", "Participante Demo");
        renderApp("/");

        expect(await screen.findByRole("heading", { name: /acesso negado/i })).toBeInTheDocument();

        const nav = screen.getByRole("navigation", {
            name: /navegação principal/i,
        });

        expect(within(nav).queryAllByRole("link")).toHaveLength(0);
    });
});
