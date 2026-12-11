import { describe, expect, it } from "vitest";
import { canRoleAccessPath, getDefaultRouteForRole, getNavigationItemsForRole } from "./navigation";
import type { UserRole } from "../types/auth";

const caminhosPorPerfil: Record<UserRole, string[]> = {
    ADMINISTRATOR: ["/usuarios"],
    RESEARCHER: ["/dashboard", "/estudos", "/recrutamento", "/visitas", "/relatorios"],
    COORDINATOR: [
        "/dashboard",
        "/estudos",
        "/pacientes",
        "/recrutamento",
        "/visitas",
        "/relatorios",
    ],
    PARTICIPANT: [],
};

describe("navegação por perfil web", () => {
    it.each(Object.entries(caminhosPorPerfil) as [UserRole, string[]][])(
        "%s recebe somente os itens permitidos",
        (perfil, caminhos) => {
            expect(getNavigationItemsForRole(perfil).map(({ path }) => path)).toEqual(caminhos);
        }
    );

    it.each([
        ["ADMINISTRATOR", "/usuarios"],
        ["RESEARCHER", "/estudos"],
        ["COORDINATOR", "/recrutamento"],
    ] as const)("rota inicial de %s é permitida ao perfil", (perfil, rota) => {
        expect(getDefaultRouteForRole(perfil)).toBe(rota);
        expect(canRoleAccessPath(perfil, rota)).toBe(true);
    });

    it("nega ao administrador dashboard e relatórios", () => {
        expect(canRoleAccessPath("ADMINISTRATOR", "/dashboard")).toBe(false);
        expect(canRoleAccessPath("ADMINISTRATOR", "/relatorios")).toBe(false);
    });
});
