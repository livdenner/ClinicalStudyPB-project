package clinicalstudypb.scheduling.infrastructure;

/**
 * Projeção mínima para identificar estudo e participação de uma visita antes do bloqueio pessimista.
 *
 * @param studyId identificador do estudo
 * @param participantId identificador da participação
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public record ScheduledVisitScope(Long studyId, Long participantId) {
}
