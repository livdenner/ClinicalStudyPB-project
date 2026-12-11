import type { PlannedVisit } from '../protocol/protocolTypes';

/** Estados possíveis de um estudo clínico devolvidos pelo backend. */
export const STUDY_STATUSES = [
  'PLANNING',
  'RECRUITMENT',
  'EXECUTION',
  'CLOSED',
  'CANCELLED',
] as const;

/** Situação do estudo clínico no contrato da API. */
export type StudyStatus = (typeof STUDY_STATUSES)[number];

/** Situações possíveis da participação do usuário em um estudo. */
export const PARTICIPATION_STATUSES = ['ACTIVE', 'WITHDRAWN'] as const;

/** Situação da participação do participante autenticado. */
export type ParticipationStatus = (typeof PARTICIPATION_STATUSES)[number];

/** Situações da solicitação de retirada voluntária (RF20). */
export const WITHDRAWAL_REQUEST_STATUSES = [
  'PENDING',
  'COMPLETED',
  'CANCELLED',
] as const;

/** Situação da solicitação de retirada voluntária no contrato da API. */
export type WithdrawalRequestStatus =
  (typeof WITHDRAWAL_REQUEST_STATUSES)[number];

/**
 * Solicitação de retirada voluntária vista pelo participante (RF20), devolvida
 * por `POST /api/me/studies/{participantId}/withdrawal-request` e, a mais
 * recente, em `GET /api/me/studies`. `status` permanece como texto pelo mesmo
 * motivo dos demais enums.
 */
export interface ParticipantWithdrawalRequest {
  id: number;
  participantId: number;
  studyId: number;
  status: string;
  reason?: string | null;
  requestedAt: string;
  resolvedAt?: string | null;
}

/**
 * Participação devolvida por `GET /api/me/studies`.
 * `studyStatus` e `participationStatus` permanecem como texto porque a API pode
 * evoluir esses enums; a normalização segura ocorre na camada de apresentação.
 */
export interface ParticipantStudy {
  participantId: number;
  studyId: number;
  studyTitle: string;
  studyObjective: string;
  studyStatus: string;
  startDate: string;
  endDate: string;
  responsibleName: string;
  participationStatus: string;
  includedAt: string;
  withdrawnAt?: string | null;
  /** Solicitação de retirada voluntária mais recente; ausente se nunca houve. */
  withdrawalRequest?: ParticipantWithdrawalRequest | null;
  plannedVisits: PlannedVisit[];
}
