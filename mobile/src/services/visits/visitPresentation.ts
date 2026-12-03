import { type BadgeVisual, colors } from '../../theme/colors';
import { formatDateTime } from '../format/dateFormat';
import { parseRoutePositiveId } from '../protocol/protocolValidation';
import {
  type ParticipantVisit,
  type ParticipantVisits,
  RESCHEDULE_REQUEST_STATUSES,
  type RescheduleRequestStatus,
  SCHEDULED_VISIT_STATUSES,
  type ScheduledVisitStatus,
} from './visitTypes';

/** Situação da visita exibida na interface, incluindo valores desconhecidos. */
export type VisitDisplayStatus = ScheduledVisitStatus | 'UNKNOWN';

/** Rótulos visíveis das situações de visita conforme contrato do projeto. */
export const VISIT_STATUS_LABELS: Record<VisitDisplayStatus, string> = {
  SCHEDULED: 'Agendada',
  DONE: 'Realizada',
  ABSENT: 'Ausente',
  CANCELLED: 'Cancelada',
  UNKNOWN: 'Situação não reconhecida',
};

const VISIT_STATUS_VISUALS: Record<VisitDisplayStatus, BadgeVisual> = {
  SCHEDULED: {
    backgroundColor: colors.neutralSoft,
    borderColor: colors.neutralBorder,
    textColor: colors.neutral,
    symbol: '•',
  },
  DONE: {
    backgroundColor: colors.successSoft,
    textColor: colors.success,
    symbol: '✓',
  },
  ABSENT: {
    backgroundColor: colors.warningSoft,
    textColor: colors.warning,
    symbol: '!',
  },
  CANCELLED: {
    backgroundColor: colors.errorSoft,
    textColor: colors.error,
    symbol: '×',
  },
  UNKNOWN: {
    backgroundColor: colors.neutralSoft,
    textColor: colors.neutral,
    symbol: '•',
  },
};

function isKnownVisitStatus(value: unknown): value is ScheduledVisitStatus {
  return SCHEDULED_VISIT_STATUSES.includes(value as ScheduledVisitStatus);
}

/**
 * Normaliza a situação da visita devolvida pela API, convertendo valores não
 * reconhecidos em `UNKNOWN` sem inventar desfecho ou agendamento válido.
 */
export function normalizeVisitStatus(
  status: string | null | undefined,
): VisitDisplayStatus {
  return isKnownVisitStatus(status) ? status : 'UNKNOWN';
}

/** Rótulo traduzido da situação da visita normalizada. */
export function visitStatusLabel(status: string | null | undefined): string {
  return VISIT_STATUS_LABELS[normalizeVisitStatus(status)];
}

/** Aparência semântica da situação da visita (neutra, sucesso, atenção ou erro). */
export function getVisitStatusVisual(
  status: string | null | undefined,
): BadgeVisual {
  return VISIT_STATUS_VISUALS[normalizeVisitStatus(status)];
}

/**
 * Valida o identificador da visita recebido na rota antes de exibir detalhes.
 *
 * @param value Parâmetro recebido do Expo Router.
 * @returns Inteiro positivo seguro ou `null` quando inválido.
 */
export function parseVisitId(
  value: string | string[] | null | undefined,
): number | null {
  return parseRoutePositiveId(value);
}

/**
 * Localiza uma visita pelo identificador nas duas seções (`upcoming` e
 * `history`) devolvidas por `GET /api/me/visits`.
 */
export function findParticipantVisitById(
  visits: ParticipantVisits,
  visitId: number,
): ParticipantVisit | null {
  return (
    visits.upcoming.find((visit) => visit.id === visitId) ??
    visits.history.find((visit) => visit.id === visitId) ??
    null
  );
}

/** Situação do pedido de reagendamento exibida, incluindo desconhecidos (RF19). */
export type RescheduleRequestDisplayStatus =
  | RescheduleRequestStatus
  | 'UNKNOWN';

/** Rótulos visíveis da situação do pedido de reagendamento. */
export const RESCHEDULE_REQUEST_STATUS_LABELS: Record<
  RescheduleRequestDisplayStatus,
  string
> = {
  PENDING: 'Pendente',
  ACCEPTED: 'Aceito',
  DECLINED: 'Recusado',
  CANCELLED: 'Cancelado',
  UNKNOWN: 'Situação não reconhecida',
};

const RESCHEDULE_REQUEST_STATUS_VISUALS: Record<
  RescheduleRequestDisplayStatus,
  BadgeVisual
> = {
  PENDING: {
    backgroundColor: colors.warningSoft,
    textColor: colors.warning,
    symbol: '…',
  },
  ACCEPTED: {
    backgroundColor: colors.successSoft,
    textColor: colors.success,
    symbol: '✓',
  },
  DECLINED: {
    backgroundColor: colors.errorSoft,
    textColor: colors.error,
    symbol: '×',
  },
  CANCELLED: {
    backgroundColor: colors.neutralSoft,
    textColor: colors.neutral,
    symbol: '•',
  },
  UNKNOWN: {
    backgroundColor: colors.neutralSoft,
    textColor: colors.neutral,
    symbol: '•',
  },
};

function isKnownRescheduleRequestStatus(
  value: unknown,
): value is RescheduleRequestStatus {
  return RESCHEDULE_REQUEST_STATUSES.includes(value as RescheduleRequestStatus);
}

/**
 * Normaliza a situação do pedido de reagendamento devolvida pela API,
 * convertendo valores não reconhecidos em `UNKNOWN`.
 */
export function normalizeRescheduleRequestStatus(
  status: string | null | undefined,
): RescheduleRequestDisplayStatus {
  return isKnownRescheduleRequestStatus(status) ? status : 'UNKNOWN';
}

/** Rótulo traduzido da situação do pedido de reagendamento. */
export function rescheduleRequestStatusLabel(
  status: string | null | undefined,
): string {
  return RESCHEDULE_REQUEST_STATUS_LABELS[
    normalizeRescheduleRequestStatus(status)
  ];
}

/** Aparência semântica da situação do pedido de reagendamento. */
export function getRescheduleRequestStatusVisual(
  status: string | null | undefined,
): BadgeVisual {
  return RESCHEDULE_REQUEST_STATUS_VISUALS[
    normalizeRescheduleRequestStatus(status)
  ];
}

/**
 * Indica se a visita está agendada para depois do instante informado. A lista
 * `upcoming` da API também traz visitas `SCHEDULED` com data já passada e ainda
 * sem desfecho; nelas a API recusa as ações do RF19 com `VISIT_NOT_FUTURE`.
 */
export function isVisitInFuture(
  visit: ParticipantVisit,
  now: number = Date.now(),
): boolean {
  const scheduledAt = Date.parse(visit.scheduledAt);
  return !Number.isNaN(scheduledAt) && scheduledAt > now;
}

/** Indica se a visita tem pedido de reagendamento aguardando a coordenação. */
export function hasPendingRescheduleRequest(visit: ParticipantVisit): boolean {
  return (
    normalizeRescheduleRequestStatus(visit.rescheduleRequest?.status) ===
    'PENDING'
  );
}

/** Visita ainda `SCHEDULED` cuja data já passou, sem desfecho registrado. */
export function isOverdueScheduledVisit(
  visit: ParticipantVisit,
  now: number = Date.now(),
): boolean {
  return (
    normalizeVisitStatus(visit.status) === 'SCHEDULED' &&
    !isVisitInFuture(visit, now)
  );
}

function acceptsVisitActions(visit: ParticipantVisit, now: number): boolean {
  return (
    normalizeVisitStatus(visit.status) === 'SCHEDULED' &&
    isVisitInFuture(visit, now) &&
    !hasPendingRescheduleRequest(visit)
  );
}

/**
 * Indica se "Confirmar presença" pode ser oferecido: visita `SCHEDULED`
 * futura, ainda não confirmada e sem pedido de reagendamento pendente.
 */
export function canConfirmVisitPresence(
  visit: ParticipantVisit,
  now: number = Date.now(),
): boolean {
  return acceptsVisitActions(visit, now) && !visit.presenceConfirmedAt;
}

/**
 * Indica se "Solicitar reagendamento" pode ser oferecido: visita `SCHEDULED`
 * futura e sem pedido de reagendamento pendente.
 */
export function canRequestVisitReschedule(
  visit: ParticipantVisit,
  now: number = Date.now(),
): boolean {
  return acceptsVisitActions(visit, now);
}

/** Destaque curto do RF19 exibido no card da lista de visitas. */
export interface VisitHighlight {
  text: string;
  tone: 'success' | 'warning' | 'error' | 'neutral';
}

/**
 * Monta os destaques do RF19 para o card da lista: presença confirmada em
 * visita agendada e situação do pedido de reagendamento mais recente.
 */
export function getVisitHighlights(visit: ParticipantVisit): VisitHighlight[] {
  const highlights: VisitHighlight[] = [];

  if (
    normalizeVisitStatus(visit.status) === 'SCHEDULED' &&
    visit.presenceConfirmedAt
  ) {
    highlights.push({ text: 'Presença confirmada', tone: 'success' });
  }

  const request = visit.rescheduleRequest;
  switch (normalizeRescheduleRequestStatus(request?.status)) {
    case 'PENDING':
      highlights.push({ text: 'Reagendamento em análise', tone: 'warning' });
      break;
    case 'ACCEPTED': {
      const newDate = formatDateTime(request?.newScheduledAt);
      highlights.push({
        text: newDate ? `Reagendada para ${newDate}` : 'Reagendamento aceito',
        tone: 'success',
      });
      break;
    }
    case 'DECLINED':
      highlights.push({ text: 'Reagendamento recusado', tone: 'error' });
      break;
    case 'CANCELLED':
      highlights.push({
        text: 'Pedido de reagendamento cancelado',
        tone: 'neutral',
      });
      break;
    default:
      break;
  }

  return highlights;
}
