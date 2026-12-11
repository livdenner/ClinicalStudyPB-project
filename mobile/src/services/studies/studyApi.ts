import { apiRequest } from '../api/apiClient';
import { bearerHeader } from '../api/authorization';
import type { PlannedVisit } from '../protocol/protocolTypes';
import {
  isNonNullableString,
  isOptionalString,
  isPlannedActivity,
  isPositiveSafeInteger,
} from '../protocol/protocolValidation';
import type {
  ParticipantStudy,
  ParticipantWithdrawalRequest,
} from './studyTypes';

// A URL base configurada já termina em `/api`; os caminhos são relativos a ela.
const STUDIES_PATH = 'me/studies';

/** Tamanho máximo do motivo da retirada voluntária aceito pela API (após trim). */
export const WITHDRAWAL_REASON_MAX_LENGTH = 500;

/**
 * Erro disparado quando a resposta de `/me/studies` não segue o formato de
 * array esperado ou omite campos obrigatórios, evitando mascarar falha de
 * contrato como lista vazia ou protocolo sem visitas.
 */
export class InvalidStudiesResponseError extends Error {
  constructor() {
    super('Resposta inválida ao consultar os estudos do participante.');
    this.name = 'InvalidStudiesResponseError';
  }
}

/**
 * Erro disparado quando a API confirma a solicitação de retirada voluntária
 * com um corpo fora do contrato. A solicitação pode ter sido registrada, então
 * a tela deve reconsultar o estudo em vez de reenviar.
 */
export class InvalidWithdrawalRequestResponseError extends Error {
  constructor() {
    super('Resposta inválida ao solicitar a retirada voluntária.');
    this.name = 'InvalidWithdrawalRequestResponseError';
  }
}

/** Valida a solicitação de retirada voluntária recebida da API (RF20). */
export function isParticipantWithdrawalRequest(
  value: unknown,
): value is ParticipantWithdrawalRequest {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    isPositiveSafeInteger(record.id) &&
    isPositiveSafeInteger(record.participantId) &&
    isPositiveSafeInteger(record.studyId) &&
    isNonNullableString(record.status) &&
    isOptionalString(record.reason) &&
    isNonNullableString(record.requestedAt) &&
    isOptionalString(record.resolvedAt)
  );
}

function isOptionalWithdrawalRequest(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    isParticipantWithdrawalRequest(value)
  );
}

function isPlannedVisit(value: unknown): value is PlannedVisit {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    isPositiveSafeInteger(record.id) &&
    isPositiveSafeInteger(record.studyId) &&
    isNonNullableString(record.name) &&
    isNonNullableString(record.plannedDate) &&
    isPositiveSafeInteger(record.position) &&
    Array.isArray(record.activities) &&
    record.activities.every(isPlannedActivity)
  );
}

function isParticipantStudy(value: unknown): value is ParticipantStudy {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    isPositiveSafeInteger(record.participantId) &&
    isPositiveSafeInteger(record.studyId) &&
    isNonNullableString(record.studyTitle) &&
    isNonNullableString(record.studyObjective) &&
    isNonNullableString(record.studyStatus) &&
    isNonNullableString(record.startDate) &&
    isNonNullableString(record.endDate) &&
    isNonNullableString(record.responsibleName) &&
    isNonNullableString(record.participationStatus) &&
    isNonNullableString(record.includedAt) &&
    isOptionalString(record.withdrawnAt) &&
    isOptionalWithdrawalRequest(record.withdrawalRequest) &&
    Array.isArray(record.plannedVisits) &&
    record.plannedVisits.every(isPlannedVisit)
  );
}

/**
 * Lista os estudos em que a conta autenticada participa. A identidade vem
 * exclusivamente do token enviado no cabeçalho `Authorization`.
 *
 * @param accessToken Token da sessão participante.
 * @param signal Sinal opcional para cancelar a consulta ao perder foco ou sair.
 * @returns Participações ativas e retiradas, na ordem devolvida pelo servidor.
 */
export async function listMyStudies(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ParticipantStudy[]> {
  const response = await apiRequest<unknown>(STUDIES_PATH, {
    headers: bearerHeader(accessToken),
    signal,
  });

  if (!Array.isArray(response) || !response.every(isParticipantStudy)) {
    throw new InvalidStudiesResponseError();
  }

  return response;
}

/**
 * Solicita a retirada voluntária de uma participação da conta autenticada em
 * `POST /api/me/studies/{participantId}/withdrawal-request` (RF20). A
 * participação continua ativa até a coordenação efetivar a saída pelo RF16.
 * O motivo é opcional: espaços nas extremidades são removidos e motivo em
 * branco não é enviado.
 *
 * @param participantId Participação da conta no estudo.
 * @param reason Motivo informado pelo participante, se houver.
 * @param accessToken Token da sessão participante.
 * @returns Solicitação registrada, em `PENDING`.
 * @throws {ApiError} Quando a API recusa o pedido (400, 403, 404 ou 409).
 * @throws {InvalidWithdrawalRequestResponseError} Se a confirmação vier fora do contrato.
 */
export async function requestVoluntaryWithdrawal(
  participantId: number,
  reason: string | undefined,
  accessToken: string,
): Promise<ParticipantWithdrawalRequest> {
  const trimmedReason = reason?.trim() ?? '';
  const body = trimmedReason ? { reason: trimmedReason } : {};

  const response = await apiRequest<unknown>(
    `${STUDIES_PATH}/${participantId}/withdrawal-request`,
    {
      method: 'POST',
      headers: bearerHeader(accessToken),
      body,
    },
  );

  if (!isParticipantWithdrawalRequest(response)) {
    throw new InvalidWithdrawalRequestResponseError();
  }

  return response;
}
