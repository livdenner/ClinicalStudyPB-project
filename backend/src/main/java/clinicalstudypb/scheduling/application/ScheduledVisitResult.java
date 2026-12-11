package clinicalstudypb.scheduling.application;

import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;

/**
 * Combina o agendamento persistido com os nomes públicos e a solicitação de reagendamento mais recente.
 *
 * @param visit entidade de agendamento persistida
 * @param participantName nome do participante no estudo
 * @param plannedVisitName nome da visita prevista no protocolo
 * @param latestRescheduleRequest solicitação de reagendamento mais recente da visita, quando houver
 * @author Lucas N. de Araújo
 * @since 2026-11-13
 * @version 0.0.2
 */
public record ScheduledVisitResult(
        ScheduledVisit visit,
        String participantName,
        String plannedVisitName,
        VisitRescheduleRequest latestRescheduleRequest) {

    /**
     * Construtor de conveniência para visitas sem solicitação de reagendamento vinculada.
     *
     * @param visit entidade de agendamento persistida
     * @param participantName nome do participante no estudo
     * @param plannedVisitName nome da visita prevista no protocolo
     */
    public ScheduledVisitResult(ScheduledVisit visit, String participantName, String plannedVisitName) {
        this(visit, participantName, plannedVisitName, null);
    }
}
