import type { VisitaAgendada } from "./visita-agendada";

/** Situações canônicas do pedido RF19; CANCELLED é cancelamento automático. @author Lívia */
export type StatusSolicitacaoReagendamento = "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED";
export type DecisaoReagendamento = "ACCEPTED" | "DECLINED";

/** Resumo do pedido mais recente vinculado à visita agendada. @author Lívia */
export type ResumoSolicitacaoReagendamento = {
    id: number;
    status: StatusSolicitacaoReagendamento;
    reason: string;
    suggestedScheduledAt?: string;
    createdAt: string;
    decidedByUserId?: number;
    decidedAt?: string;
    decisionNote?: string;
    newScheduledVisitId?: number;
    newScheduledAt?: string;
    version: number;
};

/** Consulta da equipe com identificação da visita original e do participante. @author Lívia */
export type SolicitacaoReagendamentoApi = ResumoSolicitacaoReagendamento & {
    studyId: number;
    participantId: number;
    participantName: string;
    visitId: number;
    plannedVisitId: number;
    plannedVisitName: string;
    originalScheduledAt: string;
    requestedByUserId: number;
};

/** O contrato proíbe enviar nova data na recusa. @author Lívia */
export type DadosDecisaoReagendamento =
    | { decision: "ACCEPTED"; newScheduledAt: string; note?: string }
    | { decision: "DECLINED"; note: string; newScheduledAt?: never };

export type FiltrosSolicitacoesReagendamento = {
    status?: StatusSolicitacaoReagendamento;
    participantId?: number;
};

/** Estado confirmado na transação do backend RF19. @author Lívia */
export type ResultadoDecisaoReagendamento = {
    request: SolicitacaoReagendamentoApi;
    originalVisit: VisitaAgendada;
    newVisit?: VisitaAgendada;
};
