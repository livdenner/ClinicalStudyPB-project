import { ApiError } from '../services/api/apiClient';
import {
  formatDateTime,
  formatIsoWithOffset,
} from '../services/format/dateFormat';
import {
  InvalidVisitActionResponseError,
  InvalidVisitsResponseError,
} from '../services/visits/visitApi';
import {
  getPresenceConfirmationErrorMessage,
  getRescheduleRequestErrorMessage,
  getVisitLoadErrorMessage,
  PRESENCE_MESSAGES,
  RESCHEDULE_MESSAGES,
  rescheduleConfirmMessage,
  shouldReloadAfterVisitActionError,
  VISIT_ACTION_MESSAGES,
  VISIT_MESSAGES,
} from '../services/visits/visitErrors';
import {
  canConfirmVisitPresence,
  canRequestVisitReschedule,
  findParticipantVisitById,
  getRescheduleRequestStatusVisual,
  getVisitHighlights,
  getVisitStatusVisual,
  hasPendingRescheduleRequest,
  isOverdueScheduledVisit,
  isVisitInFuture,
  normalizeRescheduleRequestStatus,
  normalizeVisitStatus,
  parseVisitId,
  rescheduleRequestStatusLabel,
  visitStatusLabel,
} from '../services/visits/visitPresentation';
import type {
  ParticipantRescheduleRequest,
  ParticipantVisit,
  ParticipantVisits,
} from '../services/visits/visitTypes';
import { colors } from '../theme/colors';

// Instante de referência fixo para as regras do RF19.
const NOW = Date.parse('2026-12-05T12:00:00Z');

const futureVisit: ParticipantVisit = {
  id: 15,
  studyId: 1,
  studyTitle: 'Estudo A',
  participantId: 11,
  plannedVisitId: 3,
  plannedVisitName: 'Retorno',
  scheduledAt: '2027-03-10T12:00:00Z',
  status: 'SCHEDULED',
  activities: [],
};

function request(
  status: string,
  overrides: Partial<ParticipantRescheduleRequest> = {},
): ParticipantRescheduleRequest {
  return {
    id: 31,
    visitId: 15,
    status,
    reason: 'Viagem a trabalho',
    createdAt: '2026-12-03T12:15:00Z',
    ...overrides,
  };
}

describe('visitPresentation', () => {
  it('mapeia estados conhecidos e desconhecidos com rótulos e cores semânticas', () => {
    expect(visitStatusLabel('SCHEDULED')).toBe('Agendada');
    expect(getVisitStatusVisual('SCHEDULED')).toMatchObject({
      backgroundColor: colors.neutralSoft,
      borderColor: colors.neutralBorder,
      textColor: colors.neutral,
    });

    expect(visitStatusLabel('DONE')).toBe('Realizada');
    expect(getVisitStatusVisual('DONE')).toMatchObject({
      backgroundColor: colors.successSoft,
      textColor: colors.success,
    });

    expect(visitStatusLabel('ABSENT')).toBe('Ausente');
    expect(getVisitStatusVisual('ABSENT')).toMatchObject({
      backgroundColor: colors.warningSoft,
      textColor: colors.warning,
    });

    expect(visitStatusLabel('CANCELLED')).toBe('Cancelada');
    expect(getVisitStatusVisual('CANCELLED')).toMatchObject({
      backgroundColor: colors.errorSoft,
      textColor: colors.error,
    });

    expect(normalizeVisitStatus('UNKNOWN_VALUE')).toBe('UNKNOWN');
    expect(normalizeVisitStatus(null)).toBe('UNKNOWN');
    expect(normalizeVisitStatus(undefined)).toBe('UNKNOWN');
    expect(visitStatusLabel('UNKNOWN_VALUE')).toBe('Situação não reconhecida');
    expect(getVisitStatusVisual('UNKNOWN_VALUE')).toMatchObject({
      backgroundColor: colors.neutralSoft,
      textColor: colors.neutral,
    });
  });

  it('valida o identificador de visita vindo da rota sem aceitar texto arbitrário', () => {
    expect(parseVisitId('15')).toBe(15);
    expect(parseVisitId(['15', '99'])).toBe(15);
    expect(parseVisitId('0')).toBeNull();
    expect(parseVisitId('-5')).toBeNull();
    expect(parseVisitId('15abc')).toBeNull();
    expect(parseVisitId('9007199254740992')).toBeNull();
    expect(parseVisitId(undefined)).toBeNull();
    expect(parseVisitId(null)).toBeNull();
  });

  it('traduz erros ao carregar visitas sem vazar detalhes internos', () => {
    expect(
      getVisitLoadErrorMessage(new InvalidVisitsResponseError(), 'list'),
    ).toBe(VISIT_MESSAGES.invalidResponse);

    const forbidden = getVisitLoadErrorMessage(
      new ApiError('stack trace secreto', 403, 'FORBIDDEN'),
      'list',
    );
    expect(forbidden).toBe(VISIT_MESSAGES.forbidden);
    expect(forbidden).not.toContain('secreto');

    expect(getVisitLoadErrorMessage(new ApiError('down', 503), 'list')).toBe(
      VISIT_MESSAGES.serviceUnavailable,
    );
    expect(getVisitLoadErrorMessage(new ApiError('bad', 400), 'list')).toBe(
      VISIT_MESSAGES.listFailed,
    );
    expect(getVisitLoadErrorMessage(new Error('network'), 'list')).toBe(
      VISIT_MESSAGES.listFailed,
    );

    expect(getVisitLoadErrorMessage(new ApiError('not found', 404), 'detail')).toBe(
      VISIT_MESSAGES.detailFailed,
    );
    expect(getVisitLoadErrorMessage(new Error('timeout'), 'detail')).toBe(
      VISIT_MESSAGES.detailFailed,
    );
  });

  it('localiza visita por identificador entre próximas e histórico ou retorna null', () => {
    const visits: ParticipantVisits = {
      upcoming: [
        {
          id: 15,
          studyId: 1,
          studyTitle: 'Estudo A',
          participantId: 11,
          plannedVisitId: 3,
          plannedVisitName: 'Retorno',
          scheduledAt: '2027-03-10T12:00:00Z',
          status: 'SCHEDULED',
          activities: [],
        },
      ],
      history: [
        {
          id: 10,
          studyId: 1,
          studyTitle: 'Estudo A',
          participantId: 11,
          plannedVisitId: 1,
          plannedVisitName: 'Inicial',
          scheduledAt: '2027-01-10T12:00:00Z',
          status: 'DONE',
          outcomeAt: '2027-01-10T13:00:00Z',
          activities: [],
        },
      ],
    };

    expect(findParticipantVisitById(visits, 15)?.plannedVisitName).toBe(
      'Retorno',
    );
    expect(findParticipantVisitById(visits, 10)?.plannedVisitName).toBe(
      'Inicial',
    );
    expect(findParticipantVisitById(visits, 999)).toBeNull();
  });

  it('RF19: mapeia a situação do pedido de reagendamento com rótulos e cores semânticas', () => {
    expect(rescheduleRequestStatusLabel('PENDING')).toBe('Pendente');
    expect(getRescheduleRequestStatusVisual('PENDING')).toMatchObject({
      backgroundColor: colors.warningSoft,
      textColor: colors.warning,
    });

    expect(rescheduleRequestStatusLabel('ACCEPTED')).toBe('Aceito');
    expect(getRescheduleRequestStatusVisual('ACCEPTED')).toMatchObject({
      backgroundColor: colors.successSoft,
      textColor: colors.success,
    });

    expect(rescheduleRequestStatusLabel('DECLINED')).toBe('Recusado');
    expect(getRescheduleRequestStatusVisual('DECLINED')).toMatchObject({
      backgroundColor: colors.errorSoft,
      textColor: colors.error,
    });

    expect(rescheduleRequestStatusLabel('CANCELLED')).toBe('Cancelado');
    expect(getRescheduleRequestStatusVisual('CANCELLED')).toMatchObject({
      backgroundColor: colors.neutralSoft,
      textColor: colors.neutral,
    });

    for (const unknown of ['pending', 'EXPIRED', '', null, undefined]) {
      expect(normalizeRescheduleRequestStatus(unknown)).toBe('UNKNOWN');
      expect(rescheduleRequestStatusLabel(unknown)).toBe(
        'Situação não reconhecida',
      );
      expect(getRescheduleRequestStatusVisual(unknown)).toMatchObject({
        backgroundColor: colors.neutralSoft,
        textColor: colors.neutral,
      });
    }
  });

  it('RF19: distingue visita futura, visita agendada com data passada e data inválida', () => {
    expect(isVisitInFuture(futureVisit, NOW)).toBe(true);
    expect(isOverdueScheduledVisit(futureVisit, NOW)).toBe(false);

    const past = { ...futureVisit, scheduledAt: '2026-12-04T12:00:00Z' };
    expect(isVisitInFuture(past, NOW)).toBe(false);
    expect(isOverdueScheduledVisit(past, NOW)).toBe(true);

    // O próprio instante de agora já não é futuro.
    const now = { ...futureVisit, scheduledAt: new Date(NOW).toISOString() };
    expect(isVisitInFuture(now, NOW)).toBe(false);

    const invalid = { ...futureVisit, scheduledAt: 'sem data' };
    expect(isVisitInFuture(invalid, NOW)).toBe(false);

    // Visita com desfecho não é "agendada com data passada".
    expect(isOverdueScheduledVisit({ ...past, status: 'DONE' }, NOW)).toBe(
      false,
    );
  });

  it('RF19: oferece confirmar presença e pedir reagendamento só em visita agendada futura sem pedido pendente', () => {
    expect(canConfirmVisitPresence(futureVisit, NOW)).toBe(true);
    expect(canRequestVisitReschedule(futureVisit, NOW)).toBe(true);
    expect(hasPendingRescheduleRequest(futureVisit)).toBe(false);

    const confirmed = {
      ...futureVisit,
      presenceConfirmedAt: '2026-12-02T13:05:00Z',
    };
    expect(canConfirmVisitPresence(confirmed, NOW)).toBe(false);
    expect(canRequestVisitReschedule(confirmed, NOW)).toBe(true);

    const pending = { ...futureVisit, rescheduleRequest: request('PENDING') };
    expect(hasPendingRescheduleRequest(pending)).toBe(true);
    expect(canConfirmVisitPresence(pending, NOW)).toBe(false);
    expect(canRequestVisitReschedule(pending, NOW)).toBe(false);

    // Depois de uma resposta, a visita volta a aceitar as ações.
    for (const status of ['DECLINED', 'CANCELLED']) {
      const answered = { ...futureVisit, rescheduleRequest: request(status) };
      expect(hasPendingRescheduleRequest(answered)).toBe(false);
      expect(canConfirmVisitPresence(answered, NOW)).toBe(true);
      expect(canRequestVisitReschedule(answered, NOW)).toBe(true);
    }

    const blocked: ParticipantVisit[] = [
      { ...futureVisit, scheduledAt: '2026-12-04T12:00:00Z' },
      { ...futureVisit, status: 'DONE' },
      { ...futureVisit, status: 'ABSENT' },
      { ...futureVisit, status: 'CANCELLED' },
      { ...futureVisit, status: 'DESCONHECIDO' },
    ];
    for (const visit of blocked) {
      expect(canConfirmVisitPresence(visit, NOW)).toBe(false);
      expect(canRequestVisitReschedule(visit, NOW)).toBe(false);
    }
  });

  it('RF19: monta os destaques do card com a presença e a situação do pedido', () => {
    expect(getVisitHighlights(futureVisit)).toEqual([]);

    expect(
      getVisitHighlights({
        ...futureVisit,
        presenceConfirmedAt: '2026-12-02T13:05:00Z',
        rescheduleRequest: request('PENDING'),
      }),
    ).toEqual([
      { text: 'Presença confirmada', tone: 'success' },
      { text: 'Reagendamento em análise', tone: 'warning' },
    ]);

    const newScheduledAt = '2027-03-18T19:00:00Z';
    expect(
      getVisitHighlights({
        ...futureVisit,
        status: 'CANCELLED',
        presenceConfirmedAt: '2026-12-02T13:05:00Z',
        rescheduleRequest: request('ACCEPTED', { newScheduledAt }),
      }),
    ).toEqual([
      {
        text: `Reagendada para ${formatDateTime(newScheduledAt)}`,
        tone: 'success',
      },
    ]);
    expect(
      getVisitHighlights({
        ...futureVisit,
        status: 'CANCELLED',
        rescheduleRequest: request('ACCEPTED', { newScheduledAt: null }),
      }),
    ).toEqual([{ text: 'Reagendamento aceito', tone: 'success' }]);

    expect(
      getVisitHighlights({
        ...futureVisit,
        rescheduleRequest: request('DECLINED'),
      }),
    ).toEqual([{ text: 'Reagendamento recusado', tone: 'error' }]);
    expect(
      getVisitHighlights({
        ...futureVisit,
        status: 'DONE',
        rescheduleRequest: request('CANCELLED'),
      }),
    ).toEqual([{ text: 'Pedido de reagendamento cancelado', tone: 'neutral' }]);
    expect(
      getVisitHighlights({
        ...futureVisit,
        rescheduleRequest: request('EXPIRED'),
      }),
    ).toEqual([]);
  });

  it('RF19: traduz falhas da confirmação de presença pelo status e código, sem expor a API', () => {
    const conflict = (code?: string) =>
      new ApiError('detalhe interno', 409, code);

    expect(
      getPresenceConfirmationErrorMessage(conflict('VISIT_NOT_FUTURE')),
    ).toBe(VISIT_ACTION_MESSAGES.notFuture);
    expect(
      getPresenceConfirmationErrorMessage(conflict('VISIT_OUTCOME_FINAL')),
    ).toBe(VISIT_ACTION_MESSAGES.outcomeFinal);
    expect(
      getPresenceConfirmationErrorMessage(conflict('STUDY_READ_ONLY')),
    ).toBe(VISIT_ACTION_MESSAGES.studyReadOnly);
    expect(
      getPresenceConfirmationErrorMessage(conflict('PARTICIPANT_WITHDRAWN')),
    ).toBe(VISIT_ACTION_MESSAGES.participantWithdrawn);
    expect(getPresenceConfirmationErrorMessage(conflict())).toBe(
      VISIT_ACTION_MESSAGES.conflict,
    );
    expect(
      getPresenceConfirmationErrorMessage(new ApiError('detalhe interno', 404)),
    ).toBe(VISIT_ACTION_MESSAGES.notAvailable);
    expect(
      getPresenceConfirmationErrorMessage(
        new ApiError('detalhe interno', 403, 'FORBIDDEN'),
      ),
    ).toBe(PRESENCE_MESSAGES.forbidden);
    expect(
      getPresenceConfirmationErrorMessage(
        new ApiError('detalhe interno', 400, 'VALIDATION_ERROR'),
      ),
    ).toBe(PRESENCE_MESSAGES.rejected);

    for (const uncertain of [
      new ApiError('NullPointerException', 500),
      new ApiError('indisponível', 503),
      new TypeError('Network request failed'),
      new InvalidVisitActionResponseError(),
      new Error('erro interno'),
    ]) {
      expect(getPresenceConfirmationErrorMessage(uncertain)).toBe(
        PRESENCE_MESSAGES.uncertain,
      );
    }
  });

  it('RF19: traduz falhas do pedido de reagendamento pelo status e código, sem expor a API', () => {
    const error = (status: number, code?: string) =>
      new ApiError('detalhe interno', status, code);

    expect(
      getRescheduleRequestErrorMessage(
        error(400, 'RESCHEDULE_REASON_REQUIRED'),
      ),
    ).toBe(RESCHEDULE_MESSAGES.reasonRequired);
    expect(
      getRescheduleRequestErrorMessage(error(400, 'VISIT_DATE_NOT_FUTURE')),
    ).toBe(RESCHEDULE_MESSAGES.dateNotFutureApi);
    expect(
      getRescheduleRequestErrorMessage(
        error(400, 'VISIT_DATE_OUTSIDE_STUDY_PERIOD'),
      ),
    ).toBe(RESCHEDULE_MESSAGES.dateOutsidePeriod);
    // Motivo acima de 500 caracteres: código fora da lista do contrato.
    expect(
      getRescheduleRequestErrorMessage(error(400, 'INVALID_RESCHEDULE_REASON')),
    ).toBe(RESCHEDULE_MESSAGES.rejected);
    expect(getRescheduleRequestErrorMessage(error(400))).toBe(
      RESCHEDULE_MESSAGES.rejected,
    );

    expect(
      getRescheduleRequestErrorMessage(
        error(409, 'RESCHEDULE_REQUEST_ALREADY_PENDING'),
      ),
    ).toBe(RESCHEDULE_MESSAGES.alreadyPending);
    expect(
      getRescheduleRequestErrorMessage(error(409, 'VISIT_NOT_FUTURE')),
    ).toBe(VISIT_ACTION_MESSAGES.notFuture);
    expect(
      getRescheduleRequestErrorMessage(error(409, 'VISIT_OUTCOME_FINAL')),
    ).toBe(VISIT_ACTION_MESSAGES.outcomeFinal);
    expect(
      getRescheduleRequestErrorMessage(error(409, 'STUDY_READ_ONLY')),
    ).toBe(VISIT_ACTION_MESSAGES.studyReadOnly);
    expect(
      getRescheduleRequestErrorMessage(error(409, 'PARTICIPANT_WITHDRAWN')),
    ).toBe(VISIT_ACTION_MESSAGES.participantWithdrawn);
    expect(getRescheduleRequestErrorMessage(error(409))).toBe(
      VISIT_ACTION_MESSAGES.conflict,
    );

    expect(getRescheduleRequestErrorMessage(error(404))).toBe(
      VISIT_ACTION_MESSAGES.notAvailable,
    );
    expect(getRescheduleRequestErrorMessage(error(403, 'FORBIDDEN'))).toBe(
      RESCHEDULE_MESSAGES.forbidden,
    );
    expect(getRescheduleRequestErrorMessage(error(422))).toBe(
      RESCHEDULE_MESSAGES.rejected,
    );

    for (const uncertain of [
      new ApiError('NullPointerException', 500),
      new ApiError('indisponível', 503),
      new TypeError('Network request failed'),
      new InvalidVisitActionResponseError(),
      new Error('erro interno'),
    ]) {
      expect(getRescheduleRequestErrorMessage(uncertain)).toBe(
        RESCHEDULE_MESSAGES.uncertain,
      );
    }

    for (const message of [
      ...Object.values(VISIT_ACTION_MESSAGES),
      ...Object.values(PRESENCE_MESSAGES),
      ...Object.values(RESCHEDULE_MESSAGES),
    ]) {
      expect(message).not.toContain('detalhe interno');
      expect(message).not.toContain('NullPointerException');
    }
  });

  it('RF19: relê a visita só quando o estado remoto pode ter mudado', () => {
    for (const reload of [
      new ApiError('conflito', 409, 'RESCHEDULE_REQUEST_ALREADY_PENDING'),
      new ApiError('conflito', 409, 'VISIT_NOT_FUTURE'),
      new ApiError('não encontrado', 404),
      new ApiError('falha', 500),
      new TypeError('Network request failed'),
      new InvalidVisitActionResponseError(),
    ]) {
      expect(shouldReloadAfterVisitActionError(reload)).toBe(true);
    }

    for (const keep of [
      new ApiError('acesso negado', 403, 'FORBIDDEN'),
      new ApiError('inválido', 400, 'RESCHEDULE_REASON_REQUIRED'),
      new ApiError('inválido', 400, 'VISIT_DATE_OUTSIDE_STUDY_PERIOD'),
    ]) {
      expect(shouldReloadAfterVisitActionError(keep)).toBe(false);
    }
  });

  it('RF19: explica na confirmação o pedido com e sem data sugerida', () => {
    expect(rescheduleConfirmMessage('17/03/2027 14:00')).toBe(
      `Você vai pedir o reagendamento desta visita com a sugestão de 17/03/2027 14:00. ${RESCHEDULE_MESSAGES.currentStillValid}`,
    );
    expect(rescheduleConfirmMessage(null)).toBe(
      `Você vai pedir o reagendamento desta visita sem data sugerida. ${RESCHEDULE_MESSAGES.currentStillValid}`,
    );
  });

  it('RF19: converte a data sugerida para ISO 8601 com o fuso do aparelho', () => {
    const local = new Date(2027, 2, 17, 14, 5, 9);
    const iso = formatIsoWithOffset(local);

    expect(iso).toMatch(/^2027-03-17T14:05:09[+-]\d{2}:\d{2}$/);
    // O texto representa o mesmo instante escolhido.
    expect(Date.parse(iso)).toBe(local.getTime());

    const offsetSpy = jest.spyOn(Date.prototype, 'getTimezoneOffset');
    offsetSpy.mockReturnValue(180);
    expect(formatIsoWithOffset(local)).toMatch(/-03:00$/);
    offsetSpy.mockReturnValue(-330);
    expect(formatIsoWithOffset(local)).toMatch(/\+05:30$/);
    offsetSpy.mockReturnValue(0);
    expect(formatIsoWithOffset(local)).toMatch(/\+00:00$/);
    offsetSpy.mockRestore();
  });
});
