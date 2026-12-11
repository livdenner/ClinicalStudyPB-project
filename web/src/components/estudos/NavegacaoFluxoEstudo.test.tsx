import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { NavegacaoFluxoEstudo } from "./NavegacaoFluxoEstudo";

describe("Navegação contextual do estudo (T33.3)", () => {
    it("preserva os atalhos do fluxo de estudo, recrutamento, participantes e visitas", () => {
        render(
            <MemoryRouter>
                <NavegacaoFluxoEstudo
                    studyId={10}
                    studyTitle="Estudo de demonstração"
                    etapa="recrutamento"
                    mostrarParticipantes
                />
            </MemoryRouter>
        );

        const nav = screen.getByRole("navigation", {
            name: "Atalhos do estudo Estudo de demonstração",
        });
        expect(within(nav).getByRole("link", { name: "Estudos" })).toHaveAttribute(
            "href",
            "/estudos"
        );
        expect(within(nav).getByRole("link", { name: "Estudo" })).toHaveAttribute(
            "href",
            "/estudos/10"
        );
        expect(within(nav).getByRole("link", { name: "Participantes" })).toHaveAttribute(
            "href",
            "#participantes-do-estudo"
        );
        expect(within(nav).getByRole("link", { name: "Visitas" })).toHaveAttribute(
            "href",
            "/visitas?studyId=10"
        );
        expect(within(nav).getByText("Recrutamento")).toHaveAttribute("aria-current", "page");
    });

    it("mantém painel e relatório disponíveis no menu contextual", () => {
        render(
            <MemoryRouter>
                <NavegacaoFluxoEstudo
                    studyId={12}
                    studyTitle="Estudo de acompanhamento"
                    etapa="visitas"
                />
            </MemoryRouter>
        );

        const nav = screen.getByRole("navigation", {
            name: "Atalhos do estudo Estudo de acompanhamento",
        });
        fireEvent.click(within(nav).getByText("Painel e relatório"));
        expect(within(nav).getByRole("link", { name: "Painel" })).toHaveAttribute(
            "href",
            "/dashboard"
        );
        expect(within(nav).getByRole("link", { name: "Relatórios" })).toHaveAttribute(
            "href",
            "/relatorios"
        );
    });
});
