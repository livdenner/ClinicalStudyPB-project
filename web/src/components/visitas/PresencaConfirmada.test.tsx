import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { PresencaConfirmada } from "./PresencaConfirmada";

afterEach(cleanup);

/** A presença reflete o instante da API, sem depender do fuso do dispositivo. @author Lívia */
it("RF19 / T28.7: badge mostra confirmação com data e hora de Fortaleza", () => {
    render(<PresencaConfirmada confirmadaEm="2027-01-16T01:10:00Z" />);
    expect(screen.getByText("Presença confirmada")).toBeVisible();
    expect(screen.getByText("15/01/2027, 22:10 (Fortaleza)")).toHaveAttribute(
        "datetime",
        "2027-01-16T01:10:00Z"
    );
});

it("RF19 / T28.7: não exibe badge nem horário sem confirmação retornada pela API", () => {
    const { container } = render(<PresencaConfirmada />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Presença confirmada")).not.toBeInTheDocument();
});

it("RF19 / T28.7: nova resposta da API atualiza o badge sem manter confirmação anterior", () => {
    const { rerender } = render(<PresencaConfirmada confirmadaEm="2027-01-15T12:00:00Z" />);
    expect(screen.getByText("15/01/2027, 09:00 (Fortaleza)")).toBeVisible();
    rerender(<PresencaConfirmada confirmadaEm="2027-01-17T13:30:00Z" />);
    expect(screen.queryByText("15/01/2027, 09:00 (Fortaleza)")).not.toBeInTheDocument();
    expect(screen.getByText("17/01/2027, 10:30 (Fortaleza)")).toBeVisible();
    rerender(<PresencaConfirmada />);
    expect(screen.queryByText("Presença confirmada")).not.toBeInTheDocument();
});
