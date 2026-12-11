package clinicalstudypb.scheduling.infrastructure;

/**
 * Projeção mínima para identificar participante e visita de uma solicitação antes do bloqueio pessimista.
 *
 * @param participantId identificador do participante
 * @param scheduledVisitId identificador da visita agendada vinculada
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public record RescheduleRequestScope(Long participantId, Long scheduledVisitId) {
}
