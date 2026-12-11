import type { EstadoEstudo } from "./estudo";
import type { StatusCandidatoApi } from "./candidato";
import type { ParticipanteApi } from "./participante";

/** Contrato de gestão de contas PARTICIPANT (T32.4). @author Lívia */
export type SituacaoContaPaciente =
    "ACTIVE" | "PENDING_ACTIVATION" | "EXPIRED" | "ARCHIVED" | "DEACTIVATED";

export type EstudoPaciente = {
    studyId: number;
    studyTitle: string;
    studyStatus: EstadoEstudo;
    candidateId: number;
    candidateStatus: StatusCandidatoApi;
    participantId?: number;
    participationStatus?: ParticipanteApi["status"];
};

export type PacienteApi = {
    userId: number;
    name: string;
    email: string;
    accountStatus: SituacaoContaPaciente;
    hasActiveParticipation: boolean;
    activationExpiresAt?: string;
    archivedAt?: string;
    studies: EstudoPaciente[];
};

export type FiltrosPacientes = { search: string; status: SituacaoContaPaciente | "" };

export const SITUACOES_CONTA_PACIENTE: Record<SituacaoContaPaciente, string> = {
    ACTIVE: "Ativa",
    PENDING_ACTIVATION: "Aguardando ativação",
    EXPIRED: "Expirada",
    ARCHIVED: "Arquivada",
    DEACTIVATED: "Desativada",
};
