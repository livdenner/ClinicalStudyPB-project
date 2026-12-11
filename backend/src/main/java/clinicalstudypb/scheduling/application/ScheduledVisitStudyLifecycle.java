package clinicalstudypb.scheduling.application;

import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.ScheduledVisitStatus;
import clinicalstudypb.scheduling.infrastructure.ScheduledVisitRepository;
import clinicalstudypb.scheduling.infrastructure.VisitRescheduleRequestRepository;
import clinicalstudypb.studies.application.StudySchedulingLifecycle;
import java.time.Instant;
import org.springframework.stereotype.Component;

/**
 * Integra visitas agendadas e solicitações de reagendamento às mudanças de estado do estudo.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-13
 * @version 0.0.2
 */
@Component
public class ScheduledVisitStudyLifecycle implements StudySchedulingLifecycle {

    private static final String CANCELLATION_NOTE = "Cancelamento do estudo";

    private final ScheduledVisitRepository repository;
    private final VisitRescheduleRequestRepository rescheduleRequestRepository;

    /**
     * Recebe os repositórios de agendamentos e de solicitações de reagendamento.
     *
     * @param repository repositório de agendamentos
     * @param rescheduleRequestRepository repositório de solicitações de reagendamento
     */
    public ScheduledVisitStudyLifecycle(ScheduledVisitRepository repository,
                                        VisitRescheduleRequestRepository rescheduleRequestRepository) {
        this.repository = repository;
        this.rescheduleRequestRepository = rescheduleRequestRepository;
    }

    @Override
    public boolean hasScheduledVisits(Long studyId) {
        return repository.existsByStudyIdAndStatus(studyId, ScheduledVisitStatus.SCHEDULED);
    }

    @Override
    public void cancelPendingScheduledVisits(Long studyId, Long actorUserId, Instant occurredAt) {
        repository.cancelPendingByStudy(studyId, actorUserId, occurredAt, CANCELLATION_NOTE,
                ScheduledVisitStatus.SCHEDULED, ScheduledVisitStatus.CANCELLED);
        rescheduleRequestRepository.cancelPendingByStudy(studyId, occurredAt,
                RescheduleRequestStatus.PENDING, RescheduleRequestStatus.CANCELLED);
    }
}
