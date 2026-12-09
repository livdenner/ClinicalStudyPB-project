import { apiRequest, apiRequestBlob } from "./api/apiClient";
import type { RelatorioEstudoApi } from "../types/relatorio-estudo";

function queryPeriodo(startDate?: string, endDate?: string) {
    const query = new URLSearchParams();
    if (startDate) query.set("startDate", startDate);
    if (endDate) query.set("endDate", endDate);
    const value = query.toString();
    return value ? `?${value}` : "";
}

export function obterRelatorioEstudo(
    studyId: number,
    token: string,
    startDate?: string,
    endDate?: string,
    signal?: AbortSignal
) {
    return apiRequest<RelatorioEstudoApi>(
        `/api/studies/${studyId}/report${queryPeriodo(startDate, endDate)}`,
        { token, signal }
    );
}

export function baixarRelatorioEstudo(
    studyId: number,
    token: string,
    startDate?: string,
    endDate?: string,
    signal?: AbortSignal
) {
    return apiRequestBlob(`/api/studies/${studyId}/report.csv${queryPeriodo(startDate, endDate)}`, {
        token,
        signal,
    });
}
