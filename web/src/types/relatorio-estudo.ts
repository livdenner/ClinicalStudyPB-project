import type { EstadoEstudo } from "./estudo";

export type MetricasRelatorio = {
    total: number;
    distinctPeople?: number;
    active?: number;
    withdrawn?: number;
    done?: number;
    absent?: number; // pessoas que não compareceram a uma visita
    cancelled?: number;
    pending?: number;
    overduePending?: number; // visitas agendadas vencidas que ainda não têm desfecho
    byStatus?: Record<string, number>;
    byEligibility?: Record<string, number>;
};

export type RelatorioEstudoApi = {
    generatedAt: string;
    studyId: number;
    studyTitle: string;
    studyStatus: EstadoEstudo;
    studyStartDate: string;
    studyEndDate: string;
    participantLimit: number;
    filterStartDate?: string;
    filterEndDate?: string;
    candidates: MetricasRelatorio;
    participants: MetricasRelatorio;
    visits: MetricasRelatorio;
};
