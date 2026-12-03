import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { RecrutamentoPage } from "./recrutamento";
import { respostaHttp, simularHttp } from "../../test/fixtures/agendamento";
import { candidatoFluxo, renderFluxo } from "../../test/fixtures/fluxos-web";
import {
    estudoRF20,
    participanteRF20,
    solicitacaoRF20,
    participanteRetiradoRF20,
    solicitacaoConcluidaRF20,
} from "../../test/fixtures/retirada-voluntaria";

afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
});

/** Integra a consulta HTTP RF20 ao painel real, separadamente da regressão RF16. @author Lívia */
it("RF20 / T29.7: recrutamento destaca pedido do app e atualiza conclusão sem liberar vaga", async () => {
    const http = simularHttp({
        "GET /api/studies": respostaHttp([estudoRF20]),
        "GET /api/studies/3/candidates": respostaHttp([
            {
                ...candidatoFluxo,
                id: participanteRF20.candidateId,
                studyId: estudoRF20.id,
                name: participanteRF20.candidateName,
                status: "INCLUDED",
                consentStatus: "GRANTED",
            },
        ]),
        "GET /api/studies/3/participants": respostaHttp([participanteRF20]),
        "GET /api/studies/3/withdrawal-requests": [
            respostaHttp([solicitacaoRF20]),
            respostaHttp([solicitacaoConcluidaRF20]),
        ],
        "POST /api/studies/3/participants/7/withdrawal": respostaHttp(participanteRetiradoRF20),
    });
    renderFluxo(<RecrutamentoPage />, "COORDINATOR", "/recrutamento");
    const efetivar = await screen.findByRole("button", {
        name: `Efetivar retirada: ${participanteRF20.candidateName}`,
    });
    await waitFor(() => expect(efetivar).toBeEnabled());
    fireEvent.click(efetivar);
    expect(screen.getByRole("textbox", { name: "Motivo da retirada" })).toHaveValue(
        solicitacaoRF20.reason
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirmar retirada" }));
    expect(await screen.findByText("Solicitação concluída")).toBeInTheDocument();
    expect(screen.getByText("Retirado")).toBeInTheDocument();
    expect(
        screen.queryByRole("button", { name: /^Agendar visita:|^Efetivar retirada:/ })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Indicador de vagas do estudo" })).toHaveTextContent(
        "1 de 50"
    );
    expect(http.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
    expect(
        http.mock.calls.filter(([url]) => String(url).endsWith("/withdrawal-requests"))
    ).toHaveLength(2);
    expect(
        screen.getByRole("button", { name: `Ver visitas: ${participanteRF20.candidateName}` })
    ).toBeInTheDocument();
});
