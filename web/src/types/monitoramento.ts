import type { EstadoEstudo } from "./estudo";

export type ContagemEstudosApi = {
    total: number;
    planning: number;
    recruitment: number;
    execution: number;
    closed: number;
    cancelled: number;
};

export type MetricasCandidatosApi = {
    total: number;
    distinctPeople: number;
    byStatus: {
        invited: number;
        active: number;
        consentPending: number;
        granted: number;
        declined: number;
        included: number;
        cancelled: number;
    };
    byEligibility: {
        pending: number;
        eligible: number;
        ineligible: number;
    };
};

export type MetricasParticipantesApi = {
    total: number;
    active: number;
    withdrawn: number;
    distinctPeople: number;
};

export type MetricasVisitasApi = {
    total: number;
    done: number;
    absent: number;
    cancelled: number;
    pending: number;
    overduePending: number;
};

export type ResumoMonitoramentoApi = {
    studies: ContagemEstudosApi;
    candidates: MetricasCandidatosApi;
    participants: MetricasParticipantesApi;
    visits: MetricasVisitasApi;
};

export type MetricasEstudoApi = {
    studyId: number;
    studyTitle: string;
    studyStatus: EstadoEstudo;
    startDate: string;
    endDate: string;
    participantLimit: number;
    candidates: MetricasCandidatosApi;
    participants: MetricasParticipantesApi;
    visits: MetricasVisitasApi;
};

export type PainelMonitoramentoApi = {
    generatedAt: string;
    studyId?: number;
    summary: ResumoMonitoramentoApi;
    studies: MetricasEstudoApi[];
};
