import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  act,
  fireEvent,
  renderRouter,
  screen,
  testRouter,
  waitFor,
} from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import RootLayout from '../app/_layout';
import ActivationScreen from '../app/activation';
import ChangePasswordScreen from '../app/change-password';
import HomeScreen from '../app/index';
import InvitationDetailScreen from '../app/invitations/[candidateId]';
import InvitationsScreen from '../app/invitations/index';
import LoginScreen from '../app/login';
import StudiesScreen from '../app/studies/index';
import StudyDetailScreen from '../app/studies/[participantId]';
import VisitDetailScreen from '../app/visits/[visitId]';
import VisitsScreen from '../app/visits/index';
import { ApiError } from '../services/api/apiClient';
import * as authApi from '../services/auth/authApi';
import { AUTH_MESSAGES } from '../services/auth/authErrors';
import {
  formatDateTime,
  formatIsoWithOffset,
} from '../services/format/dateFormat';
import * as invitationApi from '../services/invitations/invitationApi';
import * as studyApi from '../services/studies/studyApi';
import * as visitApi from '../services/visits/visitApi';
import { InvalidVisitActionResponseError } from '../services/visits/visitApi';
import {
  PRESENCE_MESSAGES,
  RESCHEDULE_MESSAGES,
  rescheduleConfirmMessage,
  VISIT_ACTION_MESSAGES,
  VISIT_MESSAGES,
} from '../services/visits/visitErrors';
import type {
  ParticipantRescheduleRequest,
  ParticipantVisit,
} from '../services/visits/visitTypes';

jest.mock('expo-secure-store', () => ({
  isAvailableAsync: jest.fn(),
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('../services/auth/authApi', () => ({
  activateAccountWithCode: jest.fn(),
  loginWithPassword: jest.fn(),
  changeAccountPassword: jest.fn(),
  logoutSession: jest.fn(),
}));

jest.mock('../services/studies/studyApi', () => ({
  ...jest.requireActual<typeof import('../services/studies/studyApi')>(
    '../services/studies/studyApi',
  ),
  listMyStudies: jest.fn(),
}));

jest.mock('../services/invitations/invitationApi', () => ({
  listInvitations: jest.fn(),
  getInvitation: jest.fn(),
  decideInvitation: jest.fn(),
}));

jest.mock('../services/visits/visitApi', () => ({
  ...jest.requireActual<typeof import('../services/visits/visitApi')>(
    '../services/visits/visitApi',
  ),
  getMyVisits: jest.fn(),
  confirmVisitPresence: jest.fn(),
  requestVisitReschedule: jest.fn(),
}));

// As roletas nativas do iOS viram uma View com as mesmas props, para o teste
// escolher a data como o sistema faria (`onValueChange`).
jest.mock('@react-native-community/datetimepicker', () => {
  const actual = jest.requireActual<
    typeof import('@react-native-community/datetimepicker')
  >('@react-native-community/datetimepicker');
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { View } =
    jest.requireActual<typeof import('react-native')>('react-native');

  function DateTimePickerStub(props: Record<string, unknown>) {
    return createElement(View, { ...props, testID: 'native-date-picker' });
  }

  return { __esModule: true, ...actual, default: DateTimePickerStub };
});

const secureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const auth = authApi as jest.Mocked<typeof authApi>;
const studies = studyApi as jest.Mocked<typeof studyApi>;
const invitations = invitationApi as jest.Mocked<typeof invitationApi>;
const api = visitApi as jest.Mocked<typeof visitApi>;

const TOKEN = 'header.payload.signature';
const DAY = 86_400_000;
const CONFIRM_PRESENCE = 'Confirmar presença';
const CONFIRM_PRESENCE_HINT = 'Registra que você pretende comparecer à visita';
const REQUEST_RESCHEDULE = 'Solicitar reagendamento';
const SEND_REQUEST = 'Enviar pedido';
const SEND_REQUEST_DIALOG = RESCHEDULE_MESSAGES.confirmTitle;
const REASON_FIELD = 'reschedule-reason';
const DATE_FIELD = 'suggested-date-time';
const DATE_PLACEHOLDER = 'Toque para escolher a data e a hora';

/** Dia futuro relativo a hoje, no horário local indicado. */
function daysFromNow(days: number, hours: number, minutes = 0): Date {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function label(value: string | null | undefined): string {
  return formatDateTime(value) as string;
}

const scheduledVisit: ParticipantVisit = {
  id: 15,
  studyId: 1,
  studyTitle: 'Acompanhamento de hipertensão',
  participantId: 11,
  plannedVisitId: 3,
  plannedVisitName: 'Visita de retorno',
  scheduledAt: daysFromNow(30, 14, 30).toISOString(),
  status: 'SCHEDULED',
  activities: [],
};

const otherVisit: ParticipantVisit = {
  ...scheduledVisit,
  id: 16,
  plannedVisitId: 4,
  plannedVisitName: 'Controle trimestral',
  scheduledAt: daysFromNow(60, 9, 0).toISOString(),
};

const overdueVisit: ParticipantVisit = {
  ...scheduledVisit,
  scheduledAt: daysFromNow(-1, 14, 30).toISOString(),
};

const PRESENCE_CONFIRMED_AT = new Date(2026, 11, 2, 10, 5, 0).toISOString();

const confirmedVisit: ParticipantVisit = {
  ...scheduledVisit,
  presenceConfirmedAt: PRESENCE_CONFIRMED_AT,
};

function rescheduleRequest(
  overrides: Partial<ParticipantRescheduleRequest> = {},
): ParticipantRescheduleRequest {
  return {
    id: 31,
    visitId: 15,
    status: 'PENDING',
    reason: 'Viagem a trabalho',
    createdAt: new Date(2026, 11, 3, 9, 15, 0).toISOString(),
    ...overrides,
  };
}

const pendingVisit: ParticipantVisit = {
  ...scheduledVisit,
  rescheduleRequest: rescheduleRequest(),
};

let storedValue: string | null = null;

beforeEach(() => {
  auth.activateAccountWithCode.mockReset();
  auth.loginWithPassword.mockReset();
  auth.changeAccountPassword.mockReset();
  auth.logoutSession.mockReset();
  studies.listMyStudies.mockReset();
  invitations.listInvitations.mockReset();
  invitations.getInvitation.mockReset();
  invitations.decideInvitation.mockReset();
  api.getMyVisits.mockReset();
  api.confirmVisitPresence.mockReset();
  api.requestVisitReschedule.mockReset();
  secureStore.isAvailableAsync.mockReset();
  secureStore.getItemAsync.mockReset();
  secureStore.setItemAsync.mockReset();
  secureStore.deleteItemAsync.mockReset();

  storedValue = null;

  auth.logoutSession.mockResolvedValue(undefined);
  secureStore.isAvailableAsync.mockResolvedValue(true);
  secureStore.getItemAsync.mockImplementation(async () => storedValue);
  secureStore.setItemAsync.mockImplementation(async (_key, value) => {
    storedValue = value;
  });
  secureStore.deleteItemAsync.mockImplementation(async () => {
    storedValue = null;
  });
});

function storeSession(): void {
  storedValue = JSON.stringify({
    version: 1,
    accessToken: TOKEN,
    expiresAt: Date.now() + 3_600_000,
    user: {
      id: 7,
      name: 'Raffael Souza',
      email: 'raffael@exemplo.test',
      role: 'PARTICIPANT',
      active: true,
      mustChangePassword: false,
    },
  });
}

/** Responde `GET me/visits` com as visitas em Próximas e no Histórico. */
function visitsResponse(
  upcoming: ParticipantVisit[],
  history: ParticipantVisit[] = [],
) {
  return { upcoming, history };
}

async function renderApp(initialUrl: string) {
  return renderRouter(
    {
      _layout: RootLayout,
      login: LoginScreen,
      activation: ActivationScreen,
      index: HomeScreen,
      'studies/index': StudiesScreen,
      'studies/[participantId]': StudyDetailScreen,
      'visits/index': VisitsScreen,
      'visits/[visitId]': VisitDetailScreen,
      'change-password': ChangePasswordScreen,
      'invitations/index': InvitationsScreen,
      'invitations/[candidateId]': InvitationDetailScreen,
    },
    { initialUrl },
  );
}

async function renderAuthenticatedAt(pathname: string) {
  const result = await renderApp('/');
  await screen.findByText(/Olá, Raffael!/);
  await testRouter.push(pathname);
  return result;
}

/** Abre o detalhe da visita 15 e o formulário de reagendamento. */
async function openRescheduleForm(): Promise<void> {
  await renderAuthenticatedAt('/visits/15');
  await fireEvent.press(await screen.findByText(REQUEST_RESCHEDULE));
  expect(screen.getByTestId(REASON_FIELD)).toBeTruthy();
}

/** Escolhe a data nas roletas (iOS) e confirma com "Usar esta data". */
async function chooseSuggestedDate(date: Date): Promise<void> {
  await fireEvent.press(screen.getByTestId(DATE_FIELD));
  const event: DateTimePickerEvent = {
    type: 'set',
    nativeEvent: { timestamp: date.getTime(), utcOffset: 0 },
  };
  await fireEvent(
    screen.getByTestId('native-date-picker'),
    'valueChange',
    event,
    date,
  );
  await fireEvent.press(screen.getByText('Usar esta data'));
}

/** Preenche o motivo, revisa e chega ao diálogo de confirmação. */
async function openRescheduleConfirmation(reason: string): Promise<void> {
  await openRescheduleForm();
  await fireEvent.changeText(screen.getByTestId(REASON_FIELD), reason);
  await fireEvent.press(screen.getByText('Continuar'));
  expect(screen.getByText(SEND_REQUEST_DIALOG)).toBeTruthy();
}

describe('RF19 — confirmação de presença no detalhe da visita', () => {
  it('RF19: confirma a presença, exibe a data da confirmação e mantém o reagendamento disponível', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.confirmVisitPresence.mockResolvedValue(confirmedVisit);

    await renderAuthenticatedAt('/visits/15');

    expect(await screen.findByText(PRESENCE_MESSAGES.intro)).toBeTruthy();
    expect(screen.queryByText(/Presença confirmada/)).toBeNull();

    await fireEvent.press(screen.getByText(CONFIRM_PRESENCE));

    expect(
      await screen.findByText(
        `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
      ),
    ).toBeTruthy();
    expect(screen.getByText(PRESENCE_MESSAGES.confirmedNote)).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.queryByText(PRESENCE_MESSAGES.intro)).toBeNull();
    // Confirmar presença não muda a situação da visita.
    expect(screen.getByText('Agendada')).toBeTruthy();
    expect(screen.getByText(REQUEST_RESCHEDULE)).toBeTruthy();

    expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
    expect(api.confirmVisitPresence).toHaveBeenCalledWith(15, TOKEN);
    expect(api.getMyVisits).toHaveBeenCalledTimes(1);
  });

  it('RF19: mostra a presença já confirmada na lista e no detalhe sem oferecer nova confirmação', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([confirmedVisit]));

    await renderAuthenticatedAt('/visits');

    expect(await screen.findByText('Presença confirmada')).toBeTruthy();
    await fireEvent.press(
      screen.getByLabelText(
        'Visita de retorno. Agendada. Acompanhamento de hipertensão. Presença confirmada',
      ),
    );

    await waitFor(() => expect(screen).toHavePathname('/visits/15'));
    expect(
      await screen.findByText(
        `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
      ),
    ).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.getByText(REQUEST_RESCHEDULE)).toBeTruthy();
    expect(api.confirmVisitPresence).not.toHaveBeenCalled();
  });

  it('RF19: mantém uma única confirmação enquanto o envio está em andamento', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    let resolveConfirmation: ((value: ParticipantVisit) => void) | undefined;
    api.confirmVisitPresence.mockImplementation(
      () =>
        new Promise<ParticipantVisit>((resolve) => {
          resolveConfirmation = resolve;
        }),
    );

    await renderAuthenticatedAt('/visits/15');
    await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

    // Durante o envio, o botão vira indicador e o reagendamento fica bloqueado.
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    await fireEvent.press(screen.getByHintText(CONFIRM_PRESENCE_HINT));
    await fireEvent.press(screen.getByText(REQUEST_RESCHEDULE));
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveConfirmation?.(confirmedVisit);
    });

    expect(
      await screen.findByText(
        `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
      ),
    ).toBeTruthy();
    expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
  });

  it('RF19: descarta a confirmação tardia quando o usuário troca de visita durante o envio', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(
      visitsResponse([scheduledVisit, otherVisit]),
    );
    let resolveConfirmation: ((value: ParticipantVisit) => void) | undefined;
    api.confirmVisitPresence.mockImplementation(
      () =>
        new Promise<ParticipantVisit>((resolve) => {
          resolveConfirmation = resolve;
        }),
    );

    await renderAuthenticatedAt('/visits/15');
    await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

    await testRouter.replace('/visits/16');
    expect(await screen.findByText('Controle trimestral')).toBeTruthy();

    await act(async () => {
      resolveConfirmation?.(confirmedVisit);
    });

    expect(screen.queryByText(/Presença confirmada/)).toBeNull();
    expect(screen.getByText(CONFIRM_PRESENCE)).toBeTruthy();
  });

  it('RF19: visita agendada com data já passada avisa que as ações não estão mais disponíveis', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([overdueVisit]));

    await renderAuthenticatedAt('/visits/15');

    expect(
      await screen.findByText(VISIT_ACTION_MESSAGES.pastVisit),
    ).toBeTruthy();
    expect(screen.getByText('Agendada')).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
  });

  it.each([
    ['VISIT_NOT_FUTURE', VISIT_ACTION_MESSAGES.notFuture],
    ['STUDY_READ_ONLY', VISIT_ACTION_MESSAGES.studyReadOnly],
    ['PARTICIPANT_WITHDRAWN', VISIT_ACTION_MESSAGES.participantWithdrawn],
    ['OUTRO_CONFLITO', VISIT_ACTION_MESSAGES.conflict],
  ])(
    'RF19: trata 409 %s na confirmação relendo a visita sem reenviar',
    async (code, message) => {
      storeSession();
      api.getMyVisits
        .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
        .mockResolvedValueOnce(visitsResponse([overdueVisit]));
      api.confirmVisitPresence.mockRejectedValue(
        new ApiError('detalhe interno', 409, code),
      );

      await renderAuthenticatedAt('/visits/15');
      await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

      expect(await screen.findByText(message)).toBeTruthy();
      expect(
        await screen.findByText(VISIT_ACTION_MESSAGES.pastVisit),
      ).toBeTruthy();
      expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
      expect(screen.queryByText('detalhe interno')).toBeNull();
      expect(api.getMyVisits).toHaveBeenCalledTimes(2);
      expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
    },
  );

  it('RF19: trata 409 VISIT_OUTCOME_FINAL mostrando a visita já finalizada após reler', async () => {
    storeSession();
    const doneVisit: ParticipantVisit = {
      ...scheduledVisit,
      status: 'DONE',
      outcomeAt: new Date(2026, 11, 4, 15, 0, 0).toISOString(),
    };
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([], [doneVisit]));
    api.confirmVisitPresence.mockRejectedValue(
      new ApiError('detalhe interno', 409, 'VISIT_OUTCOME_FINAL'),
    );

    await renderAuthenticatedAt('/visits/15');
    await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

    expect(
      await screen.findByText(VISIT_ACTION_MESSAGES.outcomeFinal),
    ).toBeTruthy();
    expect(
      await screen.findByText(VISIT_MESSAGES.finalizedOutcomeNotice),
    ).toBeTruthy();
    expect(screen.getByText('Realizada')).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
  });

  it('RF19: trata 404 na confirmação relendo e mostrando que a visita não está disponível', async () => {
    storeSession();
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([]));
    api.confirmVisitPresence.mockRejectedValue(
      new ApiError('detalhe interno', 404),
    );

    await renderAuthenticatedAt('/visits/15');
    await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

    expect(await screen.findByText(VISIT_MESSAGES.notAvailable)).toBeTruthy();
    expect(screen.getByText('Voltar às visitas')).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(api.getMyVisits).toHaveBeenCalledTimes(2);
    expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      '403',
      new ApiError('detalhe interno', 403, 'FORBIDDEN'),
      PRESENCE_MESSAGES.forbidden,
    ],
    [
      '400',
      new ApiError('detalhe interno', 400, 'VALIDATION_ERROR'),
      PRESENCE_MESSAGES.rejected,
    ],
  ])(
    'RF19: trata %s na confirmação sem reler e permite tentar de novo',
    async (_status, error, message) => {
      storeSession();
      api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
      api.confirmVisitPresence
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(confirmedVisit);

      await renderAuthenticatedAt('/visits/15');
      await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

      expect(await screen.findByText(message)).toBeTruthy();
      expect(screen.queryByText('detalhe interno')).toBeNull();
      expect(screen.queryByText(/Presença confirmada/)).toBeNull();
      expect(api.getMyVisits).toHaveBeenCalledTimes(1);

      // Nova tentativa limpa o erro anterior.
      await fireEvent.press(screen.getByText(CONFIRM_PRESENCE));

      expect(
        await screen.findByText(
          `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
        ),
      ).toBeTruthy();
      expect(screen.queryByText(message)).toBeNull();
      expect(api.confirmVisitPresence).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    ['falha de rede', new TypeError('Network request failed')],
    ['erro 5xx', new ApiError('NullPointerException', 503)],
    ['resposta fora do contrato', new InvalidVisitActionResponseError()],
  ])(
    'RF19: %s na confirmação não anuncia sucesso, relê a visita e não reenvia',
    async (_case, error) => {
      storeSession();
      api.getMyVisits
        .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
        .mockResolvedValueOnce(visitsResponse([confirmedVisit]));
      api.confirmVisitPresence.mockRejectedValue(error);

      await renderAuthenticatedAt('/visits/15');
      await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

      expect(await screen.findByText(PRESENCE_MESSAGES.uncertain)).toBeTruthy();
      // A releitura mostra que a confirmação tinha sido gravada.
      expect(
        await screen.findByText(
          `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
        ),
      ).toBeTruthy();
      expect(screen.queryByText('NullPointerException')).toBeNull();
      expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
      expect(api.getMyVisits).toHaveBeenCalledTimes(2);
      expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
    },
  );

  it('RF02/RF19: leva ao login quando a sessão expira com 401 na confirmação, sem erro adicional', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.confirmVisitPresence.mockRejectedValue(
      new ApiError('não autorizado', 401),
    );

    await renderAuthenticatedAt('/visits/15');
    await fireEvent.press(await screen.findByText(CONFIRM_PRESENCE));

    expect(await screen.findByText(AUTH_MESSAGES.sessionExpired)).toBeTruthy();
    await waitFor(() => expect(screen).toHavePathname('/login'));
    await waitFor(() => expect(storedValue).toBeNull());
    expect(screen.queryByText(PRESENCE_MESSAGES.uncertain)).toBeNull();
    expect(screen.queryByText(PRESENCE_MESSAGES.rejected)).toBeNull();
    expect(api.confirmVisitPresence).toHaveBeenCalledTimes(1);
  });
});

describe('RF19 — pedido de reagendamento no detalhe da visita', () => {
  it('RF19: envia o pedido sem data sugerida após a confirmação e mostra o pedido pendente', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.requestVisitReschedule.mockResolvedValue(rescheduleRequest());

    await renderAuthenticatedAt('/visits/15');
    expect(await screen.findByText(RESCHEDULE_MESSAGES.intro)).toBeTruthy();
    await fireEvent.press(screen.getByText(REQUEST_RESCHEDULE));

    expect(
      screen.getByText(RESCHEDULE_MESSAGES.currentStillValid),
    ).toBeTruthy();
    expect(screen.getByText(RESCHEDULE_MESSAGES.reasonHint)).toBeTruthy();
    expect(screen.getByText(RESCHEDULE_MESSAGES.dateHint)).toBeTruthy();
    expect(screen.getByText(DATE_PLACEHOLDER)).toBeTruthy();
    expect(screen.getByTestId(REASON_FIELD).props.value).toBe('');
    expect(screen.getByTestId(REASON_FIELD).props.maxLength).toBe(500);
    // O botão dá lugar ao formulário, que usa o mesmo texto como título.
    expect(
      screen.queryByRole('button', { name: REQUEST_RESCHEDULE }),
    ).toBeNull();
    expect(
      screen.getByRole('header', { name: REQUEST_RESCHEDULE }),
    ).toBeTruthy();

    await fireEvent.changeText(
      screen.getByTestId(REASON_FIELD),
      '  Viagem a trabalho  ',
    );
    await fireEvent.press(screen.getByText('Continuar'));

    expect(screen.getByText(SEND_REQUEST_DIALOG)).toBeTruthy();
    expect(screen.getByText(rescheduleConfirmMessage(null))).toBeTruthy();
    expect(api.requestVisitReschedule).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.getByText('Pendente')).toBeTruthy();
    expect(screen.getByText(/Motivo: Viagem a trabalho/)).toBeTruthy();
    expect(screen.getByText(/Solicitado em: 03\/12\/2026 09:15/)).toBeTruthy();
    expect(screen.queryByText(/Data sugerida:/)).toBeNull();
    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    // Com o pedido em análise, nenhuma ação nova é oferecida.
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    // A visita original continua agendada até a resposta da coordenação.
    expect(screen.getByText('Agendada')).toBeTruthy();

    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
    expect(api.requestVisitReschedule).toHaveBeenCalledWith(
      15,
      { reason: '  Viagem a trabalho  ', suggestedScheduledAt: undefined },
      TOKEN,
    );
    expect(api.getMyVisits).toHaveBeenCalledTimes(1);
  });

  it('RF19: envia a data sugerida escolhida no seletor, sem segundos e com o fuso do aparelho', async () => {
    storeSession();
    const chosen = daysFromNow(40, 10, 45);
    chosen.setSeconds(30);
    const expected = new Date(chosen);
    expected.setSeconds(0, 0);
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.requestVisitReschedule.mockResolvedValue(
      rescheduleRequest({ suggestedScheduledAt: expected.toISOString() }),
    );

    await openRescheduleForm();
    await fireEvent.press(screen.getByTestId(DATE_FIELD));

    const picker = screen.getByTestId('native-date-picker');
    expect(picker.props).toMatchObject({
      mode: 'datetime',
      display: 'spinner',
      locale: 'pt-BR',
    });
    expect(picker.props.minimumDate.getTime()).toBeLessThanOrEqual(Date.now());
    expect(picker.props.minimumDate.getTime()).toBeGreaterThan(
      Date.now() - 60_000,
    );

    await fireEvent.press(screen.getByText('Fechar seletor'));
    await chooseSuggestedDate(chosen);

    const expectedLabel = label(expected.toISOString());
    expect(screen.getByText(expectedLabel)).toBeTruthy();
    expect(screen.getByText('Remover data sugerida')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByTestId(REASON_FIELD),
      'Viagem a trabalho',
    );
    await fireEvent.press(screen.getByText('Continuar'));

    expect(
      screen.getByText(rescheduleConfirmMessage(expectedLabel)),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(
      screen.getByText(new RegExp(`Data sugerida: ${expectedLabel}`)),
    ).toBeTruthy();
    expect(api.requestVisitReschedule).toHaveBeenCalledWith(
      15,
      {
        reason: 'Viagem a trabalho',
        suggestedScheduledAt: formatIsoWithOffset(expected),
      },
      TOKEN,
    );
  });

  it('RF19: bloqueia o pedido sem motivo ou com data já passada, sem chamar a API', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));

    await openRescheduleForm();

    await fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText(RESCHEDULE_MESSAGES.reasonRequired)).toBeTruthy();
    expect(screen.queryByText(RESCHEDULE_MESSAGES.reasonHint)).toBeNull();
    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();

    await fireEvent.changeText(screen.getByTestId(REASON_FIELD), '   ');
    await fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText(RESCHEDULE_MESSAGES.reasonRequired)).toBeTruthy();
    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();

    // Digitar um motivo válido limpa o erro na hora.
    await fireEvent.changeText(screen.getByTestId(REASON_FIELD), 'Consulta');
    expect(screen.queryByText(RESCHEDULE_MESSAGES.reasonRequired)).toBeNull();

    await chooseSuggestedDate(daysFromNow(-2, 10));
    await fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText(RESCHEDULE_MESSAGES.dateNotFuture)).toBeTruthy();
    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();

    // Sem a data, o pedido segue para a confirmação.
    await fireEvent.press(screen.getByText('Remover data sugerida'));
    expect(screen.queryByText(RESCHEDULE_MESSAGES.dateNotFuture)).toBeNull();
    expect(screen.getByText(DATE_PLACEHOLDER)).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(screen.getByText(SEND_REQUEST_DIALOG)).toBeTruthy();

    expect(api.requestVisitReschedule).not.toHaveBeenCalled();
  });

  it('RF19: voltar da confirmação ou cancelar o formulário não envia o pedido', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));

    await openRescheduleConfirmation('Motivo provisório');

    await fireEvent.press(screen.getByText('Voltar'));

    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();
    expect(screen.getByTestId(REASON_FIELD).props.value).toBe(
      'Motivo provisório',
    );

    await fireEvent.press(screen.getByText('Cancelar'));

    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(screen.getByText(REQUEST_RESCHEDULE)).toBeTruthy();

    await fireEvent.press(screen.getByText(REQUEST_RESCHEDULE));
    expect(screen.getByTestId(REASON_FIELD).props.value).toBe('');

    expect(api.requestVisitReschedule).not.toHaveBeenCalled();
    expect(screen.queryByText(RESCHEDULE_MESSAGES.pendingNotice)).toBeNull();
  });

  it('RF19: mantém um único pedido enquanto o envio está em andamento', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    let resolveRequest:
      ((value: ParticipantRescheduleRequest) => void) | undefined;
    api.requestVisitReschedule.mockImplementation(
      () =>
        new Promise<ParticipantRescheduleRequest>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    // Durante o envio, "Enviar pedido" vira indicador e nada mais é aceito.
    expect(screen.queryByText(SEND_REQUEST)).toBeNull();
    await fireEvent.press(screen.getByText('Voltar'));
    expect(screen.getByText(SEND_REQUEST_DIALOG)).toBeTruthy();
    await fireEvent.press(screen.getByText('Cancelar'));
    expect(screen.getByTestId(REASON_FIELD).props.editable).toBe(false);
    await fireEvent.press(screen.getByText(CONFIRM_PRESENCE));
    expect(api.confirmVisitPresence).not.toHaveBeenCalled();
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveRequest?.(rescheduleRequest());
    });

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });

  it('RF19: trata 409 RESCHEDULE_REQUEST_ALREADY_PENDING relendo a visita sem reenviar', async () => {
    storeSession();
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([pendingVisit]));
    api.requestVisitReschedule.mockRejectedValue(
      new ApiError(
        'detalhe interno',
        409,
        'RESCHEDULE_REQUEST_ALREADY_PENDING',
      ),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.alreadyPending),
    ).toBeTruthy();
    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
    expect(screen.queryByText('detalhe interno')).toBeNull();
    expect(api.getMyVisits).toHaveBeenCalledTimes(2);
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });

  it('RF19: trata 409 VISIT_NOT_FUTURE no pedido relendo a visita e deixando de oferecer as ações', async () => {
    storeSession();
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([overdueVisit]));
    api.requestVisitReschedule.mockRejectedValue(
      new ApiError('detalhe interno', 409, 'VISIT_NOT_FUTURE'),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(VISIT_ACTION_MESSAGES.notFuture),
    ).toBeTruthy();
    expect(
      await screen.findByText(VISIT_ACTION_MESSAGES.pastVisit),
    ).toBeTruthy();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(api.getMyVisits).toHaveBeenCalledTimes(2);
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });

  it('RF19: trata 404 no pedido relendo e mostrando que a visita não está disponível', async () => {
    storeSession();
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([]));
    api.requestVisitReschedule.mockRejectedValue(
      new ApiError('detalhe interno', 404),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(await screen.findByText(VISIT_MESSAGES.notAvailable)).toBeTruthy();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(api.getMyVisits).toHaveBeenCalledTimes(2);
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      '400 RESCHEDULE_REASON_REQUIRED',
      new ApiError('detalhe interno', 400, 'RESCHEDULE_REASON_REQUIRED'),
      RESCHEDULE_MESSAGES.reasonRequired,
    ],
    [
      '400 VISIT_DATE_NOT_FUTURE',
      new ApiError('detalhe interno', 400, 'VISIT_DATE_NOT_FUTURE'),
      RESCHEDULE_MESSAGES.dateNotFutureApi,
    ],
    [
      '400 VALIDATION_ERROR',
      new ApiError('detalhe interno', 400, 'VALIDATION_ERROR'),
      RESCHEDULE_MESSAGES.rejected,
    ],
    [
      '403',
      new ApiError('detalhe interno', 403, 'FORBIDDEN'),
      RESCHEDULE_MESSAGES.forbidden,
    ],
  ])(
    'RF19: trata %s mantendo o formulário preenchido e sem reler a visita',
    async (_case, error, message) => {
      storeSession();
      api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
      api.requestVisitReschedule.mockRejectedValue(error);

      await openRescheduleConfirmation('Motivo mantido');
      await fireEvent.press(screen.getByText(SEND_REQUEST));

      expect(await screen.findByText(message)).toBeTruthy();
      expect(screen.queryByText(SEND_REQUEST_DIALOG)).toBeNull();
      expect(screen.getByTestId(REASON_FIELD).props.value).toBe(
        'Motivo mantido',
      );
      expect(screen.getByText('Continuar')).toBeTruthy();
      expect(screen.queryByText('detalhe interno')).toBeNull();
      expect(screen.queryByText(RESCHEDULE_MESSAGES.pendingNotice)).toBeNull();
      expect(api.getMyVisits).toHaveBeenCalledTimes(1);
      expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
    },
  );

  it('RF19: trata 400 VISIT_DATE_OUTSIDE_STUDY_PERIOD e envia de novo sem a data', async () => {
    storeSession();
    const chosen = daysFromNow(400, 10);
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.requestVisitReschedule
      .mockRejectedValueOnce(
        new ApiError('detalhe interno', 400, 'VISIT_DATE_OUTSIDE_STUDY_PERIOD'),
      )
      .mockResolvedValueOnce(rescheduleRequest());

    await openRescheduleForm();
    await fireEvent.changeText(
      screen.getByTestId(REASON_FIELD),
      'Viagem a trabalho',
    );
    await chooseSuggestedDate(chosen);
    await fireEvent.press(screen.getByText('Continuar'));
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.dateOutsidePeriod),
    ).toBeTruthy();
    expect(screen.getByText(label(chosen.toISOString()))).toBeTruthy();

    await fireEvent.press(screen.getByText('Remover data sugerida'));
    await fireEvent.press(screen.getByText('Continuar'));

    // Revisar o pedido limpa o erro anterior.
    expect(
      screen.queryByText(RESCHEDULE_MESSAGES.dateOutsidePeriod),
    ).toBeNull();
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(2);
    expect(api.requestVisitReschedule).toHaveBeenLastCalledWith(
      15,
      { reason: 'Viagem a trabalho', suggestedScheduledAt: undefined },
      TOKEN,
    );
  });

  it('RF19: falha de rede no pedido não anuncia sucesso, relê a visita e não reenvia', async () => {
    storeSession();
    api.getMyVisits
      .mockResolvedValueOnce(visitsResponse([scheduledVisit]))
      .mockResolvedValueOnce(visitsResponse([pendingVisit]));
    api.requestVisitReschedule.mockRejectedValue(
      new TypeError('Network request failed'),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(await screen.findByText(RESCHEDULE_MESSAGES.uncertain)).toBeTruthy();
    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
    expect(api.getMyVisits).toHaveBeenCalledTimes(2);
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });

  it('RF19: erro 5xx no pedido relê a visita e permite novo pedido quando nada foi gravado', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.requestVisitReschedule
      .mockRejectedValueOnce(new ApiError('NullPointerException', 500))
      .mockResolvedValueOnce(rescheduleRequest());

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(await screen.findByText(RESCHEDULE_MESSAGES.uncertain)).toBeTruthy();
    await waitFor(() => expect(api.getMyVisits).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('NullPointerException')).toBeNull();
    expect(screen.queryByTestId(REASON_FIELD)).toBeNull();

    await fireEvent.press(await screen.findByText(REQUEST_RESCHEDULE));
    expect(screen.queryByText(RESCHEDULE_MESSAGES.uncertain)).toBeNull();
    expect(screen.getByTestId(REASON_FIELD).props.value).toBe('');
    await fireEvent.changeText(
      screen.getByTestId(REASON_FIELD),
      'Viagem a trabalho',
    );
    await fireEvent.press(screen.getByText('Continuar'));
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(2);
  });

  it('RF02/RF19: leva ao login quando a sessão expira com 401 no pedido, sem erro adicional', async () => {
    storeSession();
    api.getMyVisits.mockResolvedValue(visitsResponse([scheduledVisit]));
    api.requestVisitReschedule.mockRejectedValue(
      new ApiError('não autorizado', 401),
    );

    await openRescheduleConfirmation('Viagem a trabalho');
    await fireEvent.press(screen.getByText(SEND_REQUEST));

    expect(await screen.findByText(AUTH_MESSAGES.sessionExpired)).toBeTruthy();
    await waitFor(() => expect(screen).toHavePathname('/login'));
    await waitFor(() => expect(storedValue).toBeNull());
    expect(screen.queryByText(RESCHEDULE_MESSAGES.uncertain)).toBeNull();
    expect(screen.queryByText(RESCHEDULE_MESSAGES.rejected)).toBeNull();
    expect(api.requestVisitReschedule).toHaveBeenCalledTimes(1);
  });
});

describe('RF19 — situação do pedido de reagendamento', () => {
  it('RF19: exibe o pedido pendente na lista e no detalhe sem oferecer as ações', async () => {
    storeSession();
    const pendingConfirmed: ParticipantVisit = {
      ...pendingVisit,
      presenceConfirmedAt: PRESENCE_CONFIRMED_AT,
      rescheduleRequest: rescheduleRequest({
        suggestedScheduledAt: daysFromNow(35, 8, 30).toISOString(),
      }),
    };
    api.getMyVisits.mockResolvedValue(visitsResponse([pendingConfirmed]));

    await renderAuthenticatedAt('/visits');

    expect(await screen.findByText('Reagendamento em análise')).toBeTruthy();
    expect(screen.getByText('Presença confirmada')).toBeTruthy();
    await fireEvent.press(
      screen.getByLabelText(
        'Visita de retorno. Agendada. Acompanhamento de hipertensão. Presença confirmada. Reagendamento em análise',
      ),
    );

    await waitFor(() => expect(screen).toHavePathname('/visits/15'));
    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Situação do pedido de reagendamento: Pendente'),
    ).toBeTruthy();
    expect(
      screen.getByText(
        new RegExp(
          `Data sugerida: ${label(
            pendingConfirmed.rescheduleRequest?.suggestedScheduledAt,
          )}`,
        ),
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/Atualizado em:/)).toBeNull();
    expect(
      screen.getByText(
        `Presença confirmada em ${label(PRESENCE_CONFIRMED_AT)}.`,
      ),
    ).toBeTruthy();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
  });

  it('RF19: exibe o pedido recusado com a justificativa e volta a oferecer as ações', async () => {
    storeSession();
    const declinedVisit: ParticipantVisit = {
      ...scheduledVisit,
      rescheduleRequest: rescheduleRequest({
        status: 'DECLINED',
        decidedAt: new Date(2026, 11, 4, 11, 0, 0).toISOString(),
        decisionNote: '  Agenda da equipe lotada  ',
      }),
    };
    api.getMyVisits.mockResolvedValue(visitsResponse([declinedVisit]));

    await renderAuthenticatedAt('/visits');

    expect(await screen.findByText('Reagendamento recusado')).toBeTruthy();
    await testRouter.push('/visits/15');

    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.declinedNotice),
    ).toBeTruthy();
    expect(screen.getByText('Recusado')).toBeTruthy();
    expect(
      screen.getByText(/Justificativa da coordenação: Agenda da equipe lotada/),
    ).toBeTruthy();
    expect(screen.getByText(/Atualizado em: 04\/12\/2026 11:00/)).toBeTruthy();
    expect(screen.queryByText(/Observação:/)).toBeNull();
    expect(screen.queryByText(RESCHEDULE_MESSAGES.pendingNotice)).toBeNull();
    expect(screen.getByText('Agendada')).toBeTruthy();
    expect(screen.getByText(CONFIRM_PRESENCE)).toBeTruthy();
    expect(screen.getByText(REQUEST_RESCHEDULE)).toBeTruthy();
  });

  it('RF19: exibe o aceite na visita cancelada do histórico e abre a nova visita', async () => {
    storeSession();
    const newScheduledAt = daysFromNow(45, 16, 0).toISOString();
    const replacedVisit: ParticipantVisit = {
      ...scheduledVisit,
      status: 'CANCELLED',
      outcomeAt: new Date(2026, 11, 4, 11, 0, 0).toISOString(),
      cancellationReason: 'Cancelada por reagendamento aceito',
      presenceConfirmedAt: PRESENCE_CONFIRMED_AT,
      rescheduleRequest: rescheduleRequest({
        status: 'ACCEPTED',
        decidedAt: new Date(2026, 11, 4, 11, 0, 0).toISOString(),
        decisionNote: 'Horário confirmado com a equipe',
        newScheduledVisitId: 16,
        newScheduledAt,
      }),
    };
    const newVisit: ParticipantVisit = {
      ...scheduledVisit,
      id: 16,
      scheduledAt: newScheduledAt,
    };
    api.getMyVisits.mockResolvedValue(
      visitsResponse([newVisit], [replacedVisit]),
    );

    await renderAuthenticatedAt('/visits');
    await fireEvent.press(await screen.findByLabelText('Histórico'));

    const acceptedHighlight = `Reagendada para ${label(newScheduledAt)}`;
    expect(await screen.findByText(acceptedHighlight)).toBeTruthy();
    // A presença confirmada não é destacada em visita que já saiu da agenda.
    expect(screen.queryByText('Presença confirmada')).toBeNull();

    await fireEvent.press(
      screen.getByLabelText(
        `Visita de retorno. Cancelada. Acompanhamento de hipertensão. ${acceptedHighlight}`,
      ),
    );

    await waitFor(() => expect(screen).toHavePathname('/visits/15'));
    expect(
      await screen.findByText(RESCHEDULE_MESSAGES.acceptedNotice),
    ).toBeTruthy();
    expect(screen.getByText('Aceito')).toBeTruthy();
    expect(
      screen.getByText(new RegExp(`Nova data: ${label(newScheduledAt)}`)),
    ).toBeTruthy();
    expect(
      screen.getByText(/Observação: Horário confirmado com a equipe/),
    ).toBeTruthy();
    expect(
      screen.getByText(VISIT_MESSAGES.finalizedOutcomeNotice),
    ).toBeTruthy();
    expect(screen.queryByText(/Presença confirmada em/)).toBeNull();
    expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
    expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();

    await fireEvent.press(screen.getByText('Ver nova visita'));

    await waitFor(() => expect(screen).toHavePathname('/visits/16'));
    expect(await screen.findByText(CONFIRM_PRESENCE)).toBeTruthy();
    expect(screen.getByText(REQUEST_RESCHEDULE)).toBeTruthy();
    expect(screen.queryByText(RESCHEDULE_MESSAGES.requestTitle)).toBeNull();
  });

  it.each([
    [
      'CANCELLED',
      'Cancelado',
      RESCHEDULE_MESSAGES.cancelledNotice,
      'Pedido de reagendamento cancelado',
    ],
    [
      'EXPIRED',
      'Situação não reconhecida',
      RESCHEDULE_MESSAGES.unknownNotice,
      null,
    ],
  ])(
    'RF19: exibe o pedido %s em visita finalizada sem oferecer as ações',
    async (status, badge, notice, highlight) => {
      storeSession();
      const doneVisit: ParticipantVisit = {
        ...scheduledVisit,
        status: 'DONE',
        outcomeAt: new Date(2026, 11, 4, 15, 0, 0).toISOString(),
        rescheduleRequest: rescheduleRequest({
          status,
          decidedAt: new Date(2026, 11, 4, 15, 0, 0).toISOString(),
        }),
      };
      api.getMyVisits.mockResolvedValue(visitsResponse([], [doneVisit]));

      await renderAuthenticatedAt('/visits');
      await fireEvent.press(await screen.findByLabelText('Histórico'));

      const cardLabel = `Visita de retorno. Realizada. Acompanhamento de hipertensão${
        highlight ? `. ${highlight}` : ''
      }`;
      expect(await screen.findByLabelText(cardLabel)).toBeTruthy();

      await testRouter.push('/visits/15');

      expect(await screen.findByText(notice)).toBeTruthy();
      expect(
        screen.getByLabelText(`Situação do pedido de reagendamento: ${badge}`),
      ).toBeTruthy();
      expect(
        screen.getByText(/Atualizado em: 04\/12\/2026 15:00/),
      ).toBeTruthy();
      expect(screen.queryByText('Ver nova visita')).toBeNull();
      expect(screen.queryByText(CONFIRM_PRESENCE)).toBeNull();
      expect(screen.queryByText(REQUEST_RESCHEDULE)).toBeNull();
    },
  );
});
