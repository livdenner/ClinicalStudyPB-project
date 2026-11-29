package clinicalstudypb.studies.application;

import java.time.Instant;

/**
 * Invalida solicitações de retirada voluntária pendentes durante transições terminais do estudo (RF20).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
public interface StudyWithdrawalRequestLifecycle {

    /**
     * Marca como {@code CANCELLED} solicitações de retirada voluntária pendentes na mesma transação
     * de encerramento ({@code CLOSED}) ou cancelamento ({@code CANCELLED}) do estudo.
     *
     * @param studyId estudo encerrado ou cancelado
     * @param actorUserId pesquisador responsável que realizou a transição
     * @param occurredAt instante da transição
     */
    void cancelPendingWithdrawalRequests(Long studyId, Long actorUserId, Instant occurredAt);
}
