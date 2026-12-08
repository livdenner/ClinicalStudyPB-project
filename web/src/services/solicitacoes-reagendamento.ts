import { apiRequest } from "./api/apiClient";
import type {
    DadosDecisaoReagendamento,
    FiltrosSolicitacoesReagendamento,
    ResultadoDecisaoReagendamento,
    SolicitacaoReagendamentoApi,
} from "../types/solicitacao-reagendamento";

/** Consulta os pedidos RF19 com os filtros públicos do estudo. @author Lívia */
export function listarSolicitacoesReagendamento(
    studyId: number,
    filtros: FiltrosSolicitacoesReagendamento,
    token: string,
    signal?: AbortSignal
) {
    const query = new URLSearchParams();
    if (filtros.status) query.set("status", filtros.status);
    if (filtros.participantId !== undefined)
        query.set("participantId", String(filtros.participantId));
    const parametros = query.toString();
    return apiRequest<SolicitacaoReagendamentoApi[]>(
        `/api/studies/${studyId}/reschedule-requests${parametros ? `?${parametros}` : ""}`,
        { token, signal }
    );
}

/** Usa a versão do pedido, e não a versão da visita ou do estudo. @author Lívia */
export function decidirSolicitacaoReagendamento(
    solicitacao: SolicitacaoReagendamentoApi,
    dados: DadosDecisaoReagendamento,
    token: string
) {
    return apiRequest<ResultadoDecisaoReagendamento>(
        `/api/studies/${solicitacao.studyId}/reschedule-requests/${solicitacao.id}/decision`,
        {
            method: "POST",
            body: dados,
            headers: { "If-Match": `"${solicitacao.version}"` },
            token,
        }
    );
}
