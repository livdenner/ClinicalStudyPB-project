import { apiRequest } from '../api/apiClient';
import { bearerHeader } from '../api/authorization';
import {
  isNonNullableString,
  isOptionalString,
  isPlannedActivity,
  isPositiveSafeInteger,
} from '../protocol/protocolValidation';
import type {
  ParticipantRescheduleRequest,
  ParticipantVisit,
  ParticipantVisits,
  VisitRescheduleRequestInput,
} from './visitTypes';

// A URL base configurada já termina em `/api`; os caminhos são relativos a ela.
const VISITS_PATH = 'me/visits';

/** Tamanho máximo do motivo do reagendamento aceito pela API (após trim). */
export const RESCHEDULE_REASON_MAX_LENGTH = 500;

/**
 * Erro disparado quando a resposta de `/me/visits` não segue o formato esperado
 * ou omite campos obrigatórios, evitando mascarar falha de contrato como ausência
 * de agendamentos ou histórico vazio.
 */
export class InvalidVisitsResponseError extends Error {
  constructor() {
    super('Resposta inválida ao consultar as visitas do participante.');
    this.name = 'InvalidVisitsResponseError';
  }
}

/**
 * Erro disparado quando a API confirma uma ação do RF19 (presença ou pedido de
 * reagendamento) com um corpo fora do contrato. A ação pode ter sido gravada,
 * então a tela deve reconsultar a visita em vez de repetir o envio.
 */
export class InvalidVisitActionResponseError extends Error {
  constructor() {
    super('Resposta inválida ao registrar a ação da visita.');
    this.name = 'InvalidVisitActionResponseError';
  }
}

function isOptionalPositiveSafeInteger(value: unknown): boolean {
  return value === undefined || value === null || isPositiveSafeInteger(value);
}

/** Valida a solicitação de reagendamento recebida da API (RF19). */
export function isParticipantRescheduleRequest(
  value: unknown,
): value is ParticipantRescheduleRequest {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    isPositiveSafeInteger(record.id) &&
    isPositiveSafeInteger(record.visitId) &&
    isNonNullableString(record.status) &&
    isNonNullableString(record.reason) &&
    isOptionalString(record.suggestedScheduledAt) &&
    isNonNullableString(record.createdAt) &&
    isOptionalString(record.decidedAt) &&
    isOptionalString(record.decisionNote) &&
    isOptionalPositiveSafeInteger(record.newScheduledVisitId) &&
    isOptionalString(record.newScheduledAt)
  );
}

function isOptionalRescheduleRequest(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    isParticipantRescheduleRequest(value)
  );
}

/** Valida uma visita do participante recebida da API (RF18 e RF19). */
export function isParticipantVisit(value: unknown): value is ParticipantVisit {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    isPositiveSafeInteger(record.id) &&
    isPositiveSafeInteger(record.studyId) &&
    isNonNullableString(record.studyTitle) &&
    isPositiveSafeInteger(record.participantId) &&
    isPositiveSafeInteger(record.plannedVisitId) &&
    isNonNullableString(record.plannedVisitName) &&
    isNonNullableString(record.scheduledAt) &&
    isNonNullableString(record.status) &&
    isOptionalString(record.outcomeAt) &&
    isOptionalString(record.cancellationReason) &&
    isOptionalString(record.presenceConfirmedAt) &&
    isOptionalRescheduleRequest(record.rescheduleRequest) &&
    Array.isArray(record.activities) &&
    record.activities.every(isPlannedActivity)
  );
}

function isParticipantVisitsResponse(
  value: unknown,
): value is ParticipantVisits {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    Array.isArray(record.upcoming) &&
    record.upcoming.every(isParticipantVisit) &&
    Array.isArray(record.history) &&
    record.history.every(isParticipantVisit)
  );
}

/**
 * Consulta as próximas visitas (`SCHEDULED`) e o histórico de desfechos
 * (`DONE`, `ABSENT`, `CANCELLED`) da conta autenticada em `GET /api/me/visits`.
 * A identidade vem exclusivamente do token enviado em `Authorization`.
 *
 * @param accessToken Token da sessão participante.
 * @param signal Sinal opcional para cancelar a consulta ao perder foco ou sair.
 * @returns Próximas visitas e histórico já separados pelo servidor.
 */
export async function getMyVisits(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ParticipantVisits> {
  const response = await apiRequest<unknown>(VISITS_PATH, {
    headers: bearerHeader(accessToken),
    signal,
  });

  if (!isParticipantVisitsResponse(response)) {
    throw new InvalidVisitsResponseError();
  }

  return response;
}

/**
 * Confirma a presença prevista em uma visita agendada da conta autenticada em
 * `POST /api/me/visits/{visitId}/confirmation` (RF19). A operação é idempotente
 * e não muda a situação da visita: confirmar presença não registra
 * comparecimento.
 *
 * @param visitId Visita agendada da conta.
 * @param accessToken Token da sessão participante.
 * @returns Visita atualizada, com `presenceConfirmedAt`.
 * @throws {ApiError} Quando a API recusa a confirmação (403, 404 ou 409).
 * @throws {InvalidVisitActionResponseError} Se a resposta vier fora do contrato.
 */
export async function confirmVisitPresence(
  visitId: number,
  accessToken: string,
): Promise<ParticipantVisit> {
  const response = await apiRequest<unknown>(
    `${VISITS_PATH}/${visitId}/confirmation`,
    {
      method: 'POST',
      headers: bearerHeader(accessToken),
    },
  );

  if (!isParticipantVisit(response)) {
    throw new InvalidVisitActionResponseError();
  }

  return response;
}

/**
 * Solicita o reagendamento de uma visita agendada da conta autenticada em
 * `POST /api/me/visits/{visitId}/reschedule-request` (RF19). A visita original
 * continua válida até a resposta da coordenação. O motivo é enviado sem espaços
 * nas extremidades; a data sugerida só é enviada quando informada.
 *
 * @param visitId Visita agendada da conta.
 * @param input Motivo obrigatório e data/hora sugerida opcional (ISO com fuso).
 * @param accessToken Token da sessão participante.
 * @returns Solicitação registrada, em `PENDING`.
 * @throws {ApiError} Quando a API recusa o pedido (400, 403, 404 ou 409).
 * @throws {InvalidVisitActionResponseError} Se a resposta vier fora do contrato.
 */
export async function requestVisitReschedule(
  visitId: number,
  input: VisitRescheduleRequestInput,
  accessToken: string,
): Promise<ParticipantRescheduleRequest> {
  const body: VisitRescheduleRequestInput = { reason: input.reason.trim() };
  if (input.suggestedScheduledAt) {
    body.suggestedScheduledAt = input.suggestedScheduledAt;
  }

  const response = await apiRequest<unknown>(
    `${VISITS_PATH}/${visitId}/reschedule-request`,
    {
      method: 'POST',
      headers: bearerHeader(accessToken),
      body,
    },
  );

  if (!isParticipantRescheduleRequest(response)) {
    throw new InvalidVisitActionResponseError();
  }

  return response;
}
