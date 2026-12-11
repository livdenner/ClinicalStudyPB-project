import { expect as baseExpect, test, type Page } from "@playwright/test";
import { accounts, DEMO_PASSWORD, submitLogin } from "../support/auth";
import { VISIT_NAME } from "../support/reference-flow-api";
import {
    createParticipantWithFutureVisit,
    requestVoluntaryWithdrawal,
    scheduledVisits,
    withdrawalRequests,
    type FollowUpScenario,
} from "../support/sprint4-api";

/**
 * RF20 (T34.2): o participante solicita a retirada voluntária pela API de autoatendimento
 * (a mesma do app) e o coordenador a efetiva na web pela ação "Efetivar retirada" (T29.6),
 * que reaproveita o registro de retirada do RF16.
 * Roda contra a API e o PostgreSQL reais, sem interceptar respostas: a efetivação conclui a
 * solicitação (PENDING → COMPLETED) e cancela as visitas futuras do participante.
 *
 * Cada teste cria o próprio estudo e participante (sufixo único), sem depender da seed.
 */

const expect = baseExpect.configure({ timeout: 15_000 });

const PARTICIPANT_REASON = "Mudança de cidade";
const COORDINATOR_REASON = "Retirada voluntária solicitada pelo participante";

async function openRecruitment(page: Page, studyId: number) {
    await submitLogin(page, accounts.coordinator, DEMO_PASSWORD);
    await expect(page).toHaveURL(/\/recrutamento$/);
    await page.goto(`/recrutamento?studyId=${studyId}`);
    await expect(page.getByRole("button", { name: "Novo candidato" })).toBeEnabled();
}

/** Indicador do pedido de retirada no card do participante (IndicadorSolicitacaoRetirada). */
function withdrawalIndicator(page: Page, name: string) {
    return page.locator(`[aria-label="Solicitação de retirada de ${name}"]`);
}

test.describe("RF20: retirada voluntária solicitada pelo participante", () => {
    test("coordenador efetiva a solicitação na web e as visitas futuras são canceladas", async ({
        page,
        request,
    }) => {
        test.slow();
        let scenario: FollowUpScenario | undefined;

        await test.step("participante ativo com visita futura pede a retirada (API)", async () => {
            scenario = await createParticipantWithFutureVisit(request, "rf20");
            const response = await requestVoluntaryWithdrawal(
                request,
                scenario,
                PARTICIPANT_REASON
            );
            expect(response.status(), await response.text()).toBe(201);
            expect(await response.json()).toMatchObject({ status: "PENDING" });

            const requests = await withdrawalRequests(request, scenario.studyId);
            expect(requests).toHaveLength(1);
            expect(requests[0]).toMatchObject({
                participantId: scenario.participantId,
                status: "PENDING",
                reason: PARTICIPANT_REASON,
            });
        });
        if (!scenario) throw new Error("O estado inicial do RF20 não foi criado.");
        const ready = scenario;

        await test.step("uma segunda solicitação pendente é recusada", async () => {
            const duplicate = await requestVoluntaryWithdrawal(request, ready, "Outra vez");
            expect(duplicate.status()).toBe(409);
            expect(await duplicate.json()).toMatchObject({
                code: "WITHDRAWAL_REQUEST_ALREADY_PENDING",
            });
        });

        await test.step("coordenador efetiva a solicitação na tela de recrutamento", async () => {
            await openRecruitment(page, ready.studyId);
            await expect(
                page.getByText("1 solicitação de retirada aguardando efetivação.")
            ).toBeVisible();
            const participants = page.getByRole("list", {
                name: "Lista de participantes incluídos",
            });
            await expect(
                participants.getByRole("heading", { name: ready.candidateName })
            ).toBeVisible();
            const indicator = withdrawalIndicator(page, ready.candidateName);
            await expect(indicator).toContainText("Retirada solicitada");
            await expect(indicator).toContainText(PARTICIPANT_REASON);

            // Com o pedido pendente, a ação do RF16 vira "Efetivar retirada" (T29.6).
            const action = page.getByRole("button", {
                name: `Efetivar retirada: ${ready.candidateName}`,
            });
            await expect(action).toBeEnabled();
            await action.click();
            const dialog = page.getByRole("dialog", { name: "Efetivar retirada" });
            await expect(dialog).toContainText("As visitas futuras agendadas serão");
            const reason = dialog.getByRole("textbox", { name: "Motivo da retirada" });
            // O motivo do participante vem preenchido; o coordenador pode complementá-lo.
            await expect(reason).toHaveValue(PARTICIPANT_REASON);
            await reason.fill(COORDINATOR_REASON);
            await dialog.getByRole("button", { name: "Confirmar retirada" }).click();

            await expect(dialog).toBeHidden();
            await expect(
                page.getByText("Retirada registrada com sucesso.", { exact: true })
            ).toBeVisible();
            await expect(indicator).toContainText("Solicitação concluída");
            await expect(page.getByText("Nenhuma solicitação de retirada pendente.")).toBeVisible();
            await expect(
                page.getByRole("button", { name: `Efetivar retirada: ${ready.candidateName}` })
            ).toHaveCount(0);
            await expect(
                page.getByRole("button", { name: `Agendar visita: ${ready.candidateName}` })
            ).toHaveCount(0);
        });

        await test.step("a visita futura aparece cancelada na agenda do participante", async () => {
            await page.reload();
            await page.getByRole("button", { name: `Ver visitas: ${ready.candidateName}` }).click();
            await expect(
                page.getByRole("heading", { level: 1, name: `Visitas de ${ready.candidateName}` })
            ).toBeVisible();
            const agenda = page.getByRole("region", { name: "Agenda do participante" });
            await expect(agenda.getByRole("row").filter({ hasText: VISIT_NAME })).toContainText(
                "Cancelada"
            );
        });

        await test.step("a solicitação foi concluída e o estado persiste no backend", async () => {
            const [completed] = await withdrawalRequests(request, ready.studyId);
            expect(completed).toMatchObject({
                participantId: ready.participantId,
                status: "COMPLETED",
            });
            expect(completed.resolvedAt).toBeTruthy();
            expect(completed.resolvedByUserId).toBeTruthy();

            const visits = await scheduledVisits(request, ready.studyId, ready.participantId);
            expect(visits.map((visit) => visit.status)).toEqual(["CANCELLED"]);

            const again = await requestVoluntaryWithdrawal(request, ready, "Depois da retirada");
            expect(again.status()).toBe(409);
            expect(await again.json()).toMatchObject({ code: "PARTICIPANT_ALREADY_WITHDRAWN" });
        });
    });
});
