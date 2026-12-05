import { ApiError } from '../services/api/apiClient';
import {
  confirmVisitPresence,
  getMyVisits,
  InvalidVisitActionResponseError,
  InvalidVisitsResponseError,
  requestVisitReschedule,
} from '../services/visits/visitApi';
import type {
  ParticipantRescheduleRequest,
  ParticipantVisit,
  ParticipantVisits,
} from '../services/visits/visitTypes';

const BASE_URL = 'http://localhost:8080/api';

const upcomingVisit: ParticipantVisit = {
  id: 15,
  studyId: 1,
  studyTitle: 'Acompanhamento de hipertensão',
  participantId: 4,
  plannedVisitId: 3,
  plannedVisitName: 'Retorno',
  scheduledAt: '2027-03-10T12:00:00Z',
  status: 'SCHEDULED',
  activities: [
    {
      id: 22,
      name: 'Aferição clínica',
      description: 'Acompanhamento dos sinais vitais.',
      position: 1,
    },
  ],
};

const cancelledVisit: ParticipantVisit = {
  id: 12,
  studyId: 1,
  studyTitle: 'Acompanhamento de hipertensão',
  participantId: 4,
  plannedVisitId: 2,
  plannedVisitName: 'Avaliação inicial',
  scheduledAt: '2027-02-01T12:00:00Z',
  status: 'CANCELLED',
  outcomeAt: '2027-01-20T13:00:00Z',
  cancellationReason: 'Participante pediu para remarcar',
  activities: [],
};

const pendingRequest: ParticipantRescheduleRequest = {
  id: 31,
  visitId: 15,
  status: 'PENDING',
  reason: 'Viagem a trabalho',
  suggestedScheduledAt: '2027-03-17T17:00:00Z',
  createdAt: '2026-12-03T12:15:00Z',
};

const acceptedRequest: ParticipantRescheduleRequest = {
  ...pendingRequest,
  status: 'ACCEPTED',
  decidedAt: '2026-12-04T14:00:00Z',
  decisionNote: 'Horário confirmado',
  newScheduledVisitId: 16,
  newScheduledAt: '2027-03-18T19:00:00Z',
};

const confirmedVisit: ParticipantVisit = {
  ...upcomingVisit,
  presenceConfirmedAt: '2026-12-02T13:05:00Z',
};

function mockResponse(
  status: number,
  body: unknown,
  contentType = 'application/json',
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: jest.fn().mockReturnValue(contentType) },
    json: jest.fn().mockResolvedValue(body),
    text: jest.fn().mockResolvedValue(''),
  } as unknown as Response;
}

function readBody(init: RequestInit | undefined): Record<string, unknown> {
  return JSON.parse(String(init?.body)) as Record<string, unknown>;
}

/** Respostas de erro da API com status e código estável (RF19). */
function rf19ErrorCases(): [Response, number, string][] {
  const problem = (status: number, code: string) =>
    mockResponse(
      status,
      { status, code, detail: 'detalhe interno' },
      'application/problem+json',
    );

  return [
    [
      mockResponse(401, { code: 'UNAUTHORIZED', message: 'Não autenticado.' }),
      401,
      'UNAUTHORIZED',
    ],
    [
      mockResponse(403, { code: 'FORBIDDEN', message: 'Acesso negado.' }),
      403,
      'FORBIDDEN',
    ],
    [problem(404, 'NOT_FOUND'), 404, 'NOT_FOUND'],
    [problem(409, 'VISIT_NOT_FUTURE'), 409, 'VISIT_NOT_FUTURE'],
    [problem(409, 'VISIT_OUTCOME_FINAL'), 409, 'VISIT_OUTCOME_FINAL'],
    [problem(409, 'STUDY_READ_ONLY'), 409, 'STUDY_READ_ONLY'],
    [problem(409, 'PARTICIPANT_WITHDRAWN'), 409, 'PARTICIPANT_WITHDRAWN'],
  ];
}

describe('visitApi', () => {
  const originalBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

  beforeEach(() => {
    process.env.EXPO_PUBLIC_API_BASE_URL = BASE_URL;
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalBaseUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_BASE_URL;
    } else {
      process.env.EXPO_PUBLIC_API_BASE_URL = originalBaseUrl;
    }
  });

  it('consulta me/visits com Bearer, sinal de cancelamento e sem parâmetros de conta', async () => {
    const controller = new AbortController();
    const payload: ParticipantVisits = {
      upcoming: [upcomingVisit],
      history: [cancelledVisit],
    };
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, payload));

    await expect(
      getMyVisits('token-abc', controller.signal),
    ).resolves.toEqual(payload);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(url).toBe(`${BASE_URL}/me/visits`);
    expect(url).not.toContain('/api/api');
    expect(url).not.toContain('userId');
    expect(url).not.toContain('participantId');
    expect(init?.method).toBeUndefined();
    expect(init?.signal).toBe(controller.signal);
    expect(headers.get('Authorization')).toBe('Bearer token-abc');
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('Content-Type')).toBeNull();
  });

  it('aceita listas vazias quando upcoming e history são arrays', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, { upcoming: [], history: [] }));

    await expect(getMyVisits('token-abc')).resolves.toEqual({
      upcoming: [],
      history: [],
    });
  });

  it('rejeita payloads fora do contrato de me/visits', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    fetchSpy.mockResolvedValueOnce(mockResponse(200, []));
    await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
      InvalidVisitsResponseError,
    );

    fetchSpy.mockResolvedValueOnce(mockResponse(200, null));
    await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
      InvalidVisitsResponseError,
    );

    fetchSpy.mockResolvedValueOnce(
      mockResponse(200, { upcoming: [upcomingVisit] }),
    );
    await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
      InvalidVisitsResponseError,
    );

    const { activities: _omitted, ...withoutActivities } = upcomingVisit;
    fetchSpy.mockResolvedValueOnce(
      mockResponse(200, { upcoming: [withoutActivities], history: [] }),
    );
    await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
      InvalidVisitsResponseError,
    );

    fetchSpy.mockResolvedValueOnce(
      mockResponse(200, {
        upcoming: [
          {
            ...upcomingVisit,
            activities: [{ ...upcomingVisit.activities[0], position: 0 }],
          },
        ],
        history: [],
      }),
    );
    await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
      InvalidVisitsResponseError,
    );
  });

  it('propaga erros HTTP sem convertê-los em listas vazias', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      mockResponse(
        403,
        {
          code: 'FORBIDDEN',
          detail: 'Acesso negado.',
        },
        'application/problem+json',
      ),
    );

    await expect(getMyVisits('token-abc')).rejects.toMatchObject({
      name: 'ApiError',
      status: 403,
      code: 'FORBIDDEN',
    } satisfies Partial<ApiError>);
  });

  it('não faz requisição quando o token está em branco', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    await expect(getMyVisits('   ')).rejects.toThrow(
      'Token de acesso ausente.',
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('RF19: aceita presença confirmada e pedido de reagendamento pendente, aceito, nulo ou ausente', async () => {
    const payload: ParticipantVisits = {
      upcoming: [
        upcomingVisit,
        { ...confirmedVisit, id: 16, rescheduleRequest: pendingRequest },
        { ...upcomingVisit, id: 17, presenceConfirmedAt: null },
        { ...upcomingVisit, id: 18, rescheduleRequest: null },
      ],
      history: [
        {
          ...cancelledVisit,
          rescheduleRequest: acceptedRequest,
        },
      ],
    };
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, payload));

    await expect(getMyVisits('token-abc')).resolves.toEqual(payload);
  });

  it('RF19: rejeita a lista quando a presença ou o pedido de reagendamento estão fora do contrato', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const { reason: _reason, ...withoutReason } = pendingRequest;
    const { createdAt: _createdAt, ...withoutCreatedAt } = pendingRequest;

    for (const invalidVisit of [
      { ...upcomingVisit, presenceConfirmedAt: 1_700_000_000 },
      { ...upcomingVisit, rescheduleRequest: [] },
      { ...upcomingVisit, rescheduleRequest: 'PENDING' },
      { ...upcomingVisit, rescheduleRequest: withoutReason },
      { ...upcomingVisit, rescheduleRequest: withoutCreatedAt },
      {
        ...upcomingVisit,
        rescheduleRequest: { ...pendingRequest, id: '31' },
      },
      {
        ...upcomingVisit,
        rescheduleRequest: { ...pendingRequest, status: null },
      },
      {
        ...upcomingVisit,
        rescheduleRequest: { ...acceptedRequest, newScheduledVisitId: 0 },
      },
      {
        ...upcomingVisit,
        rescheduleRequest: { ...acceptedRequest, decisionNote: 10 },
      },
    ]) {
      fetchSpy.mockResolvedValueOnce(
        mockResponse(200, { upcoming: [invalidVisit], history: [] }),
      );
      await expect(getMyVisits('token-abc')).rejects.toBeInstanceOf(
        InvalidVisitsResponseError,
      );
    }
  });

  it('RF19: confirma a presença em POST me/visits/{visitId}/confirmation sem corpo', async () => {
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, confirmedVisit));

    await expect(confirmVisitPresence(15, 'token-abc')).resolves.toEqual(
      confirmedVisit,
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(url).toBe(`${BASE_URL}/me/visits/15/confirmation`);
    expect(url).not.toContain('/api/api');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBeUndefined();
    expect(headers.get('Authorization')).toBe('Bearer token-abc');
    expect(headers.get('Content-Type')).toBeNull();
  });

  it('RF19: rejeita confirmação de presença fora do contrato sem tratá-la como sucesso', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const { status: _status, ...withoutStatus } = confirmedVisit;

    for (const invalid of [
      null,
      [],
      withoutStatus,
      pendingRequest,
      { ...confirmedVisit, presenceConfirmedAt: true },
      { ...confirmedVisit, rescheduleRequest: { id: 31 } },
    ]) {
      fetchSpy.mockResolvedValueOnce(mockResponse(200, invalid));
      await expect(
        confirmVisitPresence(15, 'token-abc'),
      ).rejects.toBeInstanceOf(InvalidVisitActionResponseError);
    }
  });

  it('RF19: propaga status e código dos erros da confirmação de presença (401, 403, 404, 409)', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    for (const [response, status, code] of rf19ErrorCases()) {
      fetchSpy.mockResolvedValueOnce(response);
      await expect(confirmVisitPresence(15, 'token-abc')).rejects.toMatchObject(
        {
          name: 'ApiError',
          status,
          code,
        } satisfies Partial<ApiError>,
      );
    }
  });

  it('RF19: solicita o reagendamento em POST me/visits/{visitId}/reschedule-request com motivo sem espaços nas pontas e data sugerida', async () => {
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(201, pendingRequest));

    await expect(
      requestVisitReschedule(
        15,
        {
          reason: '  Viagem a trabalho  ',
          suggestedScheduledAt: '2027-03-17T14:00:00-03:00',
        },
        'token-abc',
      ),
    ).resolves.toEqual(pendingRequest);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(url).toBe(`${BASE_URL}/me/visits/15/reschedule-request`);
    expect(url).not.toContain('/api/api');
    expect(init?.method).toBe('POST');
    expect(headers.get('Authorization')).toBe('Bearer token-abc');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(readBody(init)).toEqual({
      reason: 'Viagem a trabalho',
      suggestedScheduledAt: '2027-03-17T14:00:00-03:00',
    });
  });

  it('RF19: omite a data sugerida do corpo quando ela não é informada', async () => {
    const { suggestedScheduledAt: _omitted, ...withoutSuggestion } =
      pendingRequest;
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(201, withoutSuggestion));

    await expect(
      requestVisitReschedule(15, { reason: 'Consulta' }, 'token-abc'),
    ).resolves.toEqual(withoutSuggestion);
    await requestVisitReschedule(
      15,
      { reason: 'Consulta', suggestedScheduledAt: undefined },
      'token-abc',
    );
    await requestVisitReschedule(
      15,
      { reason: 'Consulta', suggestedScheduledAt: '' },
      'token-abc',
    );

    expect(fetchSpy).toHaveBeenCalledTimes(3);
    for (const [, init] of fetchSpy.mock.calls) {
      expect(readBody(init)).toEqual({ reason: 'Consulta' });
    }
  });

  it('RF19: rejeita pedido de reagendamento fora do contrato sem tratá-lo como sucesso', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const { status: _status, ...withoutStatus } = pendingRequest;

    for (const invalid of [
      null,
      [],
      withoutStatus,
      confirmedVisit,
      { ...pendingRequest, visitId: -15 },
      { ...pendingRequest, suggestedScheduledAt: 20270317 },
    ]) {
      fetchSpy.mockResolvedValueOnce(mockResponse(201, invalid));
      await expect(
        requestVisitReschedule(15, { reason: 'Consulta' }, 'token-abc'),
      ).rejects.toBeInstanceOf(InvalidVisitActionResponseError);
    }
  });

  it('RF19: propaga status e código dos erros do pedido de reagendamento (400, 401, 403, 404, 409)', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const problem = (status: number, code: string) =>
      mockResponse(
        status,
        { status, code, detail: 'detalhe interno' },
        'application/problem+json',
      );
    const cases: [Response, number, string][] = [
      ...rf19ErrorCases(),
      [
        problem(409, 'RESCHEDULE_REQUEST_ALREADY_PENDING'),
        409,
        'RESCHEDULE_REQUEST_ALREADY_PENDING',
      ],
      [
        problem(400, 'RESCHEDULE_REASON_REQUIRED'),
        400,
        'RESCHEDULE_REASON_REQUIRED',
      ],
      [problem(400, 'VISIT_DATE_NOT_FUTURE'), 400, 'VISIT_DATE_NOT_FUTURE'],
      [
        problem(400, 'VISIT_DATE_OUTSIDE_STUDY_PERIOD'),
        400,
        'VISIT_DATE_OUTSIDE_STUDY_PERIOD',
      ],
    ];

    for (const [response, status, code] of cases) {
      fetchSpy.mockResolvedValueOnce(response);
      await expect(
        requestVisitReschedule(15, { reason: 'Consulta' }, 'token-abc'),
      ).rejects.toMatchObject({
        name: 'ApiError',
        status,
        code,
      } satisfies Partial<ApiError>);
    }
  });

  it('RF19: não envia confirmação nem pedido quando o token está em branco', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    await expect(confirmVisitPresence(15, '   ')).rejects.toThrow(
      'Token de acesso ausente.',
    );
    await expect(
      requestVisitReschedule(15, { reason: 'Consulta' }, ''),
    ).rejects.toThrow('Token de acesso ausente.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
