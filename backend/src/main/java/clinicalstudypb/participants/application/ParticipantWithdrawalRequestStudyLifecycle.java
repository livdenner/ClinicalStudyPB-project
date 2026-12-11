package clinicalstudypb.participants.application;

import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import clinicalstudypb.participants.infrastructure.WithdrawalRequestRepository;
import clinicalstudypb.studies.application.StudyWithdrawalRequestLifecycle;
import java.time.Instant;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cancela solicitações de retirada voluntária pendentes na mesma transação do encerramento ou
 * cancelamento do estudo (RF20).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@Component
public class ParticipantWithdrawalRequestStudyLifecycle implements StudyWithdrawalRequestLifecycle {

    private final WithdrawalRequestRepository withdrawalRequestRepository;

    /**
     * Recebe o repositório de solicitações de retirada voluntária.
     *
     * @param withdrawalRequestRepository repositório de solicitações
     */
    public ParticipantWithdrawalRequestStudyLifecycle(WithdrawalRequestRepository withdrawalRequestRepository) {
        this.withdrawalRequestRepository = withdrawalRequestRepository;
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void cancelPendingWithdrawalRequests(Long studyId, Long actorUserId, Instant occurredAt) {
        withdrawalRequestRepository.cancelPendingByStudy(
                studyId, actorUserId, occurredAt,
                WithdrawalRequestStatus.PENDING, WithdrawalRequestStatus.CANCELLED);
    }
}
