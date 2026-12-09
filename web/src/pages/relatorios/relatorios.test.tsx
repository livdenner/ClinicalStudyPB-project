import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { toast } from "@heroui/react";
import { respostaHttp, simularHttp } from "../../test/fixtures/agendamento";
import { renderFluxo } from "../../test/fixtures/fluxos-web";
import type { EstudoApi } from "../../types/estudo";
import type { RelatorioEstudoApi } from "../../types/relatorio-estudo";
import { formatarHorarioAgendamento } from "../../utils/agendamento";
import { RelatoriosPage } from "./relatorios";

const estudos = [
    {
        id: 10,
        version: 0,
        title: "Estudo fictício de monitoramento",
        objective: "Demonstração",
        responsibleUserId: 2,
        startDate: "2026-01-01",
        endDate: "2027-12-31",
        participantLimit: 20,
        status: "RECRUITMENT",
    },
] satisfies EstudoApi[];

const relatorio: RelatorioEstudoApi = {
    generatedAt: "2026-12-06T15:30:00Z",
    studyId: 10,
    studyTitle: estudos[0].title,
    studyStatus: "RECRUITMENT",
    studyStartDate: estudos[0].startDate,
    studyEndDate: estudos[0].endDate,
    participantLimit: 20,
    filterStartDate: "2026-02-01",
    filterEndDate: "2026-12-01",
    candidates: {
        total: 8,
        distinctPeople: 7,
        byEligibility: { pending: 1, eligible: 5, ineligible: 2 },
    },
    participants: { total: 3, active: 2, withdrawn: 1, distinctPeople: 3 },
    visits: { total: 10, done: 6, pending: 3, overduePending: 1 },
};

function abrirRelatorio(rotas: Record<string, Response | Response[]>) {
    const http = simularHttp({ "GET /api/studies": respostaHttp(estudos), ...rotas });
    renderFluxo(<RelatoriosPage />);
    return http;
}

async function selecionarEstudo() {
    const seletor = await screen.findByRole("combobox", { name: "Estudo" });
    fireEvent.focus(seletor);
    fireEvent.click(await screen.findByRole("button", { name: estudos[0].title }));
}

afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
});

it("RF22: seleciona estudo e exibe indicadores reais", async () => {
    const http = abrirRelatorio({ ["GET /api/studies/10/report"]: respostaHttp(relatorio) });
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    const resumo = screen.getByRole("region", { name: "Resumo do relatório" });
    expect(
        within(resumo).getByRole("heading", { name: "Candidatos" }).parentElement
    ).toHaveTextContent("8");
    expect(
        within(resumo).getByRole("heading", { name: "Participantes" }).parentElement
    ).toHaveTextContent("3");
    expect(
        within(resumo).getByRole("heading", { name: "Visitas realizadas" }).parentElement
    ).toHaveTextContent("6");
    const geracao = screen.getByText(/Gerado em/);
    const horarioGeracao = formatarHorarioAgendamento(relatorio.generatedAt);
    expect(geracao).toBeVisible();
    expect(geracao).toHaveAttribute("datetime", relatorio.generatedAt);
    expect(geracao).toHaveTextContent(`Gerado em ${horarioGeracao}`);
    expect(http).toHaveBeenCalledWith("/api/studies/10/report", expect.anything());
    const chamadaRelatorio = http.mock.calls.find(([url]) => url === "/api/studies/10/report");
    expect(chamadaRelatorio?.[1]?.signal).toBeInstanceOf(AbortSignal);
});

it("RF22: valida período inválido sem consultar novamente", async () => {
    const http = abrirRelatorio({ ["GET /api/studies/10/report"]: respostaHttp(relatorio) });
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    fireEvent.change(screen.getByLabelText("Período final"), { target: { value: "2026-12-01" } });
    await waitFor(() =>
        expect(http.mock.calls.filter(([url]) => String(url).includes("/report")).length).toBe(2)
    );
    const chamadasAntes = http.mock.calls.filter(([url]) => String(url).includes("/report")).length;
    fireEvent.change(screen.getByLabelText("Período inicial"), { target: { value: "2026-12-20" } });
    expect(screen.getByRole("alert")).toHaveTextContent("não pode ser posterior");
    await waitFor(() =>
        expect(http.mock.calls.filter(([url]) => String(url).includes("/report")).length).toBe(
            chamadasAntes
        )
    );
});

it("RF22: limpar o período final com início preenchido consulta novamente", async () => {
    const http = abrirRelatorio({
        ["GET /api/studies/10/report"]: respostaHttp(relatorio),
        ["GET /api/studies/10/report?startDate=2026-02-01"]: respostaHttp(relatorio),
        ["GET /api/studies/10/report?startDate=2026-02-01&endDate=2026-12-01"]:
            respostaHttp(relatorio),
    });
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    fireEvent.change(screen.getByLabelText("Período inicial"), { target: { value: "2026-02-01" } });
    await waitFor(() => expect(http).toHaveBeenCalledTimes(3));
    fireEvent.change(screen.getByLabelText("Período final"), { target: { value: "2026-12-01" } });
    await waitFor(() => expect(http).toHaveBeenCalledTimes(4));

    fireEvent.change(screen.getByLabelText("Período final"), { target: { value: "" } });

    await waitFor(() => expect(http).toHaveBeenCalledTimes(5));
    expect(http.mock.calls[4][0]).toBe("/api/studies/10/report?startDate=2026-02-01");
});

it("RF22: exporta CSV com filtros e mostra toast de sucesso", async () => {
    const csv = new Response("secao;indicador;valor\nestudo;studyId;10\n", {
        status: 200,
        headers: { "Content-Type": "text/csv" },
    });
    const http = abrirRelatorio({
        ["GET /api/studies/10/report"]: respostaHttp(relatorio),
        ["GET /api/studies/10/report?startDate=2026-02-01"]: respostaHttp(relatorio),
        ["GET /api/studies/10/report?startDate=2026-02-01&endDate=2026-12-01"]:
            respostaHttp(relatorio),
        ["GET /api/studies/10/report.csv?startDate=2026-02-01&endDate=2026-12-01"]: csv,
    });
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const sucesso = vi.spyOn(toast, "success").mockReturnValue("toast-id");
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    fireEvent.change(screen.getByLabelText("Período inicial"), { target: { value: "2026-02-01" } });
    fireEvent.change(screen.getByLabelText("Período final"), { target: { value: "2026-12-01" } });
    await screen.findByRole("heading", { name: "Candidatos" });
    fireEvent.click(screen.getByRole("button", { name: /Exportar CSV/ }));
    await waitFor(() =>
        expect(sucesso).toHaveBeenCalledWith("CSV exportado com sucesso.", expect.anything())
    );
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(
        http.mock.calls.some(([url]) =>
            String(url).includes("report.csv?startDate=2026-02-01&endDate=2026-12-01")
        )
    ).toBe(true);
});

it("RF22: mostra erro de exportação sem ocultar o relatório carregado", async () => {
    abrirRelatorio({
        ["GET /api/studies/10/report"]: respostaHttp(relatorio),
        ["GET /api/studies/10/report.csv"]: respostaHttp({ detail: "CSV indisponível" }, 500),
    });
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    fireEvent.click(screen.getByRole("button", { name: /Exportar CSV/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("CSV indisponível");
    expect(screen.getByRole("region", { name: "Resumo do estudo" })).toBeVisible();
    expect(screen.getByRole("region", { name: "Resumo do relatório" })).toBeVisible();
});

it("RF22: orienta quando o estudo não tem dados", async () => {
    const vazio = {
        ...relatorio,
        candidates: { ...relatorio.candidates, total: 0 },
        participants: { ...relatorio.participants, total: 0 },
        visits: { ...relatorio.visits, total: 0 },
    } satisfies RelatorioEstudoApi;
    abrirRelatorio({ ["GET /api/studies/10/report"]: respostaHttp(vazio) });
    await selecionarEstudo();
    await screen.findByRole("region", { name: "Resumo do estudo" });
    expect(screen.getByRole("region", { name: "Relatório sem dados" })).toHaveTextContent(
        "ainda não tem dados"
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
});

it("RF22: trata erro do relatório e permite tentar novamente", async () => {
    const http = abrirRelatorio({
        ["GET /api/studies/10/report"]: [
            respostaHttp({ detail: "Falha" }, 500),
            respostaHttp(relatorio),
        ],
    });
    await selecionarEstudo();
    expect(await screen.findByRole("alert")).toHaveTextContent("Falha");
    expect(screen.queryByText(/Consultando/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("region", { name: "Resumo do estudo" })).toBeVisible();
    expect(http.mock.calls.filter(([url]) => String(url).includes("/report")).length).toBe(2);
});
