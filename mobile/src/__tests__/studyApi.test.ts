import { ApiError } from '../services/api/apiClient';
import {
  InvalidStudiesResponseError,
  InvalidWithdrawalRequestResponseError,
  listMyStudies,
  requestVoluntaryWithdrawal,
} from '../services/studies/studyApi';
import type {
  ParticipantStudy,
  ParticipantWithdrawalRequest,
} from '../services/studies/studyTypes';

const BASE_URL = 'http://localhost:8080/api';

const activeStudy: ParticipantStudy = {
  participantId: 4,
  studyId: 1,
  studyTitle: 'Acompanhamento de hipertensão',
  studyObjective: 'Avaliar a adesão ao acompanhamento fictício',
  studyStatus: 'EXECUTION',
  startDate: '2027-01-01',
  endDate: '2027-12-31',
  responsibleName: 'Paula Pesquisadora',
  participationStatus: 'ACTIVE',
  includedAt: '2026-11-10T14:00:00Z',
  plannedVisits: [
    {
      id: 10,
      studyId: 1,
      name: 'Visita inicial',
      plannedDate: '2027-02-01',
      position: 1,
      activities: [
        {
          id: 21,
          name: 'Coleta inicial',
          description: 'Registro previsto no protocolo.',
          position: 1,
        },
      ],
    },
  ],
};

const withdrawnStudy: ParticipantStudy = {
  participantId: 7,
  studyId: 2,
  studyTitle: 'Estudo de hábitos de sono',
  studyObjective: 'Analisar rotina de descanso',
  studyStatus: 'CANCELLED',
  startDate: '2026-08-01',
  endDate: '2026-12-31',
  responsibleName: 'Carlos Pesquisador',
  participationStatus: 'WITHDRAWN',
  includedAt: '2026-11-05T12:00:00Z',
  withdrawnAt: '2026-11-08T09:30:00Z',
  plannedVisits: [],
};

const withdrawalRequest: ParticipantWithdrawalRequest = {
  id: 5,
  participantId: 4,
  studyId: 1,
  status: 'PENDING',
  reason: 'Mudança de cidade',
  requestedAt: '2026-11-29T21:00:00-03:00',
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

describe('studyApi', () => {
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

  it('consulta me/studies com Bearer, sinal de cancelamento e sem parâmetros de conta', async () => {
    const controller = new AbortController();
    const payload = [withdrawnStudy, activeStudy];
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, payload));

    await expect(
      listMyStudies('token-abc', controller.signal),
    ).resolves.toEqual(payload);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(url).toBe(`${BASE_URL}/me/studies`);
    expect(url).not.toContain('/api/api');
    expect(url).not.toContain('userId');
    expect(url).not.toContain('participantId');
    expect(init?.method).toBeUndefined();
    expect(init?.signal).toBe(controller.signal);
    expect(headers.get('Authorization')).toBe('Bearer token-abc');
    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('Content-Type')).toBeNull();
  });

  it('aceita lista vazia como array direto', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, []));

    await expect(listMyStudies('token-abc')).resolves.toEqual([]);
  });

  it('rejeita payload que não seja array de estudos válidos', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    fetchSpy.mockResolvedValueOnce(mockResponse(200, { content: [] }));
    await expect(listMyStudies('token-abc')).rejects.toBeInstanceOf(
      InvalidStudiesResponseError,
    );

    fetchSpy.mockResolvedValueOnce(mockResponse(200, null));
    await expect(listMyStudies('token-abc')).rejects.toBeInstanceOf(
      InvalidStudiesResponseError,
    );

    const { plannedVisits: _omitted, ...withoutPlannedVisits } = activeStudy;
    fetchSpy.mockResolvedValueOnce(
      mockResponse(200, [withoutPlannedVisits]),
    );
    await expect(listMyStudies('token-abc')).rejects.toBeInstanceOf(
      InvalidStudiesResponseError,
    );

    const invalidVisitStudy = {
      ...activeStudy,
      plannedVisits: [{ ...activeStudy.plannedVisits[0], activities: null }],
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(200, [invalidVisitStudy]));
    await expect(listMyStudies('token-abc')).rejects.toBeInstanceOf(
      InvalidStudiesResponseError,
    );
  });

  it('propaga erros HTTP sem convertê-los em lista vazia', async () => {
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

    await expect(listMyStudies('token-abc')).rejects.toMatchObject({
      name: 'ApiError',
      status: 403,
      code: 'FORBIDDEN',
    } satisfies Partial<ApiError>);
  });

  it('não faz requisição quando o token está em branco', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    await expect(listMyStudies('   ')).rejects.toThrow(
      'Token de acesso ausente.',
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('RF20: aceita withdrawalRequest pendente, concluído, nulo ou ausente na lista', async () => {
    const payload = [
      { ...activeStudy, withdrawalRequest },
      { ...activeStudy, participantId: 5, withdrawalRequest: null },
      {
        ...withdrawnStudy,
        withdrawalRequest: {
          ...withdrawalRequest,
          participantId: 7,
          status: 'COMPLETED',
          resolvedAt: '2026-11-30T09:30:00-03:00',
        },
      },
      withdrawnStudy,
    ];
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(200, payload));

    await expect(listMyStudies('token-abc')).resolves.toEqual(payload);
  });

  it('RF20: rejeita a lista quando withdrawalRequest está fora do contrato', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const { requestedAt: _omitted, ...withoutRequestedAt } = withdrawalRequest;

    for (const invalid of [
      'PENDING',
      [],
      withoutRequestedAt,
      { ...withdrawalRequest, id: 0 },
      { ...withdrawalRequest, reason: 42 },
    ]) {
      fetchSpy.mockResolvedValueOnce(
        mockResponse(200, [{ ...activeStudy, withdrawalRequest: invalid }]),
      );
      await expect(listMyStudies('token-abc')).rejects.toBeInstanceOf(
        InvalidStudiesResponseError,
      );
    }
  });

  it('RF20: solicita a retirada em POST me/studies/{participantId}/withdrawal-request com o motivo sem espaços nas pontas', async () => {
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(201, withdrawalRequest));

    await expect(
      requestVoluntaryWithdrawal(4, '  Mudança de cidade  ', 'token-abc'),
    ).resolves.toEqual(withdrawalRequest);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(url).toBe(`${BASE_URL}/me/studies/4/withdrawal-request`);
    expect(url).not.toContain('/api/api');
    expect(init?.method).toBe('POST');
    expect(headers.get('Authorization')).toBe('Bearer token-abc');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(readBody(init)).toEqual({ reason: 'Mudança de cidade' });
  });

  it('RF20: envia corpo vazio quando o motivo está ausente ou em branco', async () => {
    const { reason: _omitted, ...withoutReason } = withdrawalRequest;
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(mockResponse(201, withoutReason));

    await expect(
      requestVoluntaryWithdrawal(4, undefined, 'token-abc'),
    ).resolves.toEqual(withoutReason);
    await requestVoluntaryWithdrawal(4, '   ', 'token-abc');
    await requestVoluntaryWithdrawal(4, '', 'token-abc');

    expect(fetchSpy).toHaveBeenCalledTimes(3);
    for (const [, init] of fetchSpy.mock.calls) {
      expect(readBody(init)).toEqual({});
    }
  });

  it('RF20: rejeita confirmação fora do contrato sem tratá-la como sucesso', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const { status: _omitted, ...withoutStatus } = withdrawalRequest;

    for (const invalid of [
      null,
      [],
      withoutStatus,
      { ...withdrawalRequest, participantId: '4' },
      { ...withdrawalRequest, resolvedAt: 10 },
    ]) {
      fetchSpy.mockResolvedValueOnce(mockResponse(201, invalid));
      await expect(
        requestVoluntaryWithdrawal(4, undefined, 'token-abc'),
      ).rejects.toBeInstanceOf(InvalidWithdrawalRequestResponseError);
    }
  });

  it('RF20: propaga status e código dos erros da API (401, 403, 404, 409, 400)', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    const problem = (status: number, code: string) =>
      mockResponse(
        status,
        { status, code, detail: 'detalhe interno' },
        'application/problem+json',
      );

    const cases: [Response, number, string][] = [
      [
        mockResponse(401, {
          code: 'UNAUTHORIZED',
          message: 'Não autenticado.',
        }),
        401,
        'UNAUTHORIZED',
      ],
      [
        mockResponse(403, { code: 'FORBIDDEN', message: 'Acesso negado.' }),
        403,
        'FORBIDDEN',
      ],
      [problem(404, 'NOT_FOUND'), 404, 'NOT_FOUND'],
      [
        problem(409, 'WITHDRAWAL_REQUEST_ALREADY_PENDING'),
        409,
        'WITHDRAWAL_REQUEST_ALREADY_PENDING',
      ],
      [problem(409, 'STUDY_READ_ONLY'), 409, 'STUDY_READ_ONLY'],
      [
        problem(409, 'PARTICIPANT_ALREADY_WITHDRAWN'),
        409,
        'PARTICIPANT_ALREADY_WITHDRAWN',
      ],
      [problem(400, 'VALIDATION_ERROR'), 400, 'VALIDATION_ERROR'],
    ];

    for (const [response, status, code] of cases) {
      fetchSpy.mockResolvedValueOnce(response);
      await expect(
        requestVoluntaryWithdrawal(4, 'Motivo', 'token-abc'),
      ).rejects.toMatchObject({
        name: 'ApiError',
        status,
        code,
      } satisfies Partial<ApiError>);
    }
  });

  it('RF20: não solicita a retirada quando o token está em branco', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    await expect(
      requestVoluntaryWithdrawal(4, 'Motivo', '   '),
    ).rejects.toThrow('Token de acesso ausente.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
