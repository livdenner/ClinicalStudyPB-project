import { afterEach, expect, it, vi } from "vitest";
import { listarSolicitacoesRetirada } from "./solicitacoes-retirada";

afterEach(() => vi.restoreAllMocks());

/** Confere a integração HTTP RF20 sem API real. @author Lívia */
it("RF20 / T29.6: consulta solicitações do estudo com token e cancelamento da consulta", async () => {
    const http = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("[]"));
    const controller = new AbortController();
    await expect(
        listarSolicitacoesRetirada(3, "token-ficticio", controller.signal)
    ).resolves.toEqual([]);
    const [url, init] = http.mock.calls[0];
    expect(url).toBe("/api/studies/3/withdrawal-requests");
    expect(init?.method ?? "GET").toBe("GET");
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer token-ficticio");
    expect(init?.signal).toBe(controller.signal);
});

it("RF20 / T29.6: preserva mensagem e status de erro da consulta", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ message: "Estudo não encontrado." }), { status: 404 })
    );
    await expect(listarSolicitacoesRetirada(3, "token-ficticio")).rejects.toMatchObject({
        status: 404,
        message: "Estudo não encontrado.",
    });
});
