import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { estudoAgendamento, respostaHttp, simularHttp } from "../../test/fixtures/agendamento";
import { promessaControlada } from "../../test/fixtures/fluxos-web";
import {
    pedidoReagendamento,
    reagendamentoAceito,
    reagendamentoRecusado,
} from "../../test/fixtures/reagendamento";
import type { SolicitacaoReagendamentoApi } from "../../types/solicitacao-reagendamento";
import { SolicitacoesReagendamento } from "./SolicitacoesReagendamento";

type Props = Parameters<typeof SolicitacoesReagendamento>[0];
const consulta = "/api/studies/10/reschedule-requests";

beforeEach(() => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-16T12:00:00Z"));
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

/** O componente usa os serviços reais sobre fetch simulado por rota. @author Lívia */
function abrir(overrides: Partial<Props> = {}) {
    const props: Props = {
        estudo: estudoAgendamento,
        perfil: "COORDINATOR",
        token: "token-ficticio",
        atualizacao: "0",
        bloqueado: false,
        onDecisao: vi.fn(),
        onAtualizarAgenda: vi.fn(),
        onEstudoAtualizado: vi.fn(),
        onModalAlterado: vi.fn(),
        ...overrides,
    };
    return { ...render(<SolicitacoesReagendamento {...props} />), props };
}

it("RF19 / T28.7: lista pendências com participante, motivo, visita e sugestão da API", async () => {
    const outro: SolicitacaoReagendamentoApi = {
        ...pedidoReagendamento,
        id: 8,
        participantId: 60,
        participantName: "Segunda pessoa fictícia",
        reason: "Segundo motivo fictício",
        suggestedScheduledAt: undefined,
    };
    const http = simularHttp({
        [`GET ${consulta}?status=PENDING`]: respostaHttp([pedidoReagendamento, outro]),
    });
    abrir();
    const lista = await screen.findByRole("list", { name: "Pedidos de reagendamento do estudo" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(2);
    expect(within(lista).getAllByText("Pendente")).toHaveLength(2);
    const primeiro = within(lista).getByRole("article", {
        name: `Reagendamento de ${pedidoReagendamento.participantName}: ${pedidoReagendamento.plannedVisitName}`,
    });
    expect(within(primeiro).getByText(`Motivo: ${pedidoReagendamento.reason}`)).toBeVisible();
    expect(within(primeiro).getByText("10/02/2027, 09:00")).toBeInTheDocument();
    expect(within(primeiro).getByText("17/02/2027, 09:00")).toBeInTheDocument();
    expect(within(lista).getByText("Não informada pelo participante.")).toBeInTheDocument();
    const [url, init] = http.mock.calls[0];
    expect(url).toBe(`${consulta}?status=PENDING`);
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer token-ficticio");
});

it("RF19 / T28.7: estado vazio não cria lista ou ações fictícias", async () => {
    simularHttp({ [`GET ${consulta}?status=PENDING`]: respostaHttp([]) });
    abrir();
    expect(
        await screen.findByText("Nenhum pedido de reagendamento para os filtros selecionados.")
    ).toBeInTheDocument();
    expect(
        screen.queryByRole("list", { name: "Pedidos de reagendamento do estudo" })
    ).not.toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /^Aceitar reagendamento:|^Recusar reagendamento:/ })
    ).not.toBeInTheDocument();
});

it("RF19 / T28.7: consulta pendente mostra carregamento e só habilita atualizar após a resposta", async () => {
    const pendente = promessaControlada<Response>();
    simularHttp({ [`GET ${consulta}?status=PENDING`]: pendente.promessa });
    abrir();
    expect(screen.getByText("Carregando pedidos de reagendamento...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atualizar pedidos" })).toBeDisabled();
    await act(async () => pendente.resolver(respostaHttp([])));
    expect(
        await screen.findByText("Nenhum pedido de reagendamento para os filtros selecionados.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atualizar pedidos" })).toBeEnabled();
});

it("RF19 / T28.7: falha da consulta é literal e permite recuperar sem perder o filtro", async () => {
    simularHttp({
        [`GET ${consulta}?status=PENDING`]: [
            respostaHttp({ message: "Consulta de pedidos indisponível." }, 500),
            respostaHttp([]),
        ],
    });
    abrir();
    expect((await screen.findByRole("alert")).textContent).toBe(
        "Consulta de pedidos indisponível."
    );
    fireEvent.click(screen.getByRole("button", { name: "Consultar pedidos novamente" }));
    expect(
        await screen.findByText("Nenhum pedido de reagendamento para os filtros selecionados.")
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Situação do pedido")).toHaveValue("PENDING");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("RF19 / T28.7: pesquisador consulta histórico e decisões sem aceitar ou recusar", async () => {
    const cancelado = {
        ...pedidoReagendamento,
        id: 9,
        status: "CANCELLED",
        decidedAt: "2027-01-16T12:00:00Z",
    };
    const http = simularHttp({
        [`GET ${consulta}?status=PENDING`]: respostaHttp([pedidoReagendamento]),
        [`GET ${consulta}`]: respostaHttp([
            reagendamentoAceito.request,
            { ...reagendamentoRecusado.request, id: 8 },
            cancelado,
        ]),
    });
    const { props } = abrir({ perfil: "RESEARCHER" });
    await screen.findByRole("list", { name: "Pedidos de reagendamento do estudo" });
    expect(
        screen.queryByRole("button", { name: /^Aceitar reagendamento:|^Recusar reagendamento:/ })
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Situação do pedido"), { target: { value: "" } });
    const lista = await screen.findByRole("list", { name: "Pedidos de reagendamento do estudo" });
    expect(within(lista).getByText("Aceito")).toBeInTheDocument();
    expect(within(lista).getByText("Recusado")).toBeInTheDocument();
    expect(within(lista).getByText("Cancelado automaticamente")).toBeInTheDocument();
    expect(
        within(lista).getByText(
            `Observação da decisão: ${reagendamentoRecusado.request.decisionNote}`
        )
    ).toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /^Aceitar reagendamento:|^Recusar reagendamento:/ })
    ).not.toBeInTheDocument();
    expect(props.onModalAlterado).not.toHaveBeenCalled();
    expect(http.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});

it.each([
    { estado: "PLANNING" as const, recusa: true },
    { estado: "CLOSED" as const, recusa: false },
    { estado: "CANCELLED" as const, recusa: false },
])(
    "RF19 / T28.7: estudo $estado respeita as permissões do contrato",
    async ({ estado, recusa }) => {
        simularHttp({ [`GET ${consulta}?status=PENDING`]: respostaHttp([pedidoReagendamento]) });
        abrir({ estudo: { ...estudoAgendamento, status: estado } });
        await screen.findByRole("list", { name: "Pedidos de reagendamento do estudo" });
        expect(
            screen.queryByRole("button", { name: /^Aceitar reagendamento:/ })
        ).not.toBeInTheDocument();
        expect(screen.queryAllByRole("button", { name: /^Recusar reagendamento:/ })).toHaveLength(
            recusa ? 1 : 0
        );
    }
);

it.each(["ADMINISTRATOR", "PARTICIPANT"] as const)(
    "RF19 / T28.7: perfil %s não consulta pedidos da equipe",
    (perfil) => {
        const http = simularHttp({});
        const { container } = abrir({ perfil });
        expect(container).toBeEmptyDOMElement();
        expect(http).not.toHaveBeenCalled();
    }
);

it("RF19 / T28.7: trocar participante aborta consulta e ignora resposta anterior", async () => {
    const anterior = promessaControlada<Response>();
    const outro = {
        ...pedidoReagendamento,
        id: 8,
        participantId: 60,
        participantName: "Outra pessoa fictícia",
        reason: "Outro motivo fictício",
    };
    const http = simularHttp({
        [`GET ${consulta}?status=PENDING`]: anterior.promessa,
        [`GET ${consulta}?status=PENDING&participantId=60`]: respostaHttp([outro]),
    });
    const { props, rerender } = abrir();
    await waitFor(() => expect(http).toHaveBeenCalledOnce());
    const signal = http.mock.calls[0][1]?.signal;
    rerender(<SolicitacoesReagendamento {...props} participantId={60} />);
    expect(signal?.aborted).toBe(true);
    expect(await screen.findByText("Motivo: Outro motivo fictício")).toBeInTheDocument();
    await act(async () => anterior.resolver(respostaHttp([pedidoReagendamento])));
    expect(screen.getByText("Motivo: Outro motivo fictício")).toBeInTheDocument();
    expect(screen.queryByText("Carregando pedidos de reagendamento...")).not.toBeInTheDocument();
    expect(screen.queryByText(`Motivo: ${pedidoReagendamento.reason}`)).not.toBeInTheDocument();
    expect(http.mock.lastCall?.[0]).toBe(`${consulta}?status=PENDING&participantId=60`);
});

it("RF19 / T28.7: fechar o modal abandona a decisão sem gravar", async () => {
    const http = simularHttp({
        [`GET ${consulta}?status=PENDING`]: respostaHttp([pedidoReagendamento]),
    });
    const { props } = abrir();
    fireEvent.click(await screen.findByRole("button", { name: /^Aceitar reagendamento:/ }));
    expect(
        await screen.findByRole("dialog", { name: "Aceitar reagendamento" })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(props.onModalAlterado).toHaveBeenNthCalledWith(1, true);
    expect(props.onModalAlterado).toHaveBeenLastCalledWith(false);
    expect(props.onDecisao).not.toHaveBeenCalled();
    expect(http.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});

it("RF19 / T28.7: pedido finalizado durante conflito não permite outra decisão", async () => {
    const cancelado: SolicitacaoReagendamentoApi = {
        ...pedidoReagendamento,
        status: "CANCELLED",
        version: 5,
        decidedAt: "2027-01-16T12:00:00Z",
    };
    const http = simularHttp({
        [`GET ${consulta}?status=PENDING`]: [respostaHttp([pedidoReagendamento]), respostaHttp([])],
        [`GET ${consulta}?participantId=50`]: respostaHttp([cancelado]),
        "GET /api/studies/10": respostaHttp(estudoAgendamento),
        [`POST ${consulta}/7/decision`]: respostaHttp(
            { code: "RESCHEDULE_REQUEST_NOT_PENDING", message: "O pedido não está mais pendente." },
            409
        ),
    });
    const { props } = abrir();
    fireEvent.click(await screen.findByRole("button", { name: /^Aceitar reagendamento:/ }));
    const dialog = await screen.findByRole("dialog", { name: "Aceitar reagendamento" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar aceite" }));
    expect(
        await within(dialog).findByText(
            "Dados atualizados. Confira o pedido antes de confirmar novamente."
        )
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("alert").textContent).toBe("O pedido não está mais pendente.");
    const botao = within(dialog).getByRole("button", { name: "Confirmar aceite" });
    expect(botao).toBeDisabled();
    fireEvent.submit(botao.closest("form")!);
    expect(http.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
    expect(props.onDecisao).not.toHaveBeenCalled();
    expect(props.onAtualizarAgenda).toHaveBeenCalledOnce();
    expect(props.onEstudoAtualizado).toHaveBeenCalledWith(estudoAgendamento);
    fireEvent.click(within(dialog).getByRole("button", { name: "Voltar" }));
    expect(
        await screen.findByText("Nenhum pedido de reagendamento para os filtros selecionados.")
    ).toBeInTheDocument();
});
