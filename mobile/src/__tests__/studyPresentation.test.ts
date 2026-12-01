import { ApiError } from '../services/api/apiClient';
import {
  formatCivilDate,
  formatDateTime,
} from '../services/format/dateFormat';
import {
  InvalidStudiesResponseError,
  InvalidWithdrawalRequestResponseError,
} from '../services/studies/studyApi';
import {
  getStudyLoadErrorMessage,
  getWithdrawalRequestErrorMessage,
  shouldReloadAfterWithdrawalRequestError,
  STUDY_MESSAGES,
  WITHDRAWAL_REQUEST_MESSAGES,
  withdrawalConfirmMessage,
} from '../services/studies/studyErrors';
import {
  canRequestVoluntaryWithdrawal,
  formatStudyPeriod,
  getParticipationStatusVisual,
  getStudyStatusVisual,
  hasPendingWithdrawalRequest,
  normalizeParticipationStatus,
  normalizeStudyStatus,
  normalizeWithdrawalRequestStatus,
  parseParticipantId,
  participationStatusLabel,
  studyStatusLabel,
} from '../services/studies/studyPresentation';
import type {
  ParticipantStudy,
  ParticipantWithdrawalRequest,
} from '../services/studies/studyTypes';
import { colors } from '../theme/colors';

const activeStudy: ParticipantStudy = {
  participantId: 11,
  studyId: 1,
  studyTitle: 'Acompanhamento de hipertensão',
  studyObjective: 'Avaliar a adesão ao acompanhamento fictício.',
  studyStatus: 'EXECUTION',
  startDate: '2027-01-01',
  endDate: '2027-12-31',
  responsibleName: 'Paula Pesquisadora',
  participationStatus: 'ACTIVE',
  includedAt: '2026-11-01T10:15:00-03:00',
  plannedVisits: [],
};

function withRequest(status: string): ParticipantStudy {
  const request: ParticipantWithdrawalRequest = {
    id: 5,
    participantId: 11,
    studyId: 1,
    status,
    requestedAt: '2026-11-29T21:00:00-03:00',
  };
  return { ...activeStudy, withdrawalRequest: request };
}

describe('studyPresentation', () => {
  it('mapeia estados conhecidos e desconhecidos conforme a tabela do PBI-24', () => {
    expect(studyStatusLabel('PLANNING')).toBe('Planejamento');
    expect(getStudyStatusVisual('PLANNING')).toMatchObject({
      backgroundColor: colors.surface,
      borderColor: colors.neutralBorder,
      textColor: colors.neutral,
    });

    expect(studyStatusLabel('RECRUITMENT')).toBe('Recrutamento');
    expect(getStudyStatusVisual('RECRUITMENT')).toMatchObject({
      backgroundColor: colors.studyRecruitmentSoft,
      textColor: colors.studyRecruitment,
    });

    expect(studyStatusLabel('EXECUTION')).toBe('Em execução');
    expect(getStudyStatusVisual('EXECUTION')).toMatchObject({
      backgroundColor: colors.infoSoft,
      textColor: colors.info,
    });

    expect(studyStatusLabel('CLOSED')).toBe('Encerrado');
    expect(getStudyStatusVisual('CLOSED')).toMatchObject({
      backgroundColor: colors.studyClosedSoft,
      textColor: colors.studyClosed,
    });

    expect(studyStatusLabel('CANCELLED')).toBe('Cancelado');
    expect(getStudyStatusVisual('CANCELLED')).toMatchObject({
      backgroundColor: colors.errorSoft,
      textColor: colors.error,
    });

    for (const unknown of ['ARCHIVED', '', null, undefined]) {
      expect(normalizeStudyStatus(unknown)).toBe('UNKNOWN');
      expect(studyStatusLabel(unknown)).toBe('Situação não reconhecida');
      expect(getStudyStatusVisual(unknown)).toMatchObject({
        backgroundColor: colors.neutralSoft,
        textColor: colors.neutral,
      });
    }
  });

  it('mantém a situação da participação separada do estado do estudo', () => {
    expect(participationStatusLabel('ACTIVE')).toBe('Participação ativa');
    expect(getParticipationStatusVisual('ACTIVE')).toMatchObject({
      backgroundColor: colors.infoSoft,
      textColor: colors.info,
    });

    expect(participationStatusLabel('WITHDRAWN')).toBe(
      'Participação retirada',
    );
    expect(getParticipationStatusVisual('WITHDRAWN')).toMatchObject({
      backgroundColor: colors.neutralSoft,
      textColor: colors.neutral,
    });

    expect(normalizeParticipationStatus('EXECUTION')).toBe('UNKNOWN');
    expect(participationStatusLabel(undefined)).toBe(
      'Participação não reconhecida',
    );
    expect(getParticipationStatusVisual(null)).toMatchObject({
      backgroundColor: colors.neutralSoft,
      textColor: colors.neutral,
    });

    for (const status of [
      'PLANNING',
      'RECRUITMENT',
      'EXECUTION',
      'CLOSED',
      'CANCELLED',
      'UNKNOWN',
    ]) {
      const visual = getStudyStatusVisual(status);
      expect(visual.backgroundColor).not.toBe(colors.successSoft);
      expect(visual.textColor).not.toBe(colors.success);
    }
  });

  it('traduz falhas de consulta sem expor mensagens internas da API', () => {
    const forbidden = new ApiError('detalhe interno', 403, 'FORBIDDEN');
    const serverError = new ApiError('NullPointerException', 500);
    const badRequest = new ApiError('stack trace', 400);

    expect(getStudyLoadErrorMessage(new InvalidStudiesResponseError())).toBe(
      STUDY_MESSAGES.invalidResponse,
    );
    expect(getStudyLoadErrorMessage(forbidden)).toBe(STUDY_MESSAGES.forbidden);
    expect(getStudyLoadErrorMessage(forbidden, 'detail')).toBe(
      STUDY_MESSAGES.forbidden,
    );
    expect(getStudyLoadErrorMessage(serverError)).toBe(
      STUDY_MESSAGES.serviceUnavailable,
    );
    expect(getStudyLoadErrorMessage(badRequest)).toBe(
      STUDY_MESSAGES.listFailed,
    );
    expect(getStudyLoadErrorMessage(badRequest, 'detail')).toBe(
      STUDY_MESSAGES.detailFailed,
    );
    expect(
      getStudyLoadErrorMessage(new TypeError('Network request failed')),
    ).toBe(STUDY_MESSAGES.listFailed);
    expect(
      getStudyLoadErrorMessage(
        new TypeError('Network request failed'),
        'detail',
      ),
    ).toBe(STUDY_MESSAGES.detailFailed);
    expect(getStudyLoadErrorMessage(new Error('erro interno'))).toBe(
      STUDY_MESSAGES.listFailed,
    );

    expect(getStudyLoadErrorMessage(forbidden)).not.toContain('detalhe interno');
    expect(getStudyLoadErrorMessage(serverError)).not.toContain(
      'NullPointerException',
    );
  });

  it('valida identificador de participação e formata período civil', () => {
    expect(parseParticipantId('11')).toBe(11);
    expect(parseParticipantId(['12', '13'])).toBe(12);
    expect(parseParticipantId(' 11')).toBeNull();
    expect(parseParticipantId('11.5')).toBeNull();
    expect(parseParticipantId('0')).toBeNull();
    expect(parseParticipantId('-4')).toBeNull();
    expect(parseParticipantId('abc')).toBeNull();
    expect(parseParticipantId(undefined)).toBeNull();

    expect(formatStudyPeriod('2027-01-01', '2027-12-31')).toBe(
      '01/01/2027 a 31/12/2027',
    );
    expect(formatStudyPeriod('2027-01-01', undefined)).toBe('01/01/2027');
    expect(formatStudyPeriod('invalida', '')).toBeNull();
  });

  it('formata data civil sem deslocamento por fuso e instante no fuso local', () => {
    expect(formatCivilDate('2027-02-01')).toBe('01/02/2027');
    expect(formatCivilDate('2026-13-01')).toBeNull();
    expect(formatCivilDate(undefined)).toBeNull();

    const local = new Date(2026, 10, 10, 14, 5, 0);
    expect(formatDateTime(local.toISOString())).toBe('10/11/2026 14:05');
    expect(formatDateTime('invalido')).toBeNull();
  });

  it('RF20: normaliza a situação da solicitação de retirada e identifica o pedido pendente', () => {
    expect(normalizeWithdrawalRequestStatus('PENDING')).toBe('PENDING');
    expect(normalizeWithdrawalRequestStatus('COMPLETED')).toBe('COMPLETED');
    expect(normalizeWithdrawalRequestStatus('CANCELLED')).toBe('CANCELLED');
    for (const unknown of ['pending', 'REJECTED', '', null, undefined]) {
      expect(normalizeWithdrawalRequestStatus(unknown)).toBe('UNKNOWN');
    }

    expect(hasPendingWithdrawalRequest(withRequest('PENDING'))).toBe(true);
    expect(hasPendingWithdrawalRequest(withRequest('COMPLETED'))).toBe(false);
    expect(hasPendingWithdrawalRequest(withRequest('CANCELLED'))).toBe(false);
    expect(hasPendingWithdrawalRequest(withRequest('OUTRO'))).toBe(false);
    expect(hasPendingWithdrawalRequest(activeStudy)).toBe(false);
    expect(
      hasPendingWithdrawalRequest({ ...activeStudy, withdrawalRequest: null }),
    ).toBe(false);
  });

  it('RF20: oferece a retirada só para participação ativa em estudo aberto e sem pedido pendente', () => {
    for (const studyStatus of ['PLANNING', 'RECRUITMENT', 'EXECUTION']) {
      expect(
        canRequestVoluntaryWithdrawal({ ...activeStudy, studyStatus }),
      ).toBe(true);
    }
    for (const studyStatus of ['CLOSED', 'CANCELLED', 'ARQUIVADO', '']) {
      expect(
        canRequestVoluntaryWithdrawal({ ...activeStudy, studyStatus }),
      ).toBe(false);
    }

    expect(
      canRequestVoluntaryWithdrawal({
        ...activeStudy,
        participationStatus: 'WITHDRAWN',
      }),
    ).toBe(false);
    expect(
      canRequestVoluntaryWithdrawal({
        ...activeStudy,
        participationStatus: 'SUSPENDED',
      }),
    ).toBe(false);
    expect(canRequestVoluntaryWithdrawal(withRequest('PENDING'))).toBe(false);
    // Um pedido já resolvido não impede um novo enquanto a participação estiver ativa.
    expect(canRequestVoluntaryWithdrawal(withRequest('CANCELLED'))).toBe(true);
  });

  it('RF20: traduz falhas da solicitação de retirada pelo status e código, sem expor a API', () => {
    const conflict = (code?: string) =>
      new ApiError('detalhe interno', 409, code);

    expect(
      getWithdrawalRequestErrorMessage(
        conflict('WITHDRAWAL_REQUEST_ALREADY_PENDING'),
      ),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.alreadyPending);
    expect(
      getWithdrawalRequestErrorMessage(
        conflict('PARTICIPANT_ALREADY_WITHDRAWN'),
      ),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.alreadyWithdrawn);
    expect(getWithdrawalRequestErrorMessage(conflict('STUDY_READ_ONLY'))).toBe(
      WITHDRAWAL_REQUEST_MESSAGES.studyReadOnly,
    );
    expect(getWithdrawalRequestErrorMessage(conflict('OUTRO_CONFLITO'))).toBe(
      WITHDRAWAL_REQUEST_MESSAGES.conflict,
    );
    expect(getWithdrawalRequestErrorMessage(conflict())).toBe(
      WITHDRAWAL_REQUEST_MESSAGES.conflict,
    );
    expect(
      getWithdrawalRequestErrorMessage(
        new ApiError('detalhe interno', 404, 'NOT_FOUND'),
      ),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.notAvailable);
    expect(
      getWithdrawalRequestErrorMessage(
        new ApiError('detalhe interno', 403, 'FORBIDDEN'),
      ),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.forbidden);
    expect(
      getWithdrawalRequestErrorMessage(
        new ApiError('detalhe interno', 400, 'VALIDATION_ERROR'),
      ),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.rejected);
    expect(
      getWithdrawalRequestErrorMessage(new ApiError('detalhe interno', 422)),
    ).toBe(WITHDRAWAL_REQUEST_MESSAGES.rejected);

    for (const uncertain of [
      new ApiError('NullPointerException', 500),
      new ApiError('indisponível', 503),
      new TypeError('Network request failed'),
      new InvalidWithdrawalRequestResponseError(),
      new Error('erro interno'),
    ]) {
      expect(getWithdrawalRequestErrorMessage(uncertain)).toBe(
        WITHDRAWAL_REQUEST_MESSAGES.uncertain,
      );
    }

    for (const message of Object.values(WITHDRAWAL_REQUEST_MESSAGES)) {
      expect(message).not.toContain('detalhe interno');
      expect(message).not.toContain('NullPointerException');
    }
  });

  it('RF20: relê o estudo só quando o estado remoto pode ter mudado', () => {
    for (const reload of [
      new ApiError('conflito', 409, 'WITHDRAWAL_REQUEST_ALREADY_PENDING'),
      new ApiError('conflito', 409, 'STUDY_READ_ONLY'),
      new ApiError('não encontrado', 404),
      new ApiError('falha', 500),
      new TypeError('Network request failed'),
      new InvalidWithdrawalRequestResponseError(),
    ]) {
      expect(shouldReloadAfterWithdrawalRequestError(reload)).toBe(true);
    }

    for (const keep of [
      new ApiError('acesso negado', 403, 'FORBIDDEN'),
      new ApiError('inválido', 400, 'VALIDATION_ERROR'),
    ]) {
      expect(shouldReloadAfterWithdrawalRequestError(keep)).toBe(false);
    }
  });

  it('RF20: explica na confirmação o efeito da solicitação de retirada', () => {
    const message = withdrawalConfirmMessage('Acompanhamento de hipertensão');

    expect(message).toContain('"Acompanhamento de hipertensão"');
    expect(message).toContain('cancelar as visitas futuras');
    expect(message).toContain('a sua participação continua ativa');
  });
});
