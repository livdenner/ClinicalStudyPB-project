package clinicalstudypb.monitoring.domain;

/**
 * Métricas compartilhadas de visitas agendadas no escopo (RF21/RF22).
 *
 * @param total total de visitas agendadas ({@code done + absent + cancelled + pending})
 * @param done visitas realizadas
 * @param absent visitas com ausência registrada
 * @param cancelled visitas canceladas
 * @param pending visitas em estado {@code SCHEDULED}, incluindo vencidas sem desfecho
 * @param overduePending subconjunto de visitas {@code SCHEDULED} com {@code scheduledAt <= generatedAt}
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record VisitMetrics(
        long total,
        long done,
        long absent,
        long cancelled,
        long pending,
        long overduePending) {

    /**
     * Retorna métricas zeradas de visitas agendadas.
     *
     * @return métricas zeradas de visitas
     */
    public static VisitMetrics zero() {
        return new VisitMetrics(0L, 0L, 0L, 0L, 0L, 0L);
    }
}
