/** Estados e campos da solicitação RF20 retornados pelo contrato OpenAPI. @author Lívia */
export type StatusSolicitacaoRetirada = "PENDING" | "COMPLETED" | "CANCELLED";

export type SolicitacaoRetiradaApi = {
    id: number;
    studyId: number;
    participantId: number;
    participantName: string;
    status: StatusSolicitacaoRetirada;
    reason?: string;
    requestedAt: string;
    resolvedByUserId?: number;
    resolvedAt?: string;
};
