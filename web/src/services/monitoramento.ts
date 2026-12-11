import { apiRequest } from "./api/apiClient";
import type { PainelMonitoramentoApi } from "../types/monitoramento";

export function obterPainelMonitoramento(token: string, studyId?: number, signal?: AbortSignal) {
    const query = new URLSearchParams();
    if (studyId !== undefined) query.set("studyId", String(studyId));
    const parametros = query.toString();

    return apiRequest<PainelMonitoramentoApi>(
        `/api/monitoring/dashboard${parametros ? `?${parametros}` : ""}`,
        { token, signal }
    );
}
