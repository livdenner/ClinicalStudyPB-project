import { apiRequest } from "./api/apiClient";
import type { FiltrosPacientes, PacienteApi } from "../types/paciente";

/** Integra a gestão dedicada de pacientes, sem usar /api/users. @author Lívia */
export function listarPacientes(filtros: FiltrosPacientes, token: string, signal?: AbortSignal) {
    const query = new URLSearchParams();
    if (filtros.search.trim()) query.set("search", filtros.search.trim());
    if (filtros.status) query.set("status", filtros.status);
    const sufixo = query.size ? `?${query}` : "";
    return apiRequest<PacienteApi[]>(`/api/patients${sufixo}`, { token, signal });
}

export function desativarPaciente(userId: number, token: string) {
    return apiRequest<PacienteApi>(`/api/patients/${userId}/deactivate`, { method: "POST", token });
}

export function arquivarPacienteExpirado(userId: number, token: string) {
    return apiRequest<PacienteApi>(`/api/patients/${userId}/archive-expired`, {
        method: "POST",
        token,
    });
}
