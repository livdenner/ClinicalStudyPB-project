import { ApiError } from '../api/apiClient';
import {
  InvalidStudiesResponseError,
  InvalidWithdrawalRequestResponseError,
} from './studyApi';

/** Mensagens dos estudos; nenhuma expõe dados privados ou detalhes internos. */
export const STUDY_MESSAGES = {
  listFailed:
    'Não foi possível carregar seus estudos. Verifique sua conexão e tente novamente.',
  detailFailed:
    'Não foi possível carregar os detalhes deste estudo. Tente novamente.',
  forbidden: 'Sua conta não tem permissão para consultar estudos.',
  serviceUnavailable:
    'O serviço está indisponível no momento. Tente novamente.',
  invalidResponse:
    'Não foi possível ler os dados dos seus estudos. Tente novamente.',
  invalidId: 'Estudo inválido. Volte à lista e escolha um estudo.',
  notAvailable:
    'Este estudo não está disponível para sua conta. Volte à lista para conferir seus estudos.',
  emptyVisits:
    'Nenhuma visita prevista foi cadastrada no protocolo deste estudo.',
  withdrawnNotice:
    'Sua participação neste estudo foi retirada. Os dados do estudo e do protocolo permanecem disponíveis apenas para consulta.',
  previousData:
    'Os estudos exibidos são de uma consulta anterior e podem estar desatualizados.',
  previousDetailData:
    'Os dados exibidos são de uma consulta anterior e podem estar desatualizados.',
  empty:
    'Você ainda não foi incluído em um estudo. A inclusão é realizada pela coordenação após as etapas necessárias.',
} as const;

/** Escopo da leitura para adaptar a mensagem de erro sem vazar detalhes. */
export type StudyLoadScope = 'list' | 'detail';

/**
 * Traduz um erro ao carregar estudos em uma mensagem segura. Usa apenas a
 * classe do erro e o status HTTP, nunca textos crus devolvidos pela API.
 *
 * @param error Erro lançado pelo cliente HTTP, parser ou rede.
 * @param scope Lista ou detalhe do estudo.
 * @returns Mensagem pronta para exibição na tela.
 */
export function getStudyLoadErrorMessage(
  error: unknown,
  scope: StudyLoadScope = 'list',
): string {
  if (error instanceof InvalidStudiesResponseError) {
    return STUDY_MESSAGES.invalidResponse;
  }

  if (error instanceof ApiError) {
    if (error.status === 403) {
      return STUDY_MESSAGES.forbidden;
    }
    if (error.status >= 500) {
      return STUDY_MESSAGES.serviceUnavailable;
    }
    return scope === 'detail'
      ? STUDY_MESSAGES.detailFailed
      : STUDY_MESSAGES.listFailed;
  }

  return scope === 'detail'
    ? STUDY_MESSAGES.detailFailed
    : STUDY_MESSAGES.listFailed;
}

/** Mensagens da solicitação de retirada voluntária (RF20). */
export const WITHDRAWAL_REQUEST_MESSAGES = {
  sectionIntro:
    'Você pode pedir para sair deste estudo a qualquer momento. A coordenação efetiva a saída e cancela as suas visitas futuras.',
  formHint: 'Opcional. Até 500 caracteres.',
  confirmTitle: 'Confirmar a solicitação de retirada?',
  pendingNotice:
    'Solicitação de retirada em andamento. A coordenação vai efetivar a sua saída do estudo; até lá, a sua participação continua ativa.',
  sent: 'Solicitação de retirada enviada à coordenação.',
  alreadyPending:
    'Já existe uma solicitação de retirada em andamento para este estudo.',
  alreadyWithdrawn: 'A sua participação neste estudo já foi retirada.',
  studyReadOnly:
    'Este estudo foi encerrado ou cancelado e não aceita mais solicitações de retirada.',
  conflict:
    'A situação deste estudo mudou e a solicitação não foi registrada. Confira os dados atualizados.',
  notAvailable:
    'Este estudo não está mais disponível para a sua conta. Volte à lista para conferir seus estudos.',
  forbidden: 'Sua conta não tem permissão para solicitar a retirada.',
  rejected:
    'Não foi possível registrar a solicitação. Confira o motivo (até 500 caracteres) e tente novamente.',
  uncertain:
    'Não foi possível confirmar se a solicitação foi registrada. Os dados do estudo foram atualizados; confira antes de tentar de novo.',
} as const;

/**
 * Monta o texto do diálogo de confirmação da retirada voluntária.
 *
 * @param studyTitle Título do estudo exibido no detalhe.
 * @returns Mensagem que explica o efeito da solicitação.
 */
export function withdrawalConfirmMessage(studyTitle: string): string {
  return `Você vai solicitar a retirada do estudo "${studyTitle}". A coordenação vai efetivar a sua saída e cancelar as visitas futuras agendadas. Até lá, a sua participação continua ativa.`;
}

/**
 * Traduz uma falha ao solicitar a retirada voluntária em mensagem segura.
 * Usa o status e o código estável da API, nunca o texto devolvido por ela.
 * Falhas de rede, 5xx ou resposta fora do contrato são tratadas como
 * resultado incerto: o pedido pode ter sido gravado.
 *
 * @param error Erro lançado pelo cliente HTTP, parser ou rede.
 * @returns Mensagem pronta para exibição na tela.
 */
export function getWithdrawalRequestErrorMessage(error: unknown): string {
  if (error instanceof InvalidWithdrawalRequestResponseError) {
    return WITHDRAWAL_REQUEST_MESSAGES.uncertain;
  }

  if (error instanceof ApiError) {
    if (error.status === 409) {
      switch (error.code) {
        case 'WITHDRAWAL_REQUEST_ALREADY_PENDING':
          return WITHDRAWAL_REQUEST_MESSAGES.alreadyPending;
        case 'PARTICIPANT_ALREADY_WITHDRAWN':
          return WITHDRAWAL_REQUEST_MESSAGES.alreadyWithdrawn;
        case 'STUDY_READ_ONLY':
          return WITHDRAWAL_REQUEST_MESSAGES.studyReadOnly;
        default:
          return WITHDRAWAL_REQUEST_MESSAGES.conflict;
      }
    }
    if (error.status === 404) {
      return WITHDRAWAL_REQUEST_MESSAGES.notAvailable;
    }
    if (error.status === 403) {
      return WITHDRAWAL_REQUEST_MESSAGES.forbidden;
    }
    if (error.status >= 400 && error.status < 500) {
      return WITHDRAWAL_REQUEST_MESSAGES.rejected;
    }
  }

  return WITHDRAWAL_REQUEST_MESSAGES.uncertain;
}

/**
 * Indica se a tela deve reconsultar o estudo depois da falha: conflitos,
 * participação indisponível e resultados incertos podem ter mudado o estado
 * remoto. A tela nunca repete o envio automaticamente.
 */
export function shouldReloadAfterWithdrawalRequestError(
  error: unknown,
): boolean {
  if (error instanceof ApiError) {
    return error.status === 409 || error.status === 404 || error.status >= 500;
  }

  return true;
}
