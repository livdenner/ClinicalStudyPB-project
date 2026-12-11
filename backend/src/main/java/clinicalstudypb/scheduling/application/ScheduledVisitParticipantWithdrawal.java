package clinicalstudypb.scheduling.application;

import clinicalstudypb.participants.application.ParticipantWithdrawalVisits;
import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.ScheduledVisitStatus;
import clinicalstudypb.scheduling.infrastructure.ScheduledVisitRepository;
import clinicalstudypb.scheduling.infrastructure.VisitRescheduleRequestRepository;
import java.time.Instant;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cancela as visitas futuras e eventuais solicitações de reagendamento pendentes do participante
 * retirado dentro da transação da retirada (RF16 e RF19).
 *
 * @author Allan Guilherme
 * @author Lucas N. de Araújo
 * @since 2026-11-14
 * @version 0.0.2
 */
@Component
public class ScheduledVisitParticipantWithdrawal implements ParticipantWithdrawalVisits {

    /** Justificativa gravada em {@code outcomeNote}, publicada no contrato. */
    static final String WITHDRAWAL_NOTE = "Retirada do participante";

    private final ScheduledVisitRepository repository;
    private final VisitRescheduleRequestRepository rescheduleRequestRepository;

    /**
     * Recebe os repositórios de agendamentos e de solicitações de reagendamento.
     *
     * @param repository repositório de agendamentos
     * @param rescheduleRequestRepository repositório de solicitações de reagendamento
     */
    public ScheduledVisitParticipantWithdrawal(ScheduledVisitRepository repository,
                                               VisitRescheduleRequestRepository rescheduleRequestRepository) {
        this.repository = repository;
        this.rescheduleRequestRepository = rescheduleRequestRepository;
    }

    /**
     * Exige a transação da retirada: sem ela, o cancelamento poderia ser gravado sozinho.
     */
    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public int cancelFutureScheduledVisits(Long studyId, Long participantId, Long actorUserId,
                                           Instant withdrawnAt) {
        int cancelledVisits = repository.cancelFutureByParticipant(studyId, participantId, actorUserId, withdrawnAt,
                WITHDRAWAL_NOTE, ScheduledVisitStatus.SCHEDULED, ScheduledVisitStatus.CANCELLED);
        rescheduleRequestRepository.cancelPendingByParticipant(studyId, participantId, withdrawnAt,
                RescheduleRequestStatus.PENDING, RescheduleRequestStatus.CANCELLED);
        return cancelledVisits;
    }
}
