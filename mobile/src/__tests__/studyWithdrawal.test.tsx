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
import * as invitationApi from '../services/invitations/invitationApi';
import * as studyApi from '../services/studies/studyApi';
import {
  STUDY_MESSAGES,
  WITHDRAWAL_REQUEST_MESSAGES,
  withdrawalConfirmMessage,
} from '../services/studies/studyErrors';
import type {
  ParticipantStudy,
  ParticipantWithdrawalRequest,
} from '../services/studies/studyTypes';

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
  requestVoluntaryWithdrawal: jest.fn(),
}));

jest.mock('../services/invitations/invitationApi', () => ({
  listInvitations: jest.fn(),
  getInvitation: jest.fn(),
  decideInvitation: jest.fn(),
}));

const secureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const auth = authApi as jest.Mocked<typeof authApi>;
const api = studyApi as jest.Mocked<typeof studyApi>;
const invitations = invitationApi as jest.Mocked<typeof invitationApi>;

const TOKEN = 'header.payload.signature';
const REQUEST_BUTTON = 'Solicitar retirada do estudo';
const CONFIRM_BUTTON = 'Solicitar retirada';
const REASON_LABEL = 'Motivo da retirada (opcional)';
const PENDING_CARD_LABEL = 'Solicitação de retirada em andamento';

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
  includedAt: new Date(2026, 10, 1, 10, 15, 0).toISOString(),
  plannedVisits: [
    {
      id: 10,
      studyId: 1,
      name: 'Visita inicial',
      plannedDate: '2027-02-01',
      position: 1,
      activities: [],
    },
  ],
};

const otherActiveStudy: ParticipantStudy = {
  ...activeStudy,
  participantId: 12,
  studyId: 2,
  studyTitle: 'Estudo de hábitos de sono',
  studyStatus: 'RECRUITMENT',
  plannedVisits: [],
};

function pendingRequest(
  overrides: Partial<ParticipantWithdrawalRequest> = {},
): ParticipantWithdrawalRequest {
  return {
    id: 5,
    participantId: 11,
    studyId: 1,
    status: 'PENDING',
    requestedAt: new Date(2026, 10, 29, 21, 0, 0).toISOString(),
    ...overrides,
  };
}

const pendingStudy: ParticipantStudy = {
  ...activeStudy,
  withdrawalRequest: pendingRequest({ reason: 'Mudança de cidade' }),
};

const withdrawnStudy: ParticipantStudy = {
  ...activeStudy,
  participationStatus: 'WITHDRAWN',
  withdrawnAt: new Date(2026, 10, 30, 9, 30, 0).toISOString(),
  withdrawalRequest: pendingRequest({
    status: 'COMPLETED',
    resolvedAt: new Date(2026, 10, 30, 9, 30, 0).toISOString(),
  }),
};

let storedValue: string | null = null;

beforeEach(() => {
  auth.activateAccountWithCode.mockReset();
  auth.loginWithPassword.mockReset();
  auth.changeAccountPassword.mockReset();
  auth.logoutSession.mockReset();
  api.listMyStudies.mockReset();
  api.requestVoluntaryWithdrawal.mockReset();
  invitations.listInvitations.mockReset();
  invitations.getInvitation.mockReset();
  invitations.decideInvitation.mockReset();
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

/** Abre o detalhe da participação ativa e chega ao diálogo de confirmação. */
async function openConfirmation(reason?: string): Promise<void> {
  await renderAuthenticatedAt('/studies/11');
  await fireEvent.press(await screen.findByText(REQUEST_BUTTON));
  if (reason !== undefined) {
    await fireEvent.changeText(screen.getByLabelText(REASON_LABEL), reason);
  }
  await fireEvent.press(screen.getByText('Continuar'));
  expect(
    screen.getByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
  ).toBeTruthy();
}

describe('RF20 — solicitação de retirada voluntária no aplicativo', () => {
  it('RF20: envia a solicitação sem motivo após a confirmação e exibe o pedido pendente', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);
    api.requestVoluntaryWithdrawal.mockResolvedValue(pendingRequest());

    await renderAuthenticatedAt('/studies/11');

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.sectionIntro),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText(REQUEST_BUTTON));

    expect(screen.getByLabelText(REASON_LABEL).props.value).toBe('');
    expect(
      screen.getByText(WITHDRAWAL_REQUEST_MESSAGES.formHint),
    ).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();

    await fireEvent.press(screen.getByText('Continuar'));

    expect(
      screen.getByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
    ).toBeTruthy();
    expect(
      screen.getByText(
        withdrawalConfirmMessage('Acompanhamento de hipertensão'),
      ),
    ).toBeTruthy();
    expect(api.requestVoluntaryWithdrawal).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.getByText(/Solicitada em: 29\/11\/2026 21:00/)).toBeTruthy();
    expect(screen.queryByText(/Motivo informado:/)).toBeNull();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(screen.queryByLabelText(REASON_LABEL)).toBeNull();
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
    ).toBeNull();
    // A participação continua ativa até a coordenação efetivar a saída.
    expect(screen.getByText('Participação ativa')).toBeTruthy();

    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledWith(11, '', TOKEN);
    expect(api.listMyStudies).toHaveBeenCalledTimes(1);
  });

  it('RF20: envia o motivo informado e o exibe no aviso de pedido pendente', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);
    api.requestVoluntaryWithdrawal.mockResolvedValue(
      pendingRequest({ reason: 'Mudança de cidade' }),
    );

    await openConfirmation('  Mudança de cidade  ');
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(
      screen.getByText(/Motivo informado: Mudança de cidade/),
    ).toBeTruthy();
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledWith(
      11,
      '  Mudança de cidade  ',
      TOKEN,
    );
  });

  it('RF20: limita o motivo a 500 caracteres no campo', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);

    await renderAuthenticatedAt('/studies/11');
    await fireEvent.press(await screen.findByText(REQUEST_BUTTON));

    expect(screen.getByLabelText(REASON_LABEL).props.maxLength).toBe(500);
  });

  it('RF20: voltar da confirmação ou cancelar o formulário não chama a API', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);

    await openConfirmation('Motivo provisório');

    await fireEvent.press(screen.getByText('Voltar'));

    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
    ).toBeNull();
    expect(screen.getByLabelText(REASON_LABEL).props.value).toBe(
      'Motivo provisório',
    );

    await fireEvent.press(screen.getByText('Cancelar'));

    expect(screen.queryByLabelText(REASON_LABEL)).toBeNull();
    expect(screen.getByText(REQUEST_BUTTON)).toBeTruthy();

    await fireEvent.press(screen.getByText(REQUEST_BUTTON));
    expect(screen.getByLabelText(REASON_LABEL).props.value).toBe('');

    expect(api.requestVoluntaryWithdrawal).not.toHaveBeenCalled();
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeNull();
  });

  it('RF20: mantém um único envio enquanto a solicitação está em andamento', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);
    let resolveRequest:
      | ((value: ParticipantWithdrawalRequest) => void)
      | undefined;
    api.requestVoluntaryWithdrawal.mockImplementation(
      () =>
        new Promise<ParticipantWithdrawalRequest>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    // Durante o envio, a confirmação vira indicador e "Voltar" fica bloqueado.
    expect(screen.queryByText(CONFIRM_BUTTON)).toBeNull();
    await fireEvent.press(screen.getByText('Voltar'));
    expect(
      screen.getByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Continuar'));
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveRequest?.(pendingRequest());
    });

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('RF20: descarta a resposta tardia quando o usuário troca de estudo durante o envio', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy, otherActiveStudy]);
    let resolveRequest:
      | ((value: ParticipantWithdrawalRequest) => void)
      | undefined;
    api.requestVoluntaryWithdrawal.mockImplementation(
      () =>
        new Promise<ParticipantWithdrawalRequest>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    await testRouter.replace('/studies/12');
    expect(await screen.findByText('Estudo de hábitos de sono')).toBeTruthy();

    await act(async () => {
      resolveRequest?.(pendingRequest());
    });

    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeNull();
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
    ).toBeNull();
    expect(screen.getByText(REQUEST_BUTTON)).toBeTruthy();
  });

  it('RF20: exibe o pedido pendente no detalhe e na lista sem oferecer novo pedido', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([pendingStudy, otherActiveStudy]);

    await renderAuthenticatedAt('/studies');

    expect(await screen.findByText(PENDING_CARD_LABEL)).toBeTruthy();
    expect(screen.getAllByText(PENDING_CARD_LABEL)).toHaveLength(1);

    await fireEvent.press(
      screen.getByLabelText(
        `Acompanhamento de hipertensão. Em execução. Participação ativa. ${PENDING_CARD_LABEL}`,
      ),
    );

    await waitFor(() => expect(screen).toHavePathname('/studies/11'));
    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.getByText(/Solicitada em: 29\/11\/2026 21:00/)).toBeTruthy();
    expect(
      screen.getByText(/Motivo informado: Mudança de cidade/),
    ).toBeTruthy();
    expect(screen.getByText('Participação ativa')).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(screen.queryByText('Retirada do estudo')).toBeNull();
    expect(api.requestVoluntaryWithdrawal).not.toHaveBeenCalled();
  });

  it('RF20: não exibe o botão nem o aviso pendente em participação retirada', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([withdrawnStudy]);

    await renderAuthenticatedAt('/studies');

    expect(
      await screen.findByText('Retirado em 30/11/2026 09:30'),
    ).toBeTruthy();
    expect(screen.queryByText(PENDING_CARD_LABEL)).toBeNull();

    await testRouter.push('/studies/11');

    expect(
      await screen.findByText(STUDY_MESSAGES.withdrawnNotice),
    ).toBeTruthy();
    expect(screen.getByText('Participação retirada')).toBeTruthy();
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeNull();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(screen.queryByText('Retirada do estudo')).toBeNull();
  });

  it('RF20: não oferece a retirada em estudo encerrado, cancelado ou com estado desconhecido', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([
      { ...activeStudy, participantId: 21, studyStatus: 'CLOSED' },
      { ...activeStudy, participantId: 22, studyStatus: 'CANCELLED' },
      { ...activeStudy, participantId: 23, studyStatus: 'DESCONHECIDO' },
      { ...activeStudy, participantId: 24, studyStatus: 'PLANNING' },
    ]);

    await renderAuthenticatedAt('/studies/21');
    expect(await screen.findByText('Encerrado')).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();

    await testRouter.replace('/studies/22');
    expect(await screen.findByText('Cancelado')).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();

    await testRouter.replace('/studies/23');
    expect(await screen.findByText('Situação não reconhecida')).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();

    // Estudo que voltou ao planejamento ainda aceita o pedido.
    await testRouter.replace('/studies/24');
    expect(await screen.findByText('Planejamento')).toBeTruthy();
    expect(screen.getByText(REQUEST_BUTTON)).toBeTruthy();
  });

  it('RF20: trata 409 WITHDRAWAL_REQUEST_ALREADY_PENDING relendo o estudo sem reenviar', async () => {
    storeSession();
    api.listMyStudies
      .mockResolvedValueOnce([activeStudy])
      .mockResolvedValueOnce([pendingStudy]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new ApiError(
        'detalhe interno',
        409,
        'WITHDRAWAL_REQUEST_ALREADY_PENDING',
      ),
    );

    await openConfirmation('Motivo');
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.alreadyPending),
    ).toBeTruthy();
    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(screen.queryByLabelText(REASON_LABEL)).toBeNull();
    expect(screen.queryByText('detalhe interno')).toBeNull();
    expect(api.listMyStudies).toHaveBeenCalledTimes(2);
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('RF20: trata 409 STUDY_READ_ONLY e deixa de oferecer o pedido após reler o estudo', async () => {
    storeSession();
    api.listMyStudies
      .mockResolvedValueOnce([activeStudy])
      .mockResolvedValueOnce([{ ...activeStudy, studyStatus: 'CLOSED' }]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new ApiError('detalhe interno', 409, 'STUDY_READ_ONLY'),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.studyReadOnly),
    ).toBeTruthy();
    expect(await screen.findByText('Encerrado')).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(screen.queryByText('detalhe interno')).toBeNull();
    expect(api.listMyStudies).toHaveBeenCalledTimes(2);
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('RF20: trata 409 PARTICIPANT_ALREADY_WITHDRAWN exibindo a participação retirada', async () => {
    storeSession();
    api.listMyStudies
      .mockResolvedValueOnce([activeStudy])
      .mockResolvedValueOnce([withdrawnStudy]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new ApiError('detalhe interno', 409, 'PARTICIPANT_ALREADY_WITHDRAWN'),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.alreadyWithdrawn),
    ).toBeTruthy();
    expect(
      await screen.findByText(STUDY_MESSAGES.withdrawnNotice),
    ).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('RF20: trata 404 relendo o estudo e mostrando que a participação não está disponível', async () => {
    storeSession();
    api.listMyStudies
      .mockResolvedValueOnce([activeStudy])
      .mockResolvedValueOnce([]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new ApiError('detalhe interno', 404, 'NOT_FOUND'),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(await screen.findByText(STUDY_MESSAGES.notAvailable)).toBeTruthy();
    expect(screen.getByText('Voltar aos estudos')).toBeTruthy();
    expect(screen.queryByText('Acompanhamento de hipertensão')).toBeNull();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(api.listMyStudies).toHaveBeenCalledTimes(2);
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      '403',
      new ApiError('detalhe interno', 403, 'FORBIDDEN'),
      WITHDRAWAL_REQUEST_MESSAGES.forbidden,
    ],
    [
      '400',
      new ApiError('detalhe interno', 400, 'VALIDATION_ERROR'),
      WITHDRAWAL_REQUEST_MESSAGES.rejected,
    ],
  ])(
    'RF20: trata %s mantendo o formulário aberto e sem reler o estudo',
    async (_status, error, message) => {
      storeSession();
      api.listMyStudies.mockResolvedValue([activeStudy]);
      api.requestVoluntaryWithdrawal.mockRejectedValue(error);

      await openConfirmation('Motivo mantido');
      await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

      expect(await screen.findByText(message)).toBeTruthy();
      expect(
        screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.confirmTitle),
      ).toBeNull();
      expect(screen.getByLabelText(REASON_LABEL).props.value).toBe(
        'Motivo mantido',
      );
      expect(screen.getByText('Continuar')).toBeTruthy();
      expect(screen.queryByText('detalhe interno')).toBeNull();
      expect(
        screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
      ).toBeNull();
      expect(api.listMyStudies).toHaveBeenCalledTimes(1);
      expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
    },
  );

  it('RF20: falha de rede não anuncia sucesso, relê o estudo e não reenvia', async () => {
    storeSession();
    api.listMyStudies
      .mockResolvedValueOnce([activeStudy])
      .mockResolvedValueOnce([pendingStudy]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new TypeError('Network request failed'),
    );

    await openConfirmation('Motivo');
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.uncertain),
    ).toBeTruthy();
    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(screen.queryByText(REQUEST_BUTTON)).toBeNull();
    expect(api.listMyStudies).toHaveBeenCalledTimes(2);
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });

  it('RF20: erro 5xx relê o estudo e permite novo pedido quando nada foi gravado', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);
    api.requestVoluntaryWithdrawal
      .mockRejectedValueOnce(new ApiError('NullPointerException', 500))
      .mockResolvedValueOnce(pendingRequest());

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.uncertain),
    ).toBeTruthy();
    await waitFor(() => expect(api.listMyStudies).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('NullPointerException')).toBeNull();
    expect(screen.queryByLabelText(REASON_LABEL)).toBeNull();

    await fireEvent.press(await screen.findByText(REQUEST_BUTTON));
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.uncertain),
    ).toBeNull();
    await fireEvent.press(screen.getByText('Continuar'));
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(
      await screen.findByText(WITHDRAWAL_REQUEST_MESSAGES.pendingNotice),
    ).toBeTruthy();
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(2);
  });

  it('RF02/RF20: leva ao login quando a sessão expira com 401 no envio, sem erro adicional', async () => {
    storeSession();
    api.listMyStudies.mockResolvedValue([activeStudy]);
    api.requestVoluntaryWithdrawal.mockRejectedValue(
      new ApiError('não autorizado', 401),
    );

    await openConfirmation();
    await fireEvent.press(screen.getByText(CONFIRM_BUTTON));

    expect(await screen.findByText(AUTH_MESSAGES.sessionExpired)).toBeTruthy();
    await waitFor(() => expect(screen).toHavePathname('/login'));
    await waitFor(() => expect(storedValue).toBeNull());
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.uncertain),
    ).toBeNull();
    expect(
      screen.queryByText(WITHDRAWAL_REQUEST_MESSAGES.rejected),
    ).toBeNull();
    expect(api.requestVoluntaryWithdrawal).toHaveBeenCalledTimes(1);
  });
});
