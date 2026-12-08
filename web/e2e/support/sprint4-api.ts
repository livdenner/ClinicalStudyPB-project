import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import { accounts, DEMO_PASSWORD } from "./auth";
import {
    createRecruitingStudyWithGrantedCandidate,
    includeAndSchedule,
    scheduledVisits,
    type RecruitingStudy,
} from "./reference-flow-api";

/**
 * Pré-condições e conferências dos fluxos da Sprint 4 (RF19–RF22, T34.2) feitas direto na
 * API real da stack de teste (compose.e2e.yaml), pelo proxy /api do `vite preview`.
 *
 * Cada cenário cria o próprio estudo, candidato e participante com sufixo único (via
 * createRecruitingStudyWithGrantedCandidate): nada depende da seed nem da ordem dos specs.
 */

/** Dentro do período do estudo criado pela API (01/02/2027 a 31/07/2027): sempre futura. */
export const FUTURE_VISIT_AT_UTC = "2027-02-20T12:00:00Z";

export type FollowUpScenario = RecruitingStudy & {
    participantId: number;
    visitId: number;
};

export type WithdrawalRequestApi = {
    id: number;
    studyId: number;
    participantId: number;
    participantName: string;
    status: "PENDING" | "COMPLETED" | "CANCELLED";
    reason?: string;
    resolvedByUserId?: number;
    resolvedAt?: string;
};

export type RescheduleRequestApi = {
    id: number;
    studyId: number;
    participantId: number;
    participantName: string;
    visitId: number;
    plannedVisitName: string;
    originalScheduledAt: string;
    status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED";
    reason: string;
    suggestedScheduledAt?: string;
    newScheduledVisitId?: number;
    newScheduledAt?: string;
    version: number;
};

type VisitMetrics = {
    total: number;
    done: number;
    absent: number;
    cancelled: number;
    pending: number;
    overduePending: number;
};

export type StudyMonitoringApi = {
    studyId: number;
    studyTitle: string;
    studyStatus: string;
    participantLimit: number;
    candidates: { total: number; distinctPeople: number };
    participants: { total: number; active: number; withdrawn: number; distinctPeople: number };
    visits: VisitMetrics;
};

export type MonitoringDashboardApi = {
    studyId?: number;
    summary: {
        studies: { total: number; recruitment: number };
        candidates: { total: number };
        participants: { total: number; active: number; withdrawn: number };
        visits: VisitMetrics;
    };
    studies: StudyMonitoringApi[];
};

function bearer(token: string) {
    return { Authorization: `Bearer ${token}` };
}

async function json<T>(response: APIResponse, expected: number, step: string): Promise<T> {
    expect(response.status(), `${step}: ${await response.text()}`).toBe(expected);
    return (await response.json()) as T;
}

export async function tokenFor(
    request: APIRequestContext,
    email: string,
    password = DEMO_PASSWORD
) {
    const session = await json<{ accessToken: string }>(
        await request.post("/api/auth/login", { data: { email, password } }),
        200,
        `login de ${email}`
    );
    return session.accessToken;
}

export const coordinatorToken = (request: APIRequestContext) =>
    tokenFor(request, accounts.coordinator);

export const participantToken = (request: APIRequestContext, scenario: FollowUpScenario) =>
    tokenFor(request, scenario.candidateEmail, scenario.candidatePassword);

/**
 * Estudo novo em recrutamento com um participante ACTIVE e uma visita futura SCHEDULED:
 * ponto de partida comum de RF19, RF20 e RF21.
 */
export async function createParticipantWithFutureVisit(
    request: APIRequestContext,
    scenario: string
): Promise<FollowUpScenario> {
    const study = await createRecruitingStudyWithGrantedCandidate(request, scenario);
    const participantId = await includeAndSchedule(request, study, FUTURE_VISIT_AT_UTC);
    const visits = await scheduledVisits(request, study.studyId, participantId);
    expect(visits).toHaveLength(1);
    return { ...study, participantId, visitId: visits[0].id };
}

/** RF20: o participante pede a retirada voluntária pelo autoatendimento (como no app). */
export async function requestVoluntaryWithdrawal(
    request: APIRequestContext,
    scenario: FollowUpScenario,
    reason: string
) {
    return request.post(`/api/me/studies/${scenario.participantId}/withdrawal-request`, {
        headers: bearer(await participantToken(request, scenario)),
        data: { reason },
    });
}

export async function withdrawalRequests(request: APIRequestContext, studyId: number) {
    return json<WithdrawalRequestApi[]>(
        await request.get(`/api/studies/${studyId}/withdrawal-requests`, {
            headers: bearer(await coordinatorToken(request)),
        }),
        200,
        "consulta das solicitações de retirada"
    );
}

/** RF19: o participante pede o reagendamento da visita futura pelo autoatendimento. */
export async function requestVisitReschedule(
    request: APIRequestContext,
    scenario: FollowUpScenario,
    reason: string,
    suggestedScheduledAt?: string
) {
    return json<{ id: number; status: string }>(
        await request.post(`/api/me/visits/${scenario.visitId}/reschedule-request`, {
            headers: bearer(await participantToken(request, scenario)),
            data: { reason, suggestedScheduledAt },
        }),
        201,
        "solicitação de reagendamento"
    );
}

export async function rescheduleRequests(request: APIRequestContext, studyId: number) {
    return json<RescheduleRequestApi[]>(
        await request.get(`/api/studies/${studyId}/reschedule-requests`, {
            headers: bearer(await coordinatorToken(request)),
        }),
        200,
        "consulta das solicitações de reagendamento"
    );
}

/** RF21: painel consolidado com o token informado (o status esperado varia por perfil). */
export async function monitoringDashboard(
    request: APIRequestContext,
    token: string,
    studyId?: number
) {
    const query = studyId === undefined ? "" : `?studyId=${studyId}`;
    return request.get(`/api/monitoring/dashboard${query}`, { headers: bearer(token) });
}

export async function studyMonitoring(request: APIRequestContext, studyId: number) {
    const dashboard = await json<MonitoringDashboardApi>(
        await monitoringDashboard(request, await coordinatorToken(request), studyId),
        200,
        "consulta do painel filtrado"
    );
    expect(dashboard.studies).toHaveLength(1);
    return dashboard.studies[0];
}

/** RF22: relatório agregado do estudo (JSON) com o token informado. */
export async function studyReport(request: APIRequestContext, token: string, studyId: number) {
    return request.get(`/api/studies/${studyId}/report`, { headers: bearer(token) });
}

/** RF22: exportação CSV do mesmo relatório, como a web baixa. */
export async function studyReportCsv(request: APIRequestContext, token: string, studyId: number) {
    return request.get(`/api/studies/${studyId}/report.csv`, {
        headers: { ...bearer(token), Accept: "text/csv" },
    });
}

export { scheduledVisits };
