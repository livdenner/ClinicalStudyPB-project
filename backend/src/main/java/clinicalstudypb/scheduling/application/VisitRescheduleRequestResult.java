package clinicalstudypb.scheduling.application;

import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import java.time.Instant;

/**
 * Combina uma solicitação de reagendamento com os metadados públicos da visita e do participante (RF19).
 *
 * @param request entidade da solicitação persistida
 * @param participantName nome do participante no estudo
 * @param plannedVisitId identificador da visita prevista do protocolo
 * @param plannedVisitName nome da visita prevista do protocolo
 * @param originalScheduledAt data e hora originalmente agendadas da visita vinculada
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public record VisitRescheduleRequestResult(
        VisitRescheduleRequest request,
        String participantName,
        Long plannedVisitId,
        String plannedVisitName,
        Instant originalScheduledAt) {
}
