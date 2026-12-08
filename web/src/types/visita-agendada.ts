import type { ResumoSolicitacaoReagendamento } from "./solicitacao-reagendamento";

/** Situações de visitas agendadas previstas no contrato RF12/RF13. @author Lívia */
export type StatusVisitaAgendada = "SCHEDULED" | "DONE" | "ABSENT" | "CANCELLED";

/** Desfechos finais aceitos pela API de visitas. @author Lívia */
export type DesfechoVisita = Exclude<StatusVisitaAgendada, "SCHEDULED">;

/**
 * Dados do desfecho previstos na API.
 * O formulário Web envia note somente no cancelamento, como justificativa obrigatória.
 * @author Lívia
 */
export type DadosDesfechoVisita = {
    outcome: DesfechoVisita;
    note?: string;
};

/** Filtros disponibilizados pela consulta de visitas de um estudo. @author Lívia */
export type FiltrosVisitasEstudo = {
    status?: StatusVisitaAgendada;
    participantId?: number;
};

/** Dados enviados para agendar uma visita do protocolo para um participante. @author Lívia */
export type DadosAgendamentoVisita = {
    plannedVisitId: number;
    scheduledAt: string;
};

/** Agendamento e versão retornados pela API, preservados para consulta. @author Lívia */
export type VisitaAgendada = DadosAgendamentoVisita & {
    id: number;
    studyId: number;
    participantId: number;
    participantName: string;
    plannedVisitName: string;
    status: StatusVisitaAgendada;
    createdByUserId: number;
    createdAt: string;
    version: number;
    outcomeByUserId?: number;
    outcomeAt?: string;
    outcomeNote?: string;
    presenceConfirmedAt?: string;
    rescheduleRequest?: ResumoSolicitacaoReagendamento;
};

export const STATUS_VISITA_LABELS: Record<StatusVisitaAgendada, string> = {
    SCHEDULED: "Agendada",
    DONE: "Realizada",
    ABSENT: "Ausente",
    CANCELLED: "Cancelada",
};
