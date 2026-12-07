import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { VisitasPage } from "./visitas";
import {
    estudoAgendamento,
    participanteAgendamento,
    respostaHttp,
    simularHttp,
} from "../../test/fixtures/agendamento";
import { renderFluxo } from "../../test/fixtures/fluxos-web";
import {
    pedidoReagendamento,
    reagendamentoAceito,
    reagendamentoRecusado,
    visitaConfirmada,
} from "../../test/fixtures/reagendamento";

const pedidos = "/api/studies/10/reschedule-requests";
const decisao = `${pedidos}/7/decision`;

beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-16T12:00:00Z"));
});
afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
});

function rotas() {
    return {
        "GET /api/studies": respostaHttp([estudoAgendamento]),
        "GET /api/studies/10/participants": respostaHttp([participanteAgendamento]),
        "GET /api/studies/10/visits": respostaHttp([visitaConfirmada]),
        [`GET ${pedidos}?status=PENDING`]: respostaHttp([pedidoReagendamento]),
    };
}

async function abrir(acao: "Aceitar" | "Recusar") {
    const botao = await screen.findByRole("button", {
        name: new RegExp(`^${acao} reagendamento:`),
    });
    await waitFor(() => expect(botao).toBeEnabled());
    fireEvent.click(botao);
    return screen.findByRole("dialog", { name: `${acao} reagendamento` });
}

/** Serviços reais sobre HTTP simulado, sem depender da ordem das consultas. @author Lívia */
it("RF19 / T28.6: aceite usa a versão do pedido e atualiza as duas visitas sem recarregar a página", async () => {
    const http = simularHttp({
        ...rotas(),
        [`GET ${pedidos}?status=PENDING`]: [respostaHttp([pedidoReagendamento]), respostaHttp([])],
        [`POST ${decisao}`]: respostaHttp(reagendamentoAceito),
    });
    renderFluxo(<VisitasPage />);
    const tabelaInicial = await screen.findByRole("grid", { name: "Visitas agendadas do estudo" });
    expect(await within(tabelaInicial).findByText("Presença confirmada")).toBeVisible();
    const dialog = await abrir("Aceitar");
    expect(within(dialog).getByLabelText(/Nova data e hora/)).toHaveValue("2027-02-17T09:00");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar aceite" }));
    expect(await screen.findByText("Solicitação de reagendamento aceita.")).toBeInTheDocument();
    const tabela = screen.getByRole("grid", { name: "Visitas agendadas do estudo" });
    await within(tabela).findByText("17/02/2027, 09:00");
    const linhas = within(tabela).getAllByRole("row").slice(1);
    expect(linhas).toHaveLength(2);
    expect(within(linhas[0]).getByText("Cancelada")).toBeInTheDocument();
    expect(within(linhas[1]).getByText("Agendada")).toBeInTheDocument();
    expect(within(linhas[1]).getByText("17/02/2027, 09:00")).toBeInTheDocument();
    expect(within(linhas[1]).queryByText("Presença confirmada")).not.toBeInTheDocument();
    const envio = http.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(envio[0]).toBe(decisao);
    expect(new Headers(envio[1]?.headers).get("If-Match")).toBe('"4"');
    expect(JSON.parse(String(envio[1]?.body))).toEqual({
        decision: "ACCEPTED",
        newScheduledAt: "2027-02-17T12:00:00.000Z",
    });
    expect(http.mock.calls.filter(([url]) => url === "/api/studies/10/visits")).toHaveLength(1);
});

it("RF19 / T28.6: recusa exige justificativa, omite nova data e preserva a presença original", async () => {
    const http = simularHttp({
        ...rotas(),
        [`GET ${pedidos}?status=PENDING`]: [respostaHttp([pedidoReagendamento]), respostaHttp([])],
        [`GET ${pedidos}?status=DECLINED`]: respostaHttp([reagendamentoRecusado.request]),
        [`POST ${decisao}`]: respostaHttp(reagendamentoRecusado),
    });
    renderFluxo(<VisitasPage />);
    const dialog = await abrir("Recusar");
    expect(within(dialog).queryByLabelText(/Nova data e hora/)).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar recusa" }));
    expect(
        await within(dialog).findByText("Informe a justificativa da recusa.")
    ).toBeInTheDocument();
    expect(http.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
    fireEvent.change(within(dialog).getByLabelText(/Justificativa da recusa/), {
        target: { value: reagendamentoRecusado.request.decisionNote },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar recusa" }));
    expect(await screen.findByText("Solicitação de reagendamento recusada.")).toBeInTheDocument();
    const tabela = screen.getByRole("grid", { name: "Visitas agendadas do estudo" });
    expect(within(tabela).getByText("Agendada")).toBeInTheDocument();
    expect(await within(tabela).findByText("Presença confirmada")).toBeVisible();
    expect(within(tabela).getAllByRole("row")).toHaveLength(2);
    const envio = http.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(JSON.parse(String(envio[1]?.body))).toEqual({
        decision: "DECLINED",
        note: reagendamentoRecusado.request.decisionNote,
    });
    fireEvent.change(screen.getByLabelText("Situação do pedido"), {
        target: { value: "DECLINED" },
    });
    expect(
        await screen.findByText(
            `Observação da decisão: ${reagendamentoRecusado.request.decisionNote}`
        )
    ).toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /^Aceitar reagendamento:|^Recusar reagendamento:/ })
    ).not.toBeInTheDocument();
});

it("RF19 / T28.6: pesquisador consulta presença e pedidos sem ações de decisão", async () => {
    const http = simularHttp(rotas());
    renderFluxo(<VisitasPage />, "RESEARCHER");
    expect(await screen.findByText(`Motivo: ${pedidoReagendamento.reason}`)).toBeInTheDocument();
    const tabela = await screen.findByRole("grid", { name: "Visitas agendadas do estudo" });
    expect(await within(tabela).findByText("Presença confirmada")).toBeVisible();
    expect(
        screen.queryByRole("button", { name: /^Aceitar reagendamento:|^Recusar reagendamento:/ })
    ).not.toBeInTheDocument();
    expect(http.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});

it("RF19 / T28.6: erro 400 mantém o formulário preenchido e a mensagem literal da API", async () => {
    simularHttp({
        ...rotas(),
        [`POST ${decisao}`]: respostaHttp(
            { code: "VISIT_DATE_NOT_FUTURE", message: "A nova data e hora devem ser futuras." },
            400
        ),
    });
    renderFluxo(<VisitasPage />);
    const dialog = await abrir("Aceitar");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar aceite" }));
    expect((await within(dialog).findByRole("alert")).textContent).toBe(
        "A nova data e hora devem ser futuras."
    );
    expect(within(dialog).getByLabelText(/Nova data e hora/)).toHaveValue("2027-02-17T09:00");
    expect(screen.queryByText("Solicitação de reagendamento aceita.")).not.toBeInTheDocument();
});

it("RF19 / T28.6: erro 409 atualiza o pedido e exige novo clique usando a versão atual", async () => {
    const atual = { ...pedidoReagendamento, version: 8 };
    const http = simularHttp({
        ...rotas(),
        "GET /api/studies/10": respostaHttp(estudoAgendamento),
        [`GET ${pedidos}?participantId=50`]: respostaHttp([atual]),
        [`GET ${pedidos}?status=PENDING`]: [
            respostaHttp([pedidoReagendamento]),
            respostaHttp([atual]),
            respostaHttp([]),
        ],
        [`POST ${decisao}`]: [
            respostaHttp(
                { code: "VERSION_MISMATCH", message: "O pedido foi atualizado por outra sessão." },
                409
            ),
            respostaHttp({
                ...reagendamentoAceito,
                request: { ...reagendamentoAceito.request, version: 9 },
            }),
        ],
    });
    renderFluxo(<VisitasPage />);
    const dialog = await abrir("Aceitar");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar aceite" }));
    expect(
        await within(dialog).findByText(
            "Dados atualizados. Confira o pedido antes de confirmar novamente."
        )
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("alert").textContent).toBe(
        "O pedido foi atualizado por outra sessão."
    );
    await waitFor(() =>
        expect(within(dialog).getByRole("button", { name: "Confirmar aceite" })).toBeEnabled()
    );
    expect(http.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar aceite" }));
    expect(await screen.findByText("Solicitação de reagendamento aceita.")).toBeInTheDocument();
    const envios = http.mock.calls.filter(([, init]) => init?.method === "POST");
    expect(envios).toHaveLength(2);
    expect(new Headers(envios[1][1]?.headers).get("If-Match")).toBe('"8"');
});
