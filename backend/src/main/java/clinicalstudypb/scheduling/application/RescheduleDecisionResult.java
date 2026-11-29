package clinicalstudypb.scheduling.application;

/**
 * Resultado completo da decisão do coordenador sobre uma solicitação de reagendamento (RF19).
 *
 * @param request solicitação atualizada após aceite ou recusa
 * @param originalVisit visita original atualizada ({@code CANCELLED} em aceite; {@code SCHEDULED} em recusa)
 * @param newVisit nova visita {@code SCHEDULED} criada atomicamente no aceite, ou {@code null} na recusa
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public record RescheduleDecisionResult(
        VisitRescheduleRequestResult request,
        ScheduledVisitResult originalVisit,
        ScheduledVisitResult newVisit) {
}
