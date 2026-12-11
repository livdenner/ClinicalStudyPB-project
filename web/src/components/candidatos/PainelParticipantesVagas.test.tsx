import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ParticipanteApi } from "../../types/participante";
import { PainelParticipantesVagas } from "./PainelParticipantesVagas";
import { criarAcaoRetirada } from "../participantes/AcaoRegistrarRetirada";

function participante(id: number, nome: string): ParticipanteApi {
    return {
        id,
        studyId: 10,
        candidateId: 100 + id,
        candidateName: nome,
        includedAt: "2026-11-09T12:00:00Z",
        status: "ACTIVE",
    };
}

function renderPainel(props: Partial<Parameters<typeof PainelParticipantesVagas>[0]> = {}) {
    const onTentarNovamente = vi.fn();
    render(
        <PainelParticipantesVagas
            estudoTitulo="Estudo Cardiovascular Fase II"
            limiteVagas={3}
            participantes={[]}
            carregando={false}
            erro=""
            onTentarNovamente={onTentarNovamente}
            {...props}
        />
    );
    return { onTentarNovamente };
}

function indicador() {
    return screen.getByRole("status", { name: "Indicador de vagas do estudo" });
}

afterEach(() => {
    cleanup();
});

describe("Participantes e vagas (RF11)", () => {
    it("T33.3: mantém contexto acessível do estudo e o progresso sem duplicar o título na tela", () => {
        renderPainel();

        const painel = screen.getByRole("region", { name: "Participantes e vagas do estudo" });
        expect(painel).toHaveAccessibleDescription("Estudo: Estudo Cardiovascular Fase II");
        expect(
            within(painel).getByRole("progressbar", { name: "Ocupação de vagas" })
        ).toHaveAttribute("aria-valuetext", "0 de 3 vagas ocupadas");
        expect(within(painel).queryByText(/Acompanhamento de inclusões confirmadas/)).toBeNull();
    });

    it("mostra o estudo sem participantes e com todas as vagas livres", () => {
        renderPainel();

        expect(screen.getByText("Nenhum participante incluído")).toBeInTheDocument();
        expect(indicador()).toHaveTextContent("0 de 3");
        expect(indicador()).toHaveTextContent("3 vagas");
        expect(indicador()).toHaveTextContent("Vagas disponíveis");
    });

    it("lista os participantes e desconta as vagas ocupadas", () => {
        renderPainel({
            participantes: [
                participante(1, "Tereza Azevedo Cunha"),
                participante(2, "Ubirajara Santos Melo"),
            ],
        });

        const lista = screen.getByRole("list", { name: "Lista de participantes incluídos" });
        expect(within(lista).getByText("Tereza Azevedo Cunha")).toBeInTheDocument();
        expect(within(lista).getByText("Ubirajara Santos Melo")).toBeInTheDocument();
        expect(within(lista).getByText("Participante #1")).toBeInTheDocument();
        expect(indicador()).toHaveTextContent("2 de 3");
        expect(indicador()).toHaveTextContent("1 vaga");
    });

    it("avisa quando o limite de vagas foi atingido", () => {
        renderPainel({
            limiteVagas: 2,
            participantes: [
                participante(1, "Tereza Azevedo Cunha"),
                participante(2, "Ubirajara Santos Melo"),
            ],
        });

        expect(indicador()).toHaveTextContent("2 de 2");
        expect(indicador()).toHaveTextContent("0 vagas");
        expect(indicador()).toHaveTextContent("Limite de vagas atingido");
    });

    it("mostra o carregamento", () => {
        renderPainel({ carregando: true });

        expect(screen.getByText("Carregando participantes...")).toBeInTheDocument();
    });

    it("mostra o erro e permite tentar novamente", () => {
        const { onTentarNovamente } = renderPainel({
            erro: "Não foi possível carregar os participantes do estudo. Tente novamente.",
        });

        expect(
            screen.getByText(
                "Não foi possível carregar os participantes do estudo. Tente novamente."
            )
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

        expect(onTentarNovamente).toHaveBeenCalledTimes(1);
    });
});

/** Acesso à agenda de participantes incluídos conforme RF12. @author Lívia */
describe("RF12 — ações da agenda no painel (T18.5)", () => {
    it("T21.2/T22.3: reúne quatro ações e preserva as duas consultas para retirados", () => {
        const onVerVisitas = vi.fn();
        const onVerHistorico = vi.fn();
        const onAgendarVisita = vi.fn();
        const ativo = participante(1, "Pessoa fictícia ativa");
        const retirado = {
            ...participante(2, "Pessoa fictícia retirada"),
            status: "WITHDRAWN" as const,
        };
        renderPainel({
            participantes: [ativo, retirado],
            onVerVisitas,
            onVerHistorico,
            onAgendarVisita,
            acoes: criarAcaoRetirada({
                perfil: "COORDINATOR",
                estadoEstudo: "RECRUITMENT",
                estudoTitulo: "Estudo fictício",
                token: "token-teste",
                onRetiradaRegistrada: vi.fn(),
            }),
        });
        const cardAtivo = screen.getByText(ativo.candidateName).closest("li")!;
        expect(within(cardAtivo).getAllByRole("button")).toHaveLength(4);
        fireEvent.click(
            within(cardAtivo).getByRole("button", { name: `Ver histórico: ${ativo.candidateName}` })
        );
        expect(onVerHistorico).toHaveBeenCalledExactlyOnceWith(ativo);
        expect(
            within(cardAtivo).getByRole("button", {
                name: `Registrar retirada: ${ativo.candidateName}`,
            })
        ).toBeInTheDocument();
        fireEvent.click(
            within(cardAtivo).getByRole("button", {
                name: `Agendar visita: ${ativo.candidateName}`,
            })
        );
        expect(onAgendarVisita).toHaveBeenCalledExactlyOnceWith(ativo);
        const cardRetirado = screen.getByText(retirado.candidateName).closest("li")!;
        expect(within(cardRetirado).getAllByRole("button")).toHaveLength(2);
        expect(
            within(cardRetirado).queryByRole("button", {
                name: /Registrar retirada:|Agendar visita:/,
            })
        ).not.toBeInTheDocument();
        fireEvent.click(
            within(cardRetirado).getByRole("button", {
                name: `Ver histórico: ${retirado.candidateName}`,
            })
        );
        expect(onVerHistorico).toHaveBeenLastCalledWith(retirado);
        fireEvent.click(
            within(cardRetirado).getByRole("button", {
                name: `Ver visitas: ${retirado.candidateName}`,
            })
        );
        expect(onVerVisitas).toHaveBeenCalledExactlyOnceWith(retirado);
    });

    it("RF12-PV01: participante ativo oferece agendamento para o participante selecionado", () => {
        const onAgendarVisita = vi.fn();
        renderPainel({
            participantes: [participante(1, "Pessoa fictícia ativa")],
            onAgendarVisita,
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Agendar visita: Pessoa fictícia ativa" })
        );
        expect(onAgendarVisita).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ id: 1, studyId: 10, status: "ACTIVE" })
        );
    });

    it("RF12-PV02: participante retirado não recebe ação de agendar e mantém consulta do histórico", () => {
        const onAgendarVisita = vi.fn();
        const onVerVisitas = vi.fn();
        renderPainel({
            participantes: [
                { ...participante(1, "Pessoa fictícia retirada"), status: "WITHDRAWN" },
            ],
            onAgendarVisita,
            onVerVisitas,
        });
        expect(screen.getByText("Retirado")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Agendar visita:/ })).not.toBeInTheDocument();
        fireEvent.click(
            screen.getByRole("button", { name: "Ver visitas: Pessoa fictícia retirada" })
        );
        expect(onVerVisitas).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ id: 1, status: "WITHDRAWN" })
        );
        expect(onAgendarVisita).not.toHaveBeenCalled();
    });

    it("RF12-PV03: ausência de autorização para agendar mantém somente a consulta", () => {
        renderPainel({
            participantes: [participante(1, "Pessoa fictícia em consulta")],
            onVerVisitas: vi.fn(),
        });
        expect(
            screen.getByRole("button", { name: "Ver visitas: Pessoa fictícia em consulta" })
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Agendar visita:/ })).not.toBeInTheDocument();
    });
});
