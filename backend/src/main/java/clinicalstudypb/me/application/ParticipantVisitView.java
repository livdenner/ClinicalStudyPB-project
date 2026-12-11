package clinicalstudypb.me.application;

import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import clinicalstudypb.visits.api.PlannedActivityResponse;
import java.util.List;

/**
 * Visita agendada da conta autenticada com os nomes, atividades e solicitação mais recente (RF18 e RF19).
 *
 * @param visit agendamento da participação
 * @param studyTitle título do estudo
 * @param plannedVisitName nome da visita prevista no protocolo
 * @param activities atividades previstas da visita na ordem do protocolo
 * @param latestRescheduleRequest solicitação de reagendamento mais recente da visita, quando houver
 * @author Allan Guilherme
 * @author Lucas N. de Araújo
 * @since 2026-11-17
 * @version 0.0.2
 */
public record ParticipantVisitView(
        ScheduledVisit visit,
        String studyTitle,
        String plannedVisitName,
        List<PlannedActivityResponse> activities,
        VisitRescheduleRequest latestRescheduleRequest) {

    /**
     * Garante lista imutável e não nula de atividades previstas na visão.
     */
    public ParticipantVisitView {
        activities = activities == null ? List.of() : List.copyOf(activities);
    }

    /**
     * Construtor de conveniência para visitas sem solicitação de reagendamento vinculada.
     *
     * @param visit agendamento da participação
     * @param studyTitle título do estudo
     * @param plannedVisitName nome da visita prevista no protocolo
     * @param activities atividades previstas da visita
     */
    public ParticipantVisitView(ScheduledVisit visit,
                                String studyTitle,
                                String plannedVisitName,
                                List<PlannedActivityResponse> activities) {
        this(visit, studyTitle, plannedVisitName, activities, null);
    }
}
