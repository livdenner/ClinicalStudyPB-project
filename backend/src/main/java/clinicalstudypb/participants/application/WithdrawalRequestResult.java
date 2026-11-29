package clinicalstudypb.participants.application;

import clinicalstudypb.participants.domain.WithdrawalRequest;

/**
 * Combina a solicitação de retirada voluntária persistida com o nome público do participante (RF20).
 *
 * @param request entidade persistida da solicitação
 * @param participantName nome do participante no estudo
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
public record WithdrawalRequestResult(WithdrawalRequest request, String participantName) {
}
