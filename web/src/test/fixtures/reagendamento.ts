import type {
    ResultadoDecisaoReagendamento,
    SolicitacaoReagendamentoApi,
} from "../../types/solicitacao-reagendamento";
import { visitaAgendada } from "./agendamento";

/** Datas fixas e dados fictícios para a integração da Web com RF19. @author Lívia */
export const visitaConfirmada = {
    ...visitaAgendada,
    version: 3,
    presenceConfirmedAt: "2027-01-15T12:00:00Z",
};

export const pedidoReagendamento: SolicitacaoReagendamentoApi = {
    id: 7,
    studyId: visitaAgendada.studyId,
    participantId: visitaAgendada.participantId,
    participantName: visitaAgendada.participantName,
    visitId: visitaAgendada.id,
    plannedVisitId: visitaAgendada.plannedVisitId,
    plannedVisitName: visitaAgendada.plannedVisitName,
    originalScheduledAt: visitaAgendada.scheduledAt,
    status: "PENDING",
    reason: "Compromisso fictício no horário original",
    suggestedScheduledAt: "2027-02-17T12:00:00Z",
    requestedByUserId: 20,
    createdAt: "2027-01-15T13:00:00Z",
    version: 4,
};

export const reagendamentoAceito: ResultadoDecisaoReagendamento = {
    request: {
        ...pedidoReagendamento,
        status: "ACCEPTED",
        decidedByUserId: 9,
        decidedAt: "2027-01-16T12:00:00Z",
        newScheduledVisitId: 81,
        newScheduledAt: "2027-02-17T12:00:00Z",
        version: 5,
    },
    originalVisit: {
        ...visitaConfirmada,
        status: "CANCELLED",
        outcomeNote: "Cancelada por reagendamento aceito",
        version: 4,
    },
    newVisit: {
        ...visitaAgendada,
        id: 81,
        scheduledAt: "2027-02-17T12:00:00Z",
        version: 0,
    },
};

export const reagendamentoRecusado: ResultadoDecisaoReagendamento = {
    request: {
        ...pedidoReagendamento,
        status: "DECLINED",
        decisionNote: "Horário fora da janela fictícia do protocolo",
        decidedByUserId: 9,
        decidedAt: "2027-01-16T12:00:00Z",
        version: 5,
    },
    originalVisit: visitaConfirmada,
};
