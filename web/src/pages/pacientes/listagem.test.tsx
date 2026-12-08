import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderFluxo, promessaControlada } from "../../test/fixtures/fluxos-web";
import type { PacienteApi, SituacaoContaPaciente } from "../../types/paciente";
import { ListagemPacientesPage } from "./listagem";

/** Cenários fictícios de gestão de pacientes (Backlog 2.2–2.4). @author Lívia */
const paciente: PacienteApi = {
    userId: 201,
    name: "Ana Fictícia",
    email: "ana@example.test",
    accountStatus: "ACTIVE",
    hasActiveParticipation: false,
    studies: [
        {
            studyId: 10,
            studyTitle: "Estudo fictício",
            studyStatus: "RECRUITMENT",
            candidateId: 101,
            candidateStatus: "ACTIVE",
        },
    ],
};
const expirada: PacienteApi = {
    ...paciente,
    accountStatus: "EXPIRED",
    activationExpiresAt: "2020-01-10T12:00:00Z",
};
function resposta(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}
function mostrar() {
    return renderFluxo(<ListagemPacientesPage />, "COORDINATOR", "/pacientes");
}
async function abrir(acao = "Desativar conta") {
    fireEvent.click(await screen.findByRole("button", { name: `${acao}: ${paciente.name}` }));
    return screen.findByRole("dialog");
}
beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
});

describe("T32.4 — Gestão de pacientes", () => {
    it("2.2: lista contas com os cinco estados canônicos e histórico de estudos, inclusive candidaturas canceladas", async () => {
        const estados: SituacaoContaPaciente[] = [
            "ACTIVE",
            "PENDING_ACTIVATION",
            "EXPIRED",
            "ARCHIVED",
            "DEACTIVATED",
        ];
        const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
            resposta(
                estados.map((accountStatus, index) => ({
                    ...paciente,
                    userId: 201 + index,
                    name: `Pessoa ${index}`,
                    accountStatus,
                    studies: index
                        ? []
                        : [
                              paciente.studies[0],
                              {
                                  ...paciente.studies[0],
                                  candidateId: 102,
                                  candidateStatus: "CANCELLED",
                              },
                          ],
                    ...(accountStatus === "ARCHIVED" ? { archivedAt: "2026-01-01T12:00:00Z" } : {}),
                }))
            )
        );
        mostrar();
        const lista = await screen.findByRole("list", { name: "Contas de pacientes" });
        for (const rotulo of [
            "Ativa",
            "Aguardando ativação",
            "Expirada",
            "Arquivada",
            "Desativada",
        ])
            expect(within(lista).getByText(rotulo)).toBeInTheDocument();
        expect(within(lista).getByText("Candidatura: Cancelado")).toBeInTheDocument();
        expect(within(lista).getAllByRole("link", { name: "Estudo fictício" })[0]).toHaveAttribute(
            "href",
            "/estudos/10"
        );
        expect(within(lista).getAllByText("Nenhum estudo vinculado.")).toHaveLength(4);
        expect(
            screen.queryByRole("button", { name: "Desativar conta: Pessoa 4" })
        ).not.toBeInTheDocument();
        expect(fetch.mock.calls[0][0]).toBe("/api/patients");
        expect(new Headers(fetch.mock.calls[0][1]?.headers).get("Authorization")).toBe(
            "Bearer token-ficticio"
        );
    });

    it("2.2: mostra carregamento e estado vazio sem ações", async () => {
        const pendente = promessaControlada<Response>();
        vi.spyOn(globalThis, "fetch").mockReturnValue(pendente.promessa);
        mostrar();
        expect(screen.getByRole("status")).toHaveTextContent("Carregando pacientes...");
        await act(async () => pendente.resolver(resposta([])));
        expect(
            await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.")
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^Desativar conta:/ })).not.toBeInTheDocument();
    });

    it("2.2: combina busca por nome/e-mail e situação no GET e limpa os filtros", async () => {
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockImplementation(async () => resposta([paciente]));
        mostrar();
        await screen.findByRole("heading", { name: paciente.name });
        const busca = screen.getByRole("searchbox", { name: "Buscar por nome ou e-mail" });
        expect(busca).toHaveAttribute("maxlength", "120");
        fireEvent.change(busca, { target: { value: "  ana+teste@example.test  " } });
        fireEvent.change(screen.getByLabelText("Situação da conta"), {
            target: { value: "EXPIRED" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
        const url = new URL(String(fetch.mock.calls[1][0]), "http://localhost");
        expect(url.searchParams.get("search")).toBe("ana+teste@example.test");
        expect(url.searchParams.get("status")).toBe("EXPIRED");
        fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
        expect(fetch.mock.calls[2][0]).toBe("/api/patients");
        expect(busca).toHaveValue("");
        expect(screen.getByLabelText("Situação da conta")).toHaveValue("");
    });

    it("2.2: ignora resposta antiga quando os filtros mudam durante a consulta", async () => {
        const anterior = promessaControlada<Response>();
        vi.spyOn(globalThis, "fetch")
            .mockReturnValueOnce(anterior.promessa)
            .mockResolvedValueOnce(resposta([{ ...paciente, name: "Resposta atual" }]));
        mostrar();
        fireEvent.change(screen.getByLabelText("Situação da conta"), {
            target: { value: "ACTIVE" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
        await screen.findByRole("heading", { name: "Resposta atual" });
        await act(async () => anterior.resolver(resposta([paciente])));
        expect(screen.getByRole("heading", { name: "Resposta atual" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: paciente.name })).not.toBeInTheDocument();
    });

    it("2.3: só envia desativação após confirmar, impede envio duplo e recarrega preservando os filtros", async () => {
        const gravacao = promessaControlada<Response>();
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([paciente]))
            .mockResolvedValueOnce(resposta([paciente]))
            .mockReturnValueOnce(gravacao.promessa)
            .mockResolvedValueOnce(resposta([]));
        mostrar();
        await screen.findByRole("heading", { name: paciente.name });
        fireEvent.change(screen.getByLabelText("Situação da conta"), {
            target: { value: "ACTIVE" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
        const dialog = await abrir();
        expect(fetch).toHaveBeenCalledTimes(2);
        const confirmar = within(dialog).getByRole("button", { name: "Confirmar desativação" });
        fireEvent.click(confirmar);
        fireEvent.click(confirmar);
        expect(confirmar).toBeDisabled();
        expect(within(dialog).getByRole("button", { name: "Voltar" })).toBeDisabled();
        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
        expect(fetch.mock.calls[2][0]).toBe("/api/patients/201/deactivate");
        expect(fetch.mock.calls[2][1]).toMatchObject({ method: "POST", body: undefined });
        await act(async () =>
            gravacao.resolver(resposta({ ...paciente, accountStatus: "DEACTIVATED" }))
        );
        expect(await screen.findByText("Conta desativada com sucesso.")).toBeInTheDocument();
        await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.");
        expect(fetch.mock.calls[3][0]).toBe("/api/patients?status=ACTIVE");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("2.3: voltar da confirmação não altera a conta", async () => {
        const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(resposta([paciente]));
        mostrar();
        const dialog = await abrir();
        fireEvent.click(within(dialog).getByRole("button", { name: "Voltar" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("2.3: preserva erro de participação ativa e orienta retirada RF16 no estudo", async () => {
        const message = "Participação ativa encontrada pelo servidor.";
        vi.spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                resposta([
                    {
                        ...paciente,
                        hasActiveParticipation: true,
                        studies: [
                            {
                                ...paciente.studies[0],
                                candidateStatus: "INCLUDED",
                                participantId: 6,
                                participationStatus: "ACTIVE",
                            },
                        ],
                    },
                ])
            )
            .mockResolvedValueOnce(
                resposta({ code: "PATIENT_HAS_ACTIVE_PARTICIPATION", message }, 409)
            );
        mostrar();
        const dialog = await abrir();
        fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar desativação" }));
        expect(await within(dialog).findByRole("alert")).toHaveTextContent(message);
        expect(
            within(dialog).getByText(/registre a retirada na aba Participantes/)
        ).toBeInTheDocument();
        expect(within(dialog).getByRole("link", { name: "Estudo fictício" })).toHaveAttribute(
            "href",
            "/estudos/10"
        );
        expect(screen.queryByText("Conta desativada com sucesso.")).not.toBeInTheDocument();
    });

    it("2.4: oferece arquivamento apenas para EXPIRED e atualiza a conta pela resposta da API", async () => {
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([expirada]))
            .mockResolvedValueOnce(resposta({ ...expirada, accountStatus: "ARCHIVED" }))
            .mockResolvedValueOnce(resposta([{ ...paciente, accountStatus: "ARCHIVED" }]));
        mostrar();
        const dialog = await abrir("Arquivar conta expirada");
        fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar arquivamento" }));
        expect(await screen.findByText("Conta arquivada com sucesso.")).toBeInTheDocument();
        expect(await screen.findByText("Arquivada")).toBeInTheDocument();
        expect(fetch.mock.calls[1][0]).toBe("/api/patients/201/archive-expired");
        expect(fetch.mock.calls[1][1]).toMatchObject({ method: "POST", body: undefined });
        expect(
            screen.queryByRole("button", { name: /^Arquivar conta expirada:/ })
        ).not.toBeInTheDocument();
    });

    it.each([
        ["Desativar conta", "Confirmar desativação", 409, "PATIENT_ALREADY_DEACTIVATED"],
        ["Arquivar conta expirada", "Confirmar arquivamento", 409, "PATIENT_NOT_EXPIRED"],
        ["Desativar conta", "Confirmar desativação", 404, "NOT_FOUND"],
        ["Desativar conta", "Confirmar desativação", 500, "INTERNAL_ERROR"],
    ])(
        "2.3–2.4: %s mantém o modal e mostra literalmente o erro %s HTTP %s (%s)",
        async (acao, confirmacao, status, code) => {
            const message = "Mensagem original da API; sem alteração.";
            vi.spyOn(globalThis, "fetch")
                .mockResolvedValueOnce(resposta([expirada]))
                .mockResolvedValueOnce(resposta({ code, message }, status));
            mostrar();
            const dialog = await abrir(acao);
            fireEvent.click(within(dialog).getByRole("button", { name: confirmacao }));
            expect(await within(dialog).findByRole("alert")).toHaveTextContent(message);
            expect(within(dialog).getByRole("button", { name: confirmacao })).toBeEnabled();
            expect(
                screen.queryByText(/Conta (arquivada|desativada) com sucesso/)
            ).not.toBeInTheDocument();
        }
    );

    it("2.2: mostra erro da consulta e permite tentar novamente", async () => {
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                resposta({ code: "ERROR", message: "Consulta indisponível." }, 500)
            )
            .mockResolvedValueOnce(resposta([paciente]));
        mostrar();
        expect(await screen.findByRole("alert")).toHaveTextContent("Consulta indisponível.");
        fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
        await screen.findByRole("heading", { name: paciente.name });
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});

/** Complementa a cobertura dos itens 2.2–2.4 sem chamadas reais à API. @author Lívia */
describe("T32.5 — Filtros e ciclo de vida da conta do paciente", () => {
    const situacoes = [
        ["", "Todas"],
        ["ACTIVE", "Ativas"],
        ["PENDING_ACTIVATION", "Aguardando ativação"],
        ["EXPIRED", "Expiradas"],
        ["ARCHIVED", "Arquivadas"],
        ["DEACTIVATED", "Desativadas"],
    ] as const;
    const contas: PacienteApi[] = situacoes.slice(1).map(([accountStatus], index) => ({
        ...paciente,
        userId: 301 + index,
        name: `Paciente fictício ${accountStatus}`,
        accountStatus: accountStatus as SituacaoContaPaciente,
    }));

    it.each(situacoes)(
        "2.2: filtro %s (%s) consulta a API e mostra somente a lista retornada",
        async (status, rotulo) => {
            const filtradas = status
                ? contas.filter((conta) => conta.accountStatus === status)
                : contas;
            const fetch = vi
                .spyOn(globalThis, "fetch")
                .mockResolvedValueOnce(resposta([{ ...paciente, name: "Lista anterior" }]))
                .mockResolvedValueOnce(resposta(filtradas));
            mostrar();
            await screen.findByRole("heading", { name: "Lista anterior" });

            fireEvent.change(screen.getByLabelText("Situação da conta"), {
                target: { value: status },
            });
            expect(screen.getByRole("option", { name: rotulo })).toHaveProperty("selected", true);
            fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));

            await screen.findByRole("heading", { name: filtradas[0].name });
            const url = new URL(String(fetch.mock.calls[1][0]), "http://localhost");
            expect(url.searchParams.get("status")).toBe(status || null);
            expect(url.searchParams.has("search")).toBe(false);
            expect(
                screen.queryByRole("heading", { name: "Lista anterior" })
            ).not.toBeInTheDocument();
            for (const conta of contas) {
                const card = screen.queryByRole("heading", { name: conta.name });
                if (filtradas.includes(conta)) expect(card).toBeInTheDocument();
                else expect(card).not.toBeInTheDocument();
            }
        }
    );

    it.each([
        ["nome", "  Fictícia  ", "Fictícia"],
        ["e-mail", "  ana@example.test  ", "ana@example.test"],
    ])(
        "2.2: busca por %s envia o texto sem espaços externos e atualiza os resultados",
        async (_campo, digitado, esperado) => {
            const fetch = vi
                .spyOn(globalThis, "fetch")
                .mockResolvedValueOnce(
                    resposta([{ ...paciente, userId: 202, name: "Outra pessoa fictícia" }])
                )
                .mockResolvedValueOnce(resposta([paciente]));
            mostrar();
            await screen.findByRole("heading", { name: "Outra pessoa fictícia" });
            fireEvent.change(screen.getByRole("searchbox", { name: "Buscar por nome ou e-mail" }), {
                target: { value: digitado },
            });
            fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));

            await screen.findByRole("heading", { name: paciente.name });
            const url = new URL(String(fetch.mock.calls[1][0]), "http://localhost");
            expect(url.searchParams.get("search")).toBe(esperado);
            expect(url.searchParams.has("status")).toBe(false);
            expect(
                screen.queryByRole("heading", { name: "Outra pessoa fictícia" })
            ).not.toBeInTheDocument();
        }
    );

    it("2.2: busca sem resultados remove os cards anteriores e mostra o estado vazio", async () => {
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([paciente]))
            .mockResolvedValueOnce(resposta([]));
        mostrar();
        await screen.findByRole("heading", { name: paciente.name });
        fireEvent.change(screen.getByRole("searchbox", { name: "Buscar por nome ou e-mail" }), {
            target: { value: "sem-correspondencia@example.test" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));

        await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.");
        expect(screen.queryByRole("list", { name: "Contas de pacientes" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^Desativar conta:/ })).not.toBeInTheDocument();
        expect(
            new URL(String(fetch.mock.calls[1][0]), "http://localhost").searchParams.get("search")
        ).toBe("sem-correspondencia@example.test");
    });

    it.each(situacoes.slice(1))(
        "2.3–2.4: estado %s (%s) oferece somente as ações aplicáveis",
        async (accountStatus) => {
            const fetch = vi
                .spyOn(globalThis, "fetch")
                .mockResolvedValueOnce(resposta([{ ...paciente, accountStatus }]));
            mostrar();
            await screen.findByRole("heading", { name: paciente.name });
            const arquivar = screen.queryByRole("button", {
                name: `Arquivar conta expirada: ${paciente.name}`,
            });
            const desativar = screen.queryByRole("button", {
                name: `Desativar conta: ${paciente.name}`,
            });
            if (accountStatus === "EXPIRED") expect(arquivar).toBeInTheDocument();
            else expect(arquivar).not.toBeInTheDocument();
            if (accountStatus === "DEACTIVATED") expect(desativar).not.toBeInTheDocument();
            else expect(desativar).toBeInTheDocument();
            expect(fetch).toHaveBeenCalledTimes(1);
        }
    );

    it("2.3: desativação bem-sucedida atualiza o selo e preserva os vínculos sem nova ação de desativar", async () => {
        const desativada: PacienteApi = { ...paciente, accountStatus: "DEACTIVATED" };
        vi.spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([paciente]))
            .mockResolvedValueOnce(resposta(desativada))
            .mockResolvedValueOnce(resposta([desativada]));
        mostrar();
        const dialog = await abrir();
        fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar desativação" }));

        await screen.findByText("Conta desativada com sucesso.");
        expect(await screen.findByText("Desativada")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: paciente.name })).toBeInTheDocument();
        expect(screen.getByText(paciente.email)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Estudo fictício" })).toHaveAttribute(
            "href",
            "/estudos/10"
        );
        expect(screen.queryByRole("button", { name: /^Desativar conta:/ })).not.toBeInTheDocument();
    });

    it("2.4: arquivar remove a conta da consulta de expiradas e mantém o filtro EXPIRED", async () => {
        const fetch = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([expirada]))
            .mockResolvedValueOnce(resposta([expirada]))
            .mockResolvedValueOnce(resposta({ ...expirada, accountStatus: "ARCHIVED" }))
            .mockResolvedValueOnce(resposta([]));
        mostrar();
        await screen.findByRole("heading", { name: paciente.name });
        fireEvent.change(screen.getByLabelText("Situação da conta"), {
            target: { value: "EXPIRED" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Aplicar filtros" }));
        const dialog = await abrir("Arquivar conta expirada");
        fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar arquivamento" }));

        await screen.findByText("Conta arquivada com sucesso.");
        await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.");
        expect(screen.getByLabelText("Situação da conta")).toHaveValue("EXPIRED");
        expect(fetch.mock.calls[3][0]).toBe("/api/patients?status=EXPIRED");
        expect(screen.queryByRole("heading", { name: paciente.name })).not.toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});

/** Regressões dos ajustes de apresentação e feedback pedidos na revisão. @author Lívia */
describe("T32.4 / T32.5 — Revisão dos cards e do feedback", () => {
    it("omite o rodapé de conta desativada sem aviso e preserva o rodapé com ações", async () => {
        const desativada: PacienteApi = {
            ...paciente,
            userId: 202,
            name: "Conta desativada fictícia",
            accountStatus: "DEACTIVATED",
        };
        vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(resposta([desativada, paciente]));
        mostrar();
        const cardDesativado = await screen.findByRole("article", { name: desativada.name });
        expect(cardDesativado.querySelector("footer")).not.toBeInTheDocument();
        const cardAtivo = screen.getByRole("article", { name: paciente.name });
        expect(cardAtivo.querySelector("footer")).toContainElement(
            within(cardAtivo).getByRole("button", { name: `Desativar conta: ${paciente.name}` })
        );
    });

    it.each(["Aplicar filtros", "Limpar filtros", "Atualizar lista"])(
        "%s limpa o sucesso anterior imediatamente, mesmo com a consulta pendente",
        async (acao) => {
            const arquivada: PacienteApi = { ...paciente, accountStatus: "ARCHIVED" };
            const consulta = promessaControlada<Response>();
            vi.spyOn(globalThis, "fetch")
                .mockResolvedValueOnce(resposta([expirada]))
                .mockResolvedValueOnce(resposta(arquivada))
                .mockResolvedValueOnce(resposta([arquivada]))
                .mockReturnValueOnce(consulta.promessa);
            mostrar();
            const dialog = await abrir("Arquivar conta expirada");
            fireEvent.click(within(dialog).getByRole("button", { name: "Confirmar arquivamento" }));
            const sucesso = await screen.findByText("Conta arquivada com sucesso.");
            await screen.findByText("Arquivada");

            fireEvent.click(screen.getByRole("button", { name: acao }));
            expect(sucesso).not.toBeInTheDocument();
            expect(screen.getByRole("status")).toHaveTextContent("Carregando pacientes...");
            await act(async () => consulta.resolver(resposta([])));
            await screen.findByText("Nenhum paciente encontrado para os filtros selecionados.");
            expect(screen.queryByText("Conta arquivada com sucesso.")).not.toBeInTheDocument();
        }
    );

    it("abrir outro modal limpa o sucesso anterior e mantém apenas o erro da nova operação", async () => {
        const arquivada: PacienteApi = { ...paciente, accountStatus: "ARCHIVED" };
        const mensagemErro = "Falha ao desativar esta conta.";
        vi.spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(resposta([expirada]))
            .mockResolvedValueOnce(resposta(arquivada))
            .mockResolvedValueOnce(resposta([arquivada]))
            .mockResolvedValueOnce(
                resposta({ code: "INTERNAL_ERROR", message: mensagemErro }, 500)
            );
        mostrar();
        const primeiroModal = await abrir("Arquivar conta expirada");
        fireEvent.click(
            within(primeiroModal).getByRole("button", { name: "Confirmar arquivamento" })
        );
        const sucesso = await screen.findByText("Conta arquivada com sucesso.");
        await screen.findByText("Arquivada");

        const segundoModal = await abrir();
        expect(sucesso).not.toBeInTheDocument();
        fireEvent.click(
            within(segundoModal).getByRole("button", { name: "Confirmar desativação" })
        );
        expect(await within(segundoModal).findByRole("alert")).toHaveTextContent(mensagemErro);
        expect(screen.queryByText("Conta arquivada com sucesso.")).not.toBeInTheDocument();
        expect(screen.queryByText("Conta desativada com sucesso.")).not.toBeInTheDocument();
    });
});
