import { ApiError } from '../api/apiClient';
import {
  InvalidVisitActionResponseError,
  InvalidVisitsResponseError,
} from './visitApi';

/** Mensagens das visitas; nenhuma expõe dados privados ou detalhes internos. */
export const VISIT_MESSAGES = {
  listFailed:
    'Não foi possível carregar suas visitas. Verifique sua conexão e tente novamente.',
  detailFailed:
    'Não foi possível carregar os detalhes desta visita. Tente novamente.',
  forbidden: 'Sua conta não tem permissão para consultar visitas.',
  serviceUnavailable:
    'O serviço está indisponível no momento. Tente novamente.',
  invalidResponse:
    'Não foi possível ler os dados das suas visitas. Tente novamente.',
  invalidId: 'Visita inválida. Volte à lista e escolha uma visita.',
  notAvailable:
    'Esta visita não está disponível para sua conta. Volte à lista para conferir suas visitas.',
  previousData:
    'As visitas exibidas são de uma consulta anterior e podem estar desatualizadas.',
  previousDetailData:
    'Os dados exibidos são de uma consulta anterior e podem estar desatualizadas.',
  emptyUpcomingTitle: 'Nenhuma próxima visita',
  emptyUpcoming: 'Você não possui próximas visitas agendadas no momento.',
  emptyHistoryTitle: 'Seu histórico está vazio',
  emptyHistory:
    'Quando alguma visita for realizada, ausente ou cancelada, ela aparecerá aqui.',
  emptyActivities: 'Sem atividades previstas para esta visita.',
  rf19SectionTitle: 'Presença e reagendamento',
  finalizedOutcomeNotice:
    'Esta visita já teve seu desfecho registrado pela equipe do estudo e permanece disponível apenas para consulta.',
} as const;

/** Escopo da leitura para adaptar a mensagem de erro sem vazar detalhes. */
export type VisitLoadScope = 'list' | 'detail';

/**
 * Traduz um erro ao carregar visitas em uma mensagem segura. Usa apenas a
 * classe do erro e o status HTTP, nunca textos crus devolvidos pela API.
 *
 * @param error Erro lançado pelo cliente HTTP, parser ou rede.
 * @param scope Lista ou detalhe da visita.
 * @returns Mensagem pronta para exibição na tela.
 */
export function getVisitLoadErrorMessage(
  error: unknown,
  scope: VisitLoadScope = 'list',
): string {
  if (error instanceof InvalidVisitsResponseError) {
    return VISIT_MESSAGES.invalidResponse;
  }

  if (error instanceof ApiError) {
    if (error.status === 403) {
      return VISIT_MESSAGES.forbidden;
    }
    if (error.status >= 500) {
      return VISIT_MESSAGES.serviceUnavailable;
    }
    return scope === 'detail'
      ? VISIT_MESSAGES.detailFailed
      : VISIT_MESSAGES.listFailed;
  }

  return scope === 'detail'
    ? VISIT_MESSAGES.detailFailed
    : VISIT_MESSAGES.listFailed;
}

/** Mensagens comuns às ações do RF19 sobre a visita (presença e reagendamento). */
export const VISIT_ACTION_MESSAGES = {
  pastVisit:
    'A data desta visita já passou. A confirmação de presença e o pedido de reagendamento não estão mais disponíveis; a equipe do estudo vai registrar o desfecho.',
  studyReadOnly:
    'O estudo desta visita foi encerrado ou cancelado e não aceita mais alterações.',
  participantWithdrawn:
    'Sua participação neste estudo foi retirada, então esta visita não aceita mais alterações.',
  outcomeFinal:
    'Esta visita já teve o desfecho registrado pela equipe e não aceita mais alterações.',
  notFuture: 'A data desta visita já passou e ela não aceita mais alterações.',
  conflict:
    'A situação desta visita mudou e a ação não foi registrada. Confira os dados atualizados.',
  notAvailable:
    'Esta visita não está mais disponível para a sua conta. Volte à lista para conferir suas visitas.',
} as const;

/** Mensagens da confirmação de presença prevista (RF19). */
export const PRESENCE_MESSAGES = {
  intro:
    'Confirme se pretende comparecer. A confirmação ajuda a equipe a se organizar e não substitui o registro de comparecimento, feito pela equipe no dia da visita.',
  confirmedNote:
    'A confirmação indica a sua intenção de comparecer e não substitui o registro de comparecimento feito pela equipe no dia da visita.',
  forbidden: 'Sua conta não tem permissão para confirmar presença.',
  rejected: 'Não foi possível confirmar a presença. Tente novamente.',
  uncertain:
    'Não foi possível confirmar se a presença foi registrada. Os dados da visita foram atualizados; confira antes de tentar de novo.',
} as const;

/** Mensagens da solicitação de reagendamento (RF19). */
export const RESCHEDULE_MESSAGES = {
  intro: 'Se não puder comparecer, peça uma nova data à coordenação do estudo.',
  currentStillValid:
    'O agendamento atual continua válido até a resposta da coordenação.',
  reasonHint: 'Obrigatório. Até 500 caracteres.',
  reasonRequired: 'Informe o motivo do reagendamento.',
  dateHint:
    'Opcional. A coordenação considera a sugestão, mas pode propor outro horário.',
  dateNotFuture: 'Escolha uma data e hora futuras ou envie o pedido sem data.',
  confirmTitle: 'Confirmar o pedido de reagendamento?',
  requestTitle: 'Pedido de reagendamento',
  pendingNotice:
    'Pedido de reagendamento em análise. O agendamento atual continua válido até a resposta da coordenação.',
  acceptedNotice:
    'A coordenação aceitou o pedido e agendou uma nova visita. Esta visita foi cancelada.',
  declinedNotice:
    'A coordenação recusou o pedido. O agendamento atual continua válido.',
  cancelledNotice:
    'O pedido foi cancelado automaticamente porque a visita teve o desfecho registrado, a participação foi retirada ou o estudo foi encerrado.',
  unknownNotice:
    'Não foi possível reconhecer a situação do pedido de reagendamento.',
  alreadyPending:
    'Já existe um pedido de reagendamento em análise para esta visita.',
  dateNotFutureApi:
    'A data desejada precisa ser futura. Escolha outra data ou envie o pedido sem data.',
  dateOutsidePeriod:
    'A data desejada está fora do período do estudo. Escolha outra data ou envie o pedido sem data.',
  forbidden: 'Sua conta não tem permissão para solicitar reagendamento.',
  rejected:
    'Não foi possível registrar o pedido. Confira o motivo (até 500 caracteres) e a data e tente novamente.',
  uncertain:
    'Não foi possível confirmar se o pedido foi registrado. Os dados da visita foram atualizados; confira antes de tentar de novo.',
} as const;

/**
 * Monta o texto do diálogo de confirmação do pedido de reagendamento.
 *
 * @param suggestedLabel Data e hora sugeridas já formatadas, se houver.
 * @returns Mensagem que explica o efeito do pedido.
 */
export function rescheduleConfirmMessage(
  suggestedLabel: string | null,
): string {
  const suggestion = suggestedLabel
    ? ` com a sugestão de ${suggestedLabel}`
    : ' sem data sugerida';
  return `Você vai pedir o reagendamento desta visita${suggestion}. ${RESCHEDULE_MESSAGES.currentStillValid}`;
}

/** Mensagem dos conflitos (409) comuns às duas ações do RF19. */
function getVisitConflictMessage(code: string | undefined): string {
  switch (code) {
    case 'STUDY_READ_ONLY':
      return VISIT_ACTION_MESSAGES.studyReadOnly;
    case 'PARTICIPANT_WITHDRAWN':
      return VISIT_ACTION_MESSAGES.participantWithdrawn;
    case 'VISIT_OUTCOME_FINAL':
      return VISIT_ACTION_MESSAGES.outcomeFinal;
    case 'VISIT_NOT_FUTURE':
      return VISIT_ACTION_MESSAGES.notFuture;
    default:
      return VISIT_ACTION_MESSAGES.conflict;
  }
}

/**
 * Traduz uma falha ao confirmar presença em mensagem segura, usando o status e
 * o código estável da API, nunca o texto devolvido por ela. Rede, 5xx ou
 * resposta fora do contrato contam como resultado incerto.
 *
 * @param error Erro lançado pelo cliente HTTP, parser ou rede.
 * @returns Mensagem pronta para exibição na tela.
 */
export function getPresenceConfirmationErrorMessage(error: unknown): string {
  if (error instanceof InvalidVisitActionResponseError) {
    return PRESENCE_MESSAGES.uncertain;
  }

  if (error instanceof ApiError) {
    if (error.status === 409) {
      return getVisitConflictMessage(error.code);
    }
    if (error.status === 404) {
      return VISIT_ACTION_MESSAGES.notAvailable;
    }
    if (error.status === 403) {
      return PRESENCE_MESSAGES.forbidden;
    }
    if (error.status >= 400 && error.status < 500) {
      return PRESENCE_MESSAGES.rejected;
    }
  }

  return PRESENCE_MESSAGES.uncertain;
}

/**
 * Traduz uma falha ao solicitar reagendamento em mensagem segura, usando o
 * status e o código estável da API, nunca o texto devolvido por ela. Rede, 5xx
 * ou resposta fora do contrato contam como resultado incerto: o pedido pode ter
 * sido gravado.
 *
 * @param error Erro lançado pelo cliente HTTP, parser ou rede.
 * @returns Mensagem pronta para exibição na tela.
 */
export function getRescheduleRequestErrorMessage(error: unknown): string {
  if (error instanceof InvalidVisitActionResponseError) {
    return RESCHEDULE_MESSAGES.uncertain;
  }

  if (error instanceof ApiError) {
    if (error.status === 400) {
      switch (error.code) {
        case 'RESCHEDULE_REASON_REQUIRED':
          return RESCHEDULE_MESSAGES.reasonRequired;
        case 'VISIT_DATE_NOT_FUTURE':
          return RESCHEDULE_MESSAGES.dateNotFutureApi;
        case 'VISIT_DATE_OUTSIDE_STUDY_PERIOD':
          return RESCHEDULE_MESSAGES.dateOutsidePeriod;
        default:
          return RESCHEDULE_MESSAGES.rejected;
      }
    }
    if (error.status === 409) {
      return error.code === 'RESCHEDULE_REQUEST_ALREADY_PENDING'
        ? RESCHEDULE_MESSAGES.alreadyPending
        : getVisitConflictMessage(error.code);
    }
    if (error.status === 404) {
      return VISIT_ACTION_MESSAGES.notAvailable;
    }
    if (error.status === 403) {
      return RESCHEDULE_MESSAGES.forbidden;
    }
    if (error.status > 400 && error.status < 500) {
      return RESCHEDULE_MESSAGES.rejected;
    }
  }

  return RESCHEDULE_MESSAGES.uncertain;
}

/**
 * Indica se a tela deve reconsultar a visita depois da falha de uma ação do
 * RF19: conflitos, visita indisponível e resultados incertos podem ter mudado o
 * estado remoto. A tela nunca repete o envio automaticamente.
 */
export function shouldReloadAfterVisitActionError(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 409 || error.status === 404 || error.status >= 500;
  }

  return true;
}
