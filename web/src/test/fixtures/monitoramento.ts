import type { PainelMonitoramentoApi } from "../../types/monitoramento";

const candidates = {
    total: 6,
    distinctPeople: 6,
    byStatus: {
        invited: 1,
        active: 1,
        consentPending: 0,
        granted: 1,
        declined: 0,
        included: 3,
        cancelled: 0,
    },
    byEligibility: { pending: 2, eligible: 4, ineligible: 0 },
};
const participants = { total: 3, active: 2, withdrawn: 1, distinctPeople: 3 };
const visits = { total: 12, done: 4, absent: 1, cancelled: 2, pending: 5, overduePending: 2 };

export const painelMonitoramento: PainelMonitoramentoApi = {
    generatedAt: "2026-11-30T12:00:00Z",
    summary: {
        studies: { total: 1, planning: 0, recruitment: 1, execution: 0, closed: 0, cancelled: 0 },
        candidates,
        participants,
        visits,
    },
    studies: [
        {
            studyId: 10,
            studyTitle: "Estudo fictício de monitoramento",
            studyStatus: "RECRUITMENT",
            startDate: "2026-01-01",
            endDate: "2027-12-31",
            participantLimit: 20,
            candidates,
            participants,
            visits,
        },
    ],
};
