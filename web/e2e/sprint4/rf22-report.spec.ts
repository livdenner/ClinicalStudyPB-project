import { readFile } from "node:fs/promises";
import { expect as baseExpect, test, type Page } from "@playwright/test";
import { accounts, DEMO_PASSWORD, submitLogin } from "../support/auth";
import {
    coordinatorToken,
    createParticipantWithFutureVisit,
    studyReport,
    studyReportCsv,
    tokenFor,
    type FollowUpScenario,
} from "../support/sprint4-api";

/**
 * RF22 (T34.2): relatório simplificado do estudo em /relatorios e download do CSV gerado
 * pelo backend (GET /api/studies/{id}/report e /report.csv, T31.1), contra a API e o
 * PostgreSQL reais. Cada teste cria o próprio estudo, então o conteúdo do relatório é
 * determinístico mesmo com o banco compartilhado pelos outros specs.
 *
 * A tela real de /relatorios vem da T31.2 (PR #154, ainda não mergeado na development): os
 * seletores seguem a RelatoriosPage desse PR (combobox "Estudo", regiões "Resumo do estudo" e
 * "Resumo do relatório", botão "Exportar CSV" e toast de sucesso). Os dois testes de UI só
 * passam depois do merge do #154; o teste de API independe dele. O CSV segue o
 * StudyReportCsvExporter (cabeçalho secao,indicador,valor).
 */

const expect = baseExpect.configure({ timeout: 15_000 });

/** Linhas do CSV que identificam o estudo e as métricas do cenário (1 participante, 1 visita). */
function expectScenarioCsv(csv: string, scenario: FollowUpScenario) {
    const lines = csv.split(/\r?\n/);
    expect(lines[0]).toBe("secao,indicador,valor");
    expect(lines).toEqual(
        expect.arrayContaining([
            `estudo,studyId,${scenario.studyId}`,
            `estudo,studyTitle,${scenario.studyTitle}`,
            "estudo,studyStatus,RECRUITMENT",
            "candidatos,total,1",
            "participantes,total,1",
            "participantes,active,1",
            "visitas,total,1",
            "visitas,pending,1",
        ])
    );
    // Relatório agregado: sem dados pessoais do participante.
    expect(csv).not.toContain(scenario.candidateEmail);
    expect(csv).not.toContain(scenario.candidateName);
}

/** Card de indicador do relatório pelo título (h3 dentro de cada article). */
function reportCard(page: Page, title: string) {
    return page
        .getByRole("region", { name: "Resumo do relatório" })
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

test.describe("RF22: relatório do estudo e exportação CSV", () => {
    test("a API gera o relatório e o CSV do estudo e bloqueia o Administrador", async ({
        request,
    }) => {
        test.slow();
        const scenario = await createParticipantWithFutureVisit(request, "rf22-api");
        const coordinator = await coordinatorToken(request);

        const report = await studyReport(request, coordinator, scenario.studyId);
        expect(report.status(), await report.text()).toBe(200);
        expect(await report.json()).toMatchObject({
            studyId: scenario.studyId,
            studyTitle: scenario.studyTitle,
            studyStatus: "RECRUITMENT",
            participantLimit: 5,
            candidates: { total: 1 },
            participants: { total: 1, active: 1, withdrawn: 0 },
            visits: { total: 1, pending: 1, done: 0 },
        });

        const csv = await studyReportCsv(request, coordinator, scenario.studyId);
        expect(csv.status()).toBe(200);
        expect(csv.headers()["content-type"]).toContain("text/csv");
        expect(csv.headers()["content-disposition"]).toContain(
            `relatorio-estudo-${scenario.studyId}.csv`
        );
        expectScenarioCsv(await csv.text(), scenario);

        const administrator = await tokenFor(request, accounts.administrator);
        expect((await studyReport(request, administrator, scenario.studyId)).status()).toBe(403);
        expect((await studyReportCsv(request, administrator, scenario.studyId)).status()).toBe(403);
    });

    test("coordenador consulta o relatório e baixa o CSV do estudo", async ({ page, request }) => {
        test.slow();
        const scenario = await createParticipantWithFutureVisit(request, "rf22-web");

        await submitLogin(page, accounts.coordinator, DEMO_PASSWORD);
        await expect(page).toHaveURL(/\/recrutamento$/);
        await page.goto("/relatorios");
        await expect(page.getByRole("heading", { level: 1, name: "Relatórios" })).toBeVisible();
        await expect(page.getByText("Protótipo")).toHaveCount(0);
        const exportButton = page.getByRole("button", { name: "Exportar CSV" });
        await expect(exportButton).toBeDisabled();

        // Escolhe o estudo criado pelo próprio teste no seletor com busca.
        const study = page.getByRole("combobox", { name: "Estudo" });
        await expect(study).toBeEnabled();
        await study.click();
        await study.fill(scenario.studyTitle);
        await page
            .getByRole("listbox")
            .getByRole("button", { name: scenario.studyTitle, exact: true })
            .click();

        await expect(page.getByRole("region", { name: "Resumo do estudo" })).toContainText(
            scenario.studyTitle
        );
        for (const [title, value] of [
            ["Candidatos", "1"],
            ["Participantes", "1"],
            ["Visitas pendentes", "1"],
            ["Visitas realizadas", "0"],
        ] as const) {
            await expect(reportCard(page, title).getByText(value, { exact: true })).toBeVisible();
        }

        await expect(exportButton).toBeEnabled();
        const downloading = page.waitForEvent("download");
        await exportButton.click();
        const download = await downloading;
        expect(download.suggestedFilename()).toBe(`relatorio-estudo-${scenario.studyId}.csv`);
        await expect(page.getByText("CSV exportado com sucesso.")).toBeVisible();

        const csv = await readFile(await download.path(), "utf-8");
        expectScenarioCsv(csv, scenario);
    });

    test("o Administrador é bloqueado em /relatorios", async ({ page }) => {
        await submitLogin(page, accounts.administrator, DEMO_PASSWORD);
        await expect(page).toHaveURL(/\/usuarios$/);
        await expect(page.getByRole("link", { name: "Relatórios" })).toHaveCount(0);

        await page.goto("/relatorios");
        await expect(page.getByRole("heading", { name: "Acesso negado" })).toBeVisible();
        await expect(page.getByRole("button", { name: "Exportar CSV" })).toHaveCount(0);
    });
});
