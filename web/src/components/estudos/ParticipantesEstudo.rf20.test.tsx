import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ParticipantesEstudo } from "./ParticipantesEstudo";
import { listarSolicitacoesRetirada } from "../../services/solicitacoes-retirada";
import { ApiClientError } from "../../services/api/apiClient";
import { useTelaEstreita } from "../../hooks/useTelaEstreita";
import { respostaHttp as resposta, simularHttp } from "../../test/fixtures/agendamento";
import { promessaControlada } from "../../test/fixtures/fluxos-web";
import {
    estudoRF20,
    participanteRF20,
    solicitacaoRF20,
    participanteRetiradoRF20,
    solicitacaoConcluidaRF20,
} from "../../test/fixtures/retirada-voluntaria";
import type { SolicitacaoRetiradaApi } from "../../types/solicitacao-retirada";

vi.mock("../../services/solicitacoes-retirada", () => ({ listarSolicitacoesRetirada: vi.fn() }));
vi.mock("../../hooks/useTelaEstreita", () => ({ useTelaEstreita: vi.fn() }));

beforeEach(() => {
    vi.mocked(listarSolicitacoesRetirada).mockReset().mockResolvedValue([]);
    vi.mocked(useTelaEstreita).mockReset().mockReturnValue(false);
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

const contextoConsulta = {
    estudo: estudoRF20,
    token: "token-teste",
    perfil: "RESEARCHER",
} as const;

/** Integra a solicitação RF20 ao modal RF16, sem criar uma segunda operação de retirada. @author Lívia */
it.each([false, true])(
    "RF20 / T29.7: efetiva pedido e exibe conclusão da API (cards: %s)",
    async (cards) => {
        vi.mocked(useTelaEstreita).mockReturnValue(cards);
        vi.mocked(listarSolicitacoesRetirada)
            .mockResolvedValueOnce([solicitacaoRF20])
            .mockResolvedValue([
                {
                    ...solicitacaoRF20,
                    status: "COMPLETED",
                    resolvedAt: "2026-12-02T12:00:00Z",
                    resolvedByUserId: 9,
                },
            ]);
        const retirado = {
            ...participanteRF20,
            status: "WITHDRAWN",
            withdrawal: {
                reason: solicitacaoRF20.reason,
                withdrawnAt: "2026-12-02T12:00:00Z",
                withdrawnByUserId: 9,
                cancelledVisitCount: 2,
            },
        };
        const http = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async (_input, init) =>
                resposta(init?.method === "POST" ? retirado : [participanteRF20])
            );
        render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
        expect(await screen.findByText("Retirada solicitada")).toBeInTheDocument();
        expect(
            screen.getByText("Motivo informado pelo participante: Mudança de cidade")
        ).toBeInTheDocument();
        expect(document.querySelector('time[datetime="2026-12-01T12:30:00Z"]')).toBeInTheDocument();
        const efetivar = screen.getByRole("button", {
            name: `Efetivar retirada: ${participanteRF20.candidateName}`,
        });
        await waitFor(() => expect(efetivar).toBeEnabled());
        fireEvent.click(efetivar);
        expect(screen.getByRole("dialog", { name: "Efetivar retirada" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Motivo da retirada" })).toHaveValue(
            "Mudança de cidade"
        );
        fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
        expect(await screen.findByText("Retirado")).toBeInTheDocument();
        expect(await screen.findByText("Solicitação concluída")).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /^Efetivar retirada:/ })
        ).not.toBeInTheDocument();
        const envios = http.mock.calls.filter(([, init]) => init?.method === "POST");
        expect(envios).toHaveLength(1);
        expect(envios[0][0]).toBe("/api/studies/3/participants/7/withdrawal");
        expect(JSON.parse(String(envios[0][1]?.body))).toEqual({ reason: "Mudança de cidade" });
        expect(listarSolicitacoesRetirada).toHaveBeenCalledTimes(2);
    }
);

it("RF20 / T29.7: pesquisador consulta pendência e motivo sem efetivar nem recusar", async () => {
    vi.mocked(listarSolicitacoesRetirada).mockResolvedValue([solicitacaoRF20]);
    const http = vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta([participanteRF20]));
    render(<ParticipantesEstudo {...contextoConsulta} />);
    expect(await screen.findByText("Retirada solicitada")).toBeInTheDocument();
    expect(
        screen.getByText("Motivo informado pelo participante: Mudança de cidade")
    ).toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /Efetivar retirada|Registrar retirada|Recusar/i })
    ).not.toBeInTheDocument();
    expect(http.mock.calls.every(([, init]) => !init?.method)).toBe(true);
});

it("RF20 / T29.7: pedido sem motivo exige justificativa do coordenador no modal existente", async () => {
    vi.mocked(listarSolicitacoesRetirada).mockResolvedValue([
        { ...solicitacaoRF20, reason: undefined },
    ]);
    const http = vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta([participanteRF20]));
    render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
    fireEvent.click(
        await screen.findByRole("button", {
            name: `Efetivar retirada: ${participanteRF20.candidateName}`,
        })
    );
    expect(screen.getByRole("textbox", { name: "Motivo da retirada" })).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
    expect(
        await screen.findByText("Informe o motivo da retirada com 1 a 500 caracteres.")
    ).toBeInTheDocument();
    expect(http.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});

it("RF20 / T29.7: falha da consulta é literal e permite atualizar sem esconder participantes", async () => {
    vi.mocked(listarSolicitacoesRetirada)
        .mockRejectedValueOnce(
            new ApiClientError("Pedidos temporariamente indisponíveis.", { status: 500 })
        )
        .mockResolvedValue([solicitacaoRF20]);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta([participanteRF20]));
    render(<ParticipantesEstudo {...contextoConsulta} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Pedidos temporariamente indisponíveis."
    );
    expect(await screen.findByText(participanteRF20.candidateName)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Atualizar solicitações" }));
    expect(await screen.findByText("Retirada solicitada")).toBeInTheDocument();
    expect(listarSolicitacoesRetirada).toHaveBeenCalledTimes(2);
});

it("RF20 / T29.7: não associa pedido de outro estudo ao participante exibido", async () => {
    vi.mocked(listarSolicitacoesRetirada).mockResolvedValue([{ ...solicitacaoRF20, studyId: 99 }]);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta([participanteRF20]));
    render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
    expect(await screen.findByText(participanteRF20.candidateName)).toBeInTheDocument();
    await waitFor(() =>
        expect(
            screen.getByRole("button", {
                name: `Registrar retirada: ${participanteRF20.candidateName}`,
            })
        ).toBeEnabled()
    );
    expect(screen.queryByText("Retirada solicitada")).not.toBeInTheDocument();
});

it.each([
    { cenario: "sem participantes", participantes: [] },
    { cenario: "com participante ativo", participantes: [participanteRF20] },
])(
    "RF20 / T29.7: mostra estado vazio sem inventar pedidos ($cenario)",
    async ({ participantes }) => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta(participantes));
        render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
        expect(
            await screen.findByText("Nenhuma solicitação de retirada pendente.")
        ).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.queryByText("Carregando participantes...")).not.toBeInTheDocument()
        );
        expect(screen.queryByText("Retirada solicitada")).not.toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /^Efetivar retirada:/ })
        ).not.toBeInTheDocument();
        if (participantes.length) {
            expect(
                screen.getByRole("button", {
                    name: `Registrar retirada: ${participanteRF20.candidateName}`,
                })
            ).toBeEnabled();
        } else {
            expect(screen.getByText("Nenhum participante incluído")).toBeInTheDocument();
        }
    }
);

it("RF20 / T29.7: consulta pendente informa carregamento e bloqueia abertura antes de conhecer o pedido", async () => {
    const consulta = promessaControlada<SolicitacaoRetiradaApi[]>();
    vi.mocked(listarSolicitacoesRetirada).mockReturnValue(consulta.promessa);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(resposta([participanteRF20]));
    render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
    expect(screen.getByText("Consultando solicitações de retirada...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Atualizar solicitações" })).toBeDisabled();
    expect(
        await screen.findByRole("button", {
            name: `Registrar retirada: ${participanteRF20.candidateName}`,
        })
    ).toBeDisabled();
    await act(async () => consulta.resolver([solicitacaoRF20]));
    expect(
        await screen.findByRole("button", {
            name: `Efetivar retirada: ${participanteRF20.candidateName}`,
        })
    ).toBeEnabled();
    expect(screen.getByRole("button", { name: "Atualizar solicitações" })).toBeEnabled();
});

it("RF20 / T29.7: lista distingue pendências de pedidos concluídos e cancelados", async () => {
    const segundo = {
        ...participanteRF20,
        id: 8,
        candidateId: 12,
        candidateName: "Segunda pessoa fictícia",
    };
    const concluido = {
        ...participanteRetiradoRF20,
        id: 9,
        candidateId: 13,
        candidateName: "Terceira pessoa fictícia",
    };
    const cancelado = {
        ...participanteRF20,
        id: 10,
        candidateId: 14,
        candidateName: "Quarta pessoa fictícia",
    };
    const pedidos: SolicitacaoRetiradaApi[] = [
        solicitacaoRF20,
        {
            ...solicitacaoRF20,
            id: 21,
            participantId: segundo.id,
            participantName: segundo.candidateName,
            reason: "Outro motivo fictício",
        },
        {
            ...solicitacaoConcluidaRF20,
            id: 22,
            participantId: concluido.id,
            participantName: concluido.candidateName,
        },
        {
            ...solicitacaoRF20,
            id: 23,
            participantId: cancelado.id,
            participantName: cancelado.candidateName,
            status: "CANCELLED",
            reason: undefined,
            resolvedAt: "2026-12-02T12:00:00Z",
        },
    ];
    vi.mocked(listarSolicitacoesRetirada).mockResolvedValue(pedidos);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
        resposta([participanteRF20, segundo, concluido, cancelado])
    );
    render(<ParticipantesEstudo {...contextoConsulta} />);
    expect(
        await screen.findByText("2 solicitações de retirada aguardando efetivação.")
    ).toBeInTheDocument();
    await screen.findByRole("grid", { name: "Participantes do estudo" });
    expect(screen.getAllByText("Retirada solicitada")).toHaveLength(2);
    expect(screen.getByText("Solicitação concluída")).toBeInTheDocument();
    expect(screen.getByText("Solicitação cancelada")).toBeInTheDocument();
    const segundoPedido = screen.getByLabelText(
        `Solicitação de retirada de ${segundo.candidateName}`
    );
    expect(
        within(segundoPedido).getByText("Motivo informado pelo participante: Outro motivo fictício")
    ).toBeInTheDocument();
    expect(
        screen.getByText("Motivo informado pelo participante: Não informado.")
    ).toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /Efetivar retirada|Recusar/i })
    ).not.toBeInTheDocument();
});

it.each([
    [409, "PARTICIPANT_ALREADY_WITHDRAWN", "O participante já foi retirado."],
    [409, "STUDY_READ_ONLY", "O estudo não permite mais alterações."],
    [500, "INTERNAL_ERROR", "Não foi possível concluir a operação no servidor."],
] as const)(
    "RF20 / T29.7: erro %s %s mantém pedido pendente, motivo e participante intactos",
    async (status, code, message) => {
        vi.mocked(listarSolicitacoesRetirada).mockResolvedValue([solicitacaoRF20]);
        const http = simularHttp({
            "GET /api/studies/3/participants": resposta([participanteRF20]),
            "POST /api/studies/3/participants/7/withdrawal": resposta({ code, message }, status),
        });
        render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
        fireEvent.click(
            await screen.findByRole("button", {
                name: `Efetivar retirada: ${participanteRF20.candidateName}`,
            })
        );
        fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
        expect((await screen.findByRole("alert")).textContent).toBe(message);
        expect(screen.getByRole("dialog", { name: "Efetivar retirada" })).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Motivo da retirada" })).toHaveValue(
            solicitacaoRF20.reason
        );
        expect(screen.getByText("Retirada solicitada")).toBeInTheDocument();
        expect(screen.getByText("Ativo")).toBeInTheDocument();
        expect(screen.queryByText("Retirado")).not.toBeInTheDocument();
        expect(screen.queryByText("Solicitação concluída")).not.toBeInTheDocument();
        expect(screen.queryByText("Retirada registrada com sucesso.")).not.toBeInTheDocument();
        expect(listarSolicitacoesRetirada).toHaveBeenCalledOnce();
        expect(http.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
    }
);

it("RF20 / T29.7: permite corrigir o motivo e tentar novamente após erro 500", async () => {
    vi.mocked(listarSolicitacoesRetirada)
        .mockResolvedValueOnce([solicitacaoRF20])
        .mockResolvedValue([solicitacaoConcluidaRF20]);
    const http = simularHttp({
        "GET /api/studies/3/participants": resposta([participanteRF20]),
        "POST /api/studies/3/participants/7/withdrawal": [
            resposta({ message: "Falha temporária ao efetivar retirada." }, 500),
            resposta({
                ...participanteRetiradoRF20,
                withdrawal: {
                    ...participanteRetiradoRF20.withdrawal!,
                    reason: "Motivo ajustado pela coordenação",
                },
            }),
        ],
    });
    render(<ParticipantesEstudo {...contextoConsulta} perfil="COORDINATOR" />);
    fireEvent.click(
        await screen.findByRole("button", {
            name: `Efetivar retirada: ${participanteRF20.candidateName}`,
        })
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Falha temporária ao efetivar retirada."
    );
    await waitFor(() =>
        expect(screen.getByRole("button", { name: "Confirmar retirada" })).toBeEnabled()
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Motivo da retirada" }), {
        target: { value: "Motivo ajustado pela coordenação" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
    expect(await screen.findByText("Solicitação concluída")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(
        screen.getByText("Motivo informado pelo participante: Mudança de cidade")
    ).toBeInTheDocument();
    const envios = http.mock.calls.filter(([, init]) => init?.method === "POST");
    expect(envios).toHaveLength(2);
    expect(JSON.parse(String(envios[1][1]?.body))).toEqual({
        reason: "Motivo ajustado pela coordenação",
    });
});
