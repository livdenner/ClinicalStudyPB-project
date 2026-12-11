import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { respostaHttp, simularHttp } from "../../test/fixtures/agendamento";
import { renderFluxo } from "../../test/fixtures/fluxos-web";
import { painelMonitoramento as painel } from "../../test/fixtures/monitoramento";
import type { PainelMonitoramentoApi } from "../../types/monitoramento";
import { VisaoGeralPage } from "./visao-geral";

const rotaPainel = "GET /api/monitoring/dashboard";
const urlPainel = "/api/monitoring/dashboard";

afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    vi.restoreAllMocks();
});

it("renderiza indicadores reais sem dados de protótipo", async () => {
    const http = simularHttp({ [rotaPainel]: respostaHttp(painel) });
    renderFluxo(<VisaoGeralPage />);
    const resumo = await screen.findByRole("region", { name: "Resumo operacional" });
    expect(within(resumo).getAllByRole("article")).toHaveLength(5);
    expect(within(resumo).getByRole("article", { name: "Estudos ativos" })).toHaveTextContent("1");
    expect(within(resumo).getByRole("article", { name: "Candidatos" })).toHaveTextContent("6");
    expect(within(resumo).getByRole("article", { name: "Incluídos" })).toHaveTextContent("3");
    expect(within(resumo).getByRole("article", { name: "Incluídos" })).toHaveTextContent(
        "2 ativos · 1 retirados"
    );
    expect(within(resumo).getByRole("article", { name: "Visitas realizadas" })).toHaveTextContent(
        "4"
    );
    expect(within(resumo).getByRole("article", { name: "Visitas pendentes" })).toHaveTextContent(
        "5"
    );
    const pendencias = screen.getByRole("region", { name: "Pendências que exigem atenção" });
    expect(within(pendencias).getByText("Visitas pendentes")).toBeVisible();
    expect(within(pendencias).getByText("Avaliações pendentes")).toBeVisible();
    expect(screen.getByRole("region", { name: "Acompanhamento por estudo" })).toBeVisible();
    expect(screen.getByText("30/11/2026, 09:00")).toBeVisible();
    expect(screen.queryByText(/Atividades recentes/)).not.toBeInTheDocument();
    expect(http).toHaveBeenCalledOnce();
});

it("filtra por estudo e dispara nova consulta à API", async () => {
    const filtrado: PainelMonitoramentoApi = {
        ...painel,
        studyId: 10,
        summary: { ...painel.summary, candidates: { ...painel.summary.candidates, total: 2 } },
        studies: [
            { ...painel.studies[0], candidates: { ...painel.studies[0].candidates, total: 2 } },
        ],
    };
    const http = simularHttp({
        [rotaPainel]: respostaHttp(painel),
        [`${rotaPainel}?studyId=10`]: respostaHttp(filtrado),
    });
    renderFluxo(<VisaoGeralPage />);
    await screen.findByRole("region", { name: "Resumo operacional" });
    const filtro = screen.getByRole("combobox", { name: "Estudo" });
    fireEvent.focus(filtro);
    fireEvent.change(filtro, { target: { value: "10" } });
    expect(http).toHaveBeenCalledOnce();
    fireEvent.change(filtro, { target: { value: "" } });
    fireEvent.click(await screen.findByRole("button", { name: painel.studies[0].studyTitle }));
    const resumo = await screen.findByRole("region", { name: "Resumo do estudo" });
    expect(within(resumo).getByRole("article", { name: "Candidatos" })).toHaveTextContent("2");
    expect(screen.getByRole("combobox", { name: "Estudo" })).toHaveValue(
        painel.studies[0].studyTitle
    );
    expect(screen.queryByRole("region", { name: "Acompanhamento por estudo" })).toBeNull();
    fireEvent.click(screen.getByText("Detalhes do estudo selecionado"));
    expect(screen.getByText(/2026.*2027/)).toBeVisible();
    expect(screen.getByText("20")).toBeVisible();
    expect(http).toHaveBeenCalledTimes(2);
    expect(http.mock.calls[1][0]).toBe(`${urlPainel}?studyId=10`);
});

it("mostra erro quando a consulta do estudo selecionado falha após carregar o painel", async () => {
    const http = simularHttp({
        [rotaPainel]: [respostaHttp(painel), respostaHttp({ detail: "Estudo indisponível" }, 404)],
    });
    renderFluxo(<VisaoGeralPage />);
    await screen.findByRole("region", { name: "Resumo operacional" });

    const filtro = screen.getByRole("combobox", { name: "Estudo" });
    fireEvent.focus(filtro);
    fireEvent.click(await screen.findByRole("button", { name: painel.studies[0].studyTitle }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Não foi possível carregar o painel. Verifique a conexão e tente novamente."
    );
    expect(screen.queryByRole("region", { name: "Resumo operacional" })).not.toBeInTheDocument();
    expect(http).toHaveBeenCalledTimes(2);
    expect(http.mock.calls[1][0]).toBe(`${urlPainel}?studyId=${painel.studies[0].studyId}`);
});

it("mostra o atalho para visitas e o estado sem pendências", async () => {
    const semPendencias: PainelMonitoramentoApi = {
        ...painel,
        summary: {
            ...painel.summary,
            candidates: {
                ...painel.summary.candidates,
                byEligibility: { ...painel.summary.candidates.byEligibility, pending: 0 },
            },
            visits: { ...painel.summary.visits, pending: 0, overduePending: 0 },
        },
    };
    simularHttp({ [rotaPainel]: respostaHttp(semPendencias) });
    renderFluxo(<VisaoGeralPage />);
    await screen.findByRole("region", { name: "Resumo operacional" });
    expect(screen.getByRole("link", { name: "Visitas" })).toHaveAttribute("href", "/visitas");
    expect(screen.getByText("Nenhuma pendência encontrada")).toBeVisible();
});

it("orienta quando a API retorna lista vazia", async () => {
    const vazio: PainelMonitoramentoApi = {
        ...painel,
        studies: [],
        summary: {
            ...painel.summary,
            studies: { ...painel.summary.studies, total: 0, recruitment: 0, execution: 0 },
        },
    };
    simularHttp({ [rotaPainel]: respostaHttp(vazio) });
    renderFluxo(<VisaoGeralPage />, "RESEARCHER");
    expect(await screen.findByRole("heading", { name: "Nenhum estudo disponível" })).toBeVisible();
    expect(screen.getByText(/Cadastre um estudo em Estudos clínicos/)).toBeVisible();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
});

it("exibe erro e permite recuperar o painel", async () => {
    const http = simularHttp({
        [rotaPainel]: [respostaHttp({ detail: "Falha interna" }, 500), respostaHttp(painel)],
    });
    renderFluxo(<VisaoGeralPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Não foi possível carregar o painel"
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("region", { name: "Resumo operacional" })).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(http).toHaveBeenCalledTimes(2);
});

it.each([400, 404])("preserva a mensagem útil da API em erro HTTP %s", async (status) => {
    simularHttp({ [rotaPainel]: [respostaHttp({ detail: "Filtro inválido" }, status)] });
    renderFluxo(<VisaoGeralPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Filtro inválido");
});
