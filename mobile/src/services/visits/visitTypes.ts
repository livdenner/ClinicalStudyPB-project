import type { PlannedActivity } from '../protocol/protocolTypes';

/** Estados possíveis de uma visita agendada devolvidos pelo backend. */
export const SCHEDULED_VISIT_STATUSES = [
  'SCHEDULED',
  'DONE',
  'ABSENT',
  'CANCELLED',
] as const;

/** Situação de comparecimento ou agendamento da visita no contrato da API. */
export type ScheduledVisitStatus = (typeof SCHEDULED_VISIT_STATUSES)[number];

/** Estados da solicitação de reagendamento devolvidos pelo backend (RF19). */
export const RESCHEDULE_REQUEST_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'DECLINED',
  'CANCELLED',
] as const;

/** Situação da solicitação de reagendamento no contrato da API. */
export type RescheduleRequestStatus =
  (typeof RESCHEDULE_REQUEST_STATUSES)[number];

/**
 * Solicitação de reagendamento mais recente de uma visita, na visão do
 * participante (`ParticipantRescheduleRequest`, RF19). `status` permanece como
 * texto e é normalizado na camada de apresentação.
 */
export interface ParticipantRescheduleRequest {
  id: number;
  visitId: number;
  status: string;
  reason: string;
  suggestedScheduledAt?: string | null;
  createdAt: string;
  decidedAt?: string | null;
  decisionNote?: string | null;
  newScheduledVisitId?: number | null;
  newScheduledAt?: string | null;
}

/** Corpo do pedido de reagendamento enviado pelo participante (RF19). */
export interface VisitRescheduleRequestInput {
  reason: string;
  /** Instante ISO 8601 com fuso; omitido quando o participante não sugerir data. */
  suggestedScheduledAt?: string;
}

/**
 * Visita agendada devolvida por `GET /api/me/visits`.
 * `status` permanece como texto porque a API pode evoluir o enum;
 * a normalização segura ocorre na camada de apresentação.
 */
export interface ParticipantVisit {
  id: number;
  studyId: number;
  studyTitle: string;
  participantId: number;
  plannedVisitId: number;
  plannedVisitName: string;
  scheduledAt: string;
  status: string;
  outcomeAt?: string | null;
  cancellationReason?: string | null;
  /** Instante da confirmação de presença prevista (RF19); não é desfecho. */
  presenceConfirmedAt?: string | null;
  /** Solicitação de reagendamento mais recente da visita (RF19). */
  rescheduleRequest?: ParticipantRescheduleRequest | null;
  activities: PlannedActivity[];
}

/** Resposta de `GET /api/me/visits` dividida em próximas visitas e histórico. */
export interface ParticipantVisits {
  upcoming: ParticipantVisit[];
  history: ParticipantVisit[];
}
