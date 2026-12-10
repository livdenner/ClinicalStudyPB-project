import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsultaSolicitacoesRetirada } from "./ConsultaSolicitacoesRetirada";

afterEach(cleanup);

describe("Consulta de solicitações de retirada (T33.3)", () => {
    it("mantém a orientação e atualização sem card de alerta quando não há pendências", () => {
        render(
            <ConsultaSolicitacoesRetirada
                carregando={false}
                erro=""
                pendentes={0}
                onAtualizar={vi.fn()}
            />
        );

        const consulta = screen.getByLabelText("Consulta de solicitações de retirada");
        expect(consulta).toHaveTextContent("Nenhuma solicitação de retirada pendente.");
        expect(consulta).not.toHaveClass("rounded-xl");
        expect(screen.getByRole("button", { name: "Atualizar solicitações" })).toBeEnabled();
    });

    it("destaca pendências e preserva a ação de atualização", () => {
        const onAtualizar = vi.fn();
        render(
            <ConsultaSolicitacoesRetirada
                carregando={false}
                erro=""
                pendentes={2}
                onAtualizar={onAtualizar}
            />
        );

        const consulta = screen.getByLabelText("Consulta de solicitações de retirada");
        expect(consulta).toHaveClass("rounded-xl");
        expect(consulta).toHaveTextContent("2 solicitações de retirada aguardando efetivação.");
        fireEvent.click(screen.getByRole("button", { name: "Atualizar solicitações" }));
        expect(onAtualizar).toHaveBeenCalledOnce();
    });

    it("mantém a mensagem de erro acessível", () => {
        render(
            <ConsultaSolicitacoesRetirada
                carregando={false}
                erro="Falha ao consultar solicitações."
                pendentes={0}
                onAtualizar={vi.fn()}
            />
        );

        expect(screen.getByRole("alert")).toHaveTextContent("Falha ao consultar solicitações.");
    });
});
