import { apiRequest } from "./api/apiClient";
import type { SolicitacaoRetiradaApi } from "../types/solicitacao-retirada";

/** Consulta pedidos e histórico RF20; a efetivação continua na rota existente de RF16. @author Lívia */
export function listarSolicitacoesRetirada(studyId: number, token: string, signal?: AbortSignal) {
    return apiRequest<SolicitacaoRetiradaApi[]>(`/api/studies/${studyId}/withdrawal-requests`, {
        token,
        signal,
    });
}
