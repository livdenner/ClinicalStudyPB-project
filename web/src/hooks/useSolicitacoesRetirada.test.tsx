import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useSolicitacoesRetirada } from "./useSolicitacoesRetirada";
import { listarSolicitacoesRetirada } from "../services/solicitacoes-retirada";
import { promessaControlada } from "../test/fixtures/fluxos-web";
import { solicitacaoRF20, solicitacaoConcluidaRF20 } from "../test/fixtures/retirada-voluntaria";
import type { SolicitacaoRetiradaApi } from "../types/solicitacao-retirada";

vi.mock("../services/solicitacoes-retirada", () => ({ listarSolicitacoesRetirada: vi.fn() }));
beforeEach(() => {
    vi.mocked(listarSolicitacoesRetirada).mockReset().mockResolvedValue([]);
});
afterEach(cleanup);

/** Promessas controladas verificam o isolamento sem rede, timers ou esperas fixas. @author Lívia */
it("RF20 / T29.7: não consulta solicitações sem estudo autorizado selecionado", () => {
    const { result } = renderHook(() => useSolicitacoesRetirada(null, "token-ficticio"));
    expect(listarSolicitacoesRetirada).not.toHaveBeenCalled();
    expect(result.current.carregando).toBe(false);
    expect(result.current.pendentes).toBe(0);
    expect(result.current.porParticipante.size).toBe(0);
});

it("RF20 / T29.7: nova consulta aguarda a API sem antecipar conclusão do pedido", async () => {
    const consulta = promessaControlada<SolicitacaoRetiradaApi[]>();
    vi.mocked(listarSolicitacoesRetirada)
        .mockResolvedValueOnce([solicitacaoRF20])
        .mockReturnValueOnce(consulta.promessa);
    const { result } = renderHook(() => useSolicitacoesRetirada(3, "token-ficticio"));
    await waitFor(() => expect(result.current.carregando).toBe(false));
    expect(result.current.porParticipante.get(7)?.status).toBe("PENDING");
    const signal = vi.mocked(listarSolicitacoesRetirada).mock.calls[0][2];
    act(() => result.current.atualizar());
    expect(signal?.aborted).toBe(true);
    expect(result.current.carregando).toBe(true);
    expect(result.current.porParticipante.size).toBe(0);
    await act(async () => consulta.resolver([solicitacaoConcluidaRF20]));
    expect(result.current.carregando).toBe(false);
    expect(result.current.pendentes).toBe(0);
    expect(result.current.porParticipante.get(7)?.status).toBe("COMPLETED");
});

it.each([
    { estudoId: 99, token: "token-inicial", contexto: "estudo" },
    { estudoId: 3, token: "outra-sessao", contexto: "sessão" },
])(
    "RF20 / T29.7: troca de $contexto cancela consulta e ignora resposta antiga",
    async ({ estudoId, token }) => {
        const antiga = promessaControlada<SolicitacaoRetiradaApi[]>();
        const atual = {
            ...solicitacaoRF20,
            id: 21,
            studyId: estudoId,
            participantId: 8,
            participantName: "Outra pessoa fictícia",
        };
        vi.mocked(listarSolicitacoesRetirada)
            .mockReturnValueOnce(antiga.promessa)
            .mockResolvedValueOnce([atual]);
        const { result, rerender } = renderHook(
            (props: { estudoId: number; token: string }) =>
                useSolicitacoesRetirada(props.estudoId, props.token),
            { initialProps: { estudoId: 3, token: "token-inicial" } }
        );
        const signal = vi.mocked(listarSolicitacoesRetirada).mock.calls[0][2];
        rerender({ estudoId, token });
        expect(signal?.aborted).toBe(true);
        await waitFor(() => expect(result.current.carregando).toBe(false));
        expect(listarSolicitacoesRetirada).toHaveBeenLastCalledWith(
            estudoId,
            token,
            expect.objectContaining({ aborted: false })
        );
        await act(async () => antiga.resolver([solicitacaoRF20]));
        expect(result.current.porParticipante.get(8)).toEqual(atual);
        expect(result.current.porParticipante.has(7)).toBe(false);
        expect(result.current.pendentes).toBe(1);
    }
);

it("RF20 / T29.7: sair da tela aborta a consulta pendente", async () => {
    const consulta = promessaControlada<SolicitacaoRetiradaApi[]>();
    vi.mocked(listarSolicitacoesRetirada).mockReturnValue(consulta.promessa);
    const { unmount } = renderHook(() => useSolicitacoesRetirada(3, "token-ficticio"));
    const signal = vi.mocked(listarSolicitacoesRetirada).mock.calls[0][2];
    unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => consulta.resolver([solicitacaoRF20]));
    expect(listarSolicitacoesRetirada).toHaveBeenCalledOnce();
});
