package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.VisitMetrics;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON das métricas compartilhadas de visitas agendadas (RF21/RF22).
 *
 * @param total total de visitas agendadas
 * @param done visitas realizadas
 * @param absent visitas com ausência
 * @param cancelled visitas canceladas
 * @param pending visitas em estado {@code SCHEDULED}, incluindo vencidas
 * @param overduePending visitas {@code SCHEDULED} com {@code scheduledAt <= generatedAt}
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "VisitMetrics", requiredProperties = {
    "total", "done", "absent", "cancelled", "pending", "overduePending"
})
public record VisitMetricsResponse(
        long total,
        long done,
        long absent,
        long cancelled,
        long pending,
        long overduePending) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param metrics métricas de visitas agendadas
     * @return payload JSON correspondente
     */
    public static VisitMetricsResponse from(VisitMetrics metrics) {
        return new VisitMetricsResponse(
                metrics.total(),
                metrics.done(),
                metrics.absent(),
                metrics.cancelled(),
                metrics.pending(),
                metrics.overduePending());
    }
}
