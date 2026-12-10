import { expect as baseExpect, test, type Page } from "@playwright/test";
import { accounts, DEMO_PASSWORD, submitLogin } from "../support/auth";
import {
    coordinatorToken,
    createParticipantWithFutureVisit,
    monitoringDashboard,
    studyMonitoring,
    tokenFor,
    type MonitoringDashboardApi,
} from "../support/sprint4-api";

/**
 * RF21 (T34.2): painel de acompanhamento com métricas reais do PostgreSQL e bloqueio do
 * Administrador. Cada teste cria o próprio estudo e lê o painel filtrado por ele (studyId na
 * API, seletor "Escopo do painel" na web), então os números são determinísticos mesmo com o
 * banco compartilhado pelos outros specs.
 *
 * A tela real de /dashboard veio da T30.4 (PR #150, já na development): os seletores seguem
 * VisaoGeralPage (combobox "Estudo" com opções em listbox), CardsMonitoramento (cards
 * "Indicadores principais") e TabelaEstudos ("Acompanhamento por estudo").
 */

const expect = baseExpect.configure({ timeout: 15_000 });

/** Valor exibido no card de indicador com o título informado. */
function indicator(page: Page, title: string) {
    return page
        .getByRole("list", { name: "Indicadores principais" })
        .getByRole("article", { name: title, exact: true });
}

test.describe("RF21: painel de acompanhamento", () => {
    test("o painel filtrado reflete o estudo criado no banco real", async ({ request }) => {
        test.slow();
        const scenario = await createParticipantWithFutureVisit(request, "rf21-api");

        const metrics = await studyMonitoring(request, scenario.studyId);
        expect(metrics).toMatchObject({
            studyId: scenario.studyId,
            studyTitle: scenario.studyTitle,
            studyStatus: "RECRUITMENT",
            participantLimit: 5,
            candidates: { total: 1 },
            participants: { total: 1, active: 1, withdrawn: 0 },
            visits: { total: 1, pending: 1, done: 0, absent: 0, cancelled: 0, overduePending: 0 },
        });

        // Filtrado, o resumo é o do próprio estudo (é o que os cards da web exibem).
        const filtered = (await (
            await monitoringDashboard(request, await coordinatorToken(request), scenario.studyId)
        ).json()) as MonitoringDashboardApi;
        expect(filtered.summary).toMatchObject({
            studies: { total: 1, recruitment: 1 },
            candidates: { total: 1 },
            participants: { total: 1, active: 1, withdrawn: 0 },
            visits: { pending: 1, overduePending: 0 },
        });

        // O resumo geral inclui o estudo novo: nunca é menor que as métricas dele.
        const all = await monitoringDashboard(request, await coordinatorToken(request));
        expect(all.status()).toBe(200);
        const summary = ((await all.json()) as MonitoringDashboardApi).summary;
        expect(summary.studies.recruitment).toBeGreaterThanOrEqual(1);
        expect(summary.participants.active).toBeGreaterThanOrEqual(1);
        expect(summary.visits.pending).toBeGreaterThanOrEqual(1);
    });

    test("o Administrador não acessa o painel pela API", async ({ request }) => {
        const response = await monitoringDashboard(
            request,
            await tokenFor(request, accounts.administrator)
        );
        expect(response.status()).toBe(403);
    });

    test("coordenador vê na web as métricas reais do estudo", async ({ page, request }) => {
        test.slow();
        const scenario = await createParticipantWithFutureVisit(request, "rf21-web");

        await submitLogin(page, accounts.coordinator, DEMO_PASSWORD);
        await expect(page).toHaveURL(/\/recrutamento$/);
        await page.goto("/dashboard");
        await expect(page.getByRole("heading", { level: 1, name: "Visão geral" })).toBeVisible();
        await expect(page.getByText("Protótipo")).toHaveCount(0);
        await expect(page.getByRole("heading", { name: "Resumo operacional" })).toBeVisible();

        // Escolhe o estudo criado pelo próprio teste no seletor com busca.
        const scope = page.getByRole("combobox", { name: "Estudo" });
        await expect(scope).toBeEnabled();
        await scope.click();
        await scope.fill(scenario.studyTitle);
        await page
            .getByRole("listbox")
            .getByRole("button", { name: scenario.studyTitle, exact: true })
            .click();

        await expect(page.getByRole("heading", { name: "Resumo do estudo" })).toBeVisible();
        await expect(scope).toHaveValue(scenario.studyTitle);
        const detalhesEstudo = page.locator(".monitoramento__detalhes-estudo");
        await detalhesEstudo.locator("summary").click();
        await expect(detalhesEstudo).toHaveAttribute("open", "");
        await expect(detalhesEstudo).toContainText("Período");
        await expect(
            page
                .getByRole("navigation", { name: "Atalhos operacionais" })
                .getByRole("link", { name: "Recrutamento" })
        ).toHaveAttribute("href", `/recrutamento?studyId=${scenario.studyId}`);
        for (const title of ["Estudos ativos", "Candidatos", "Incluídos", "Visitas pendentes"]) {
            await expect(indicator(page, title).getByText("1", { exact: true })).toBeVisible();
        }
        await expect(indicator(page, "Visitas pendentes")).toContainText("Nenhuma vencida");
        await expect(
            indicator(page, "Visitas realizadas").getByText("0", { exact: true })
        ).toBeVisible();

        // O filtro específico mantém os indicadores e recolhe a tabela redundante de uma linha.
        await expect(page.getByRole("region", { name: "Acompanhamento por estudo" })).toHaveCount(
            0
        );
    });

    test("o Administrador é bloqueado no /dashboard da web", async ({ page }) => {
        await submitLogin(page, accounts.administrator, DEMO_PASSWORD);
        await expect(page).toHaveURL(/\/usuarios$/);
        await expect(page.getByRole("link", { name: "Visão geral" })).toHaveCount(0);

        await page.goto("/dashboard");
        await expect(page.getByRole("heading", { name: "Acesso negado" })).toBeVisible();
        await expect(page.getByRole("heading", { name: "Visão geral" })).toHaveCount(0);
    });
});
