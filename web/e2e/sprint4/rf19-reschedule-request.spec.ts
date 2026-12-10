import { expect as baseExpect, test, type Page } from "@playwright/test";
import { accounts, DEMO_PASSWORD, submitLogin } from "../support/auth";
import { VISIT_NAME } from "../support/reference-flow-api";
import {
    createParticipantWithFutureVisit,
    requestVisitReschedule,
    rescheduleRequests,
    scheduledVisits,
    type FollowUpScenario,
} from "../support/sprint4-api";

/**
 * RF19 (T34.2): o participante solicita o reagendamento de uma visita futura pela API de
 * autoatendimento (a mesma do app) e o coordenador aceita ou recusa o pedido na web, em
 * /visitas, contra a API e o PostgreSQL reais. Cada teste cria o próprio estudo,
 * participante e visita (sufixo único), sem depender da seed nem da ordem dos specs.
 *
 * A seção "Pedidos de reagendamento" da agenda vem da T28.6 (PR #152): os seletores seguem
 * os rótulos acessíveis de SolicitacoesReagendamento e ModalDecisaoReagendamento.
 */

const expect = baseExpect.configure({ timeout: 15_000 });

const REASON = "Consulta médica no mesmo horário";
const DECLINE_NOTE = "Agenda do ambulatório sem vagas na data sugerida";
const SUGGESTED_AT_UTC = "2027-02-25T13:00:00Z";
const SUGGESTED_AT_LOCAL = "2027-02-25T10:00"; // America/Fortaleza (UTC-3)

async function setup(
    request: Parameters<typeof createParticipantWithFutureVisit>[0],
    name: string
) {
    const scenario = await createParticipantWithFutureVisit(request, name);
    const created = await requestVisitReschedule(request, scenario, REASON, SUGGESTED_AT_UTC);
    expect(created.status).toBe("PENDING");
    return { scenario, requestId: created.id };
}

/** Agenda do estudo com o pedido pendente do participante na seção de reagendamentos. */
async function openPendingRequest(page: Page, scenario: FollowUpScenario) {
    await submitLogin(page, accounts.coordinator, DEMO_PASSWORD);
    await expect(page).toHaveURL(/\/recrutamento$/);
    await page.goto(`/visitas?studyId=${scenario.studyId}`);
    const section = page.getByRole("region", { name: "Pedidos de reagendamento" });
    const item = section.getByRole("article", {
        name: `Reagendamento de ${scenario.candidateName}: ${VISIT_NAME}`,
    });
    await expect(item).toContainText(REASON);
    await expect(item).toContainText("Pendente");
    return item;
}

function agendaRows(page: Page, scenario: FollowUpScenario) {
    return page.getByRole("row").filter({ hasText: scenario.candidateName });
}

test.describe("RF19: solicitação de reagendamento de visita", () => {
    test("o pedido do participante chega pendente ao coordenador sem alterar a visita", async ({
        request,
    }) => {
        test.slow();
        const { scenario, requestId } = await setup(request, "rf19-pendente");

        const [pending] = await rescheduleRequests(request, scenario.studyId);
        expect(pending).toMatchObject({
            id: requestId,
            participantId: scenario.participantId,
            visitId: scenario.visitId,
            status: "PENDING",
            reason: REASON,
            suggestedScheduledAt: SUGGESTED_AT_UTC,
        });

        // A visita original continua válida até a decisão.
        const visits = await scheduledVisits(request, scenario.studyId, scenario.participantId);
        expect(visits).toEqual([
            expect.objectContaining({ id: scenario.visitId, status: "SCHEDULED" }),
        ]);
    });

    test("coordenador aceita o reagendamento na web", async ({ page, request }) => {
        test.slow();
        const { scenario, requestId } = await setup(request, "rf19-aceite");

        const item = await openPendingRequest(page, scenario);
        await item
            .getByRole("button", {
                name: `Aceitar reagendamento: ${scenario.candidateName} — ${VISIT_NAME}`,
            })
            .click();
        const dialog = page.getByRole("dialog", { name: "Aceitar reagendamento" });
        // A data sugerida pelo participante vem preenchida no fuso de Fortaleza.
        await expect(dialog.getByLabel(/^Nova data e hora/)).toHaveValue(SUGGESTED_AT_LOCAL);
        await dialog.getByRole("button", { name: "Confirmar aceite" }).click();
        await expect(dialog).toBeHidden();
        await expect(page.getByText("Solicitação de reagendamento aceita.")).toBeVisible();

        // A visita original é cancelada e a nova aparece na agenda do estudo.
        const rows = agendaRows(page, scenario);
        await expect(rows).toHaveCount(2);
        await expect(rows.filter({ hasText: "Cancelada" })).toHaveCount(1);

        const decided = (await rescheduleRequests(request, scenario.studyId)).find(
            (candidate) => candidate.id === requestId
        );
        expect(decided).toMatchObject({ status: "ACCEPTED", newScheduledAt: SUGGESTED_AT_UTC });
        const visits = await scheduledVisits(request, scenario.studyId, scenario.participantId);
        expect(visits).toHaveLength(2);
        expect(visits.find((visit) => visit.id === scenario.visitId)?.status).toBe("CANCELLED");
        const created = visits.find((visit) => visit.id !== scenario.visitId);
        expect(created).toMatchObject({ id: decided?.newScheduledVisitId, status: "SCHEDULED" });
    });

    test("coordenador recusa o reagendamento na web", async ({ page, request }) => {
        test.slow();
        const { scenario, requestId } = await setup(request, "rf19-recusa");

        const item = await openPendingRequest(page, scenario);
        await item
            .getByRole("button", {
                name: `Recusar reagendamento: ${scenario.candidateName} — ${VISIT_NAME}`,
            })
            .click();
        const dialog = page.getByRole("dialog", { name: "Recusar reagendamento" });
        await dialog.getByLabel(/^Justificativa da recusa/).fill(DECLINE_NOTE);
        await dialog.getByRole("button", { name: "Confirmar recusa" }).click();
        await expect(dialog).toBeHidden();
        await expect(page.getByText("Solicitação de reagendamento recusada.")).toBeVisible();

        // A recusa mantém o agendamento original.
        const rows = agendaRows(page, scenario);
        await expect(rows).toHaveCount(1);
        await expect(rows).toContainText("Agendada");

        const decided = (await rescheduleRequests(request, scenario.studyId)).find(
            (candidate) => candidate.id === requestId
        );
        expect(decided?.status).toBe("DECLINED");
        const visits = await scheduledVisits(request, scenario.studyId, scenario.participantId);
        expect(visits).toEqual([
            expect.objectContaining({ id: scenario.visitId, status: "SCHEDULED" }),
        ]);
    });
});
