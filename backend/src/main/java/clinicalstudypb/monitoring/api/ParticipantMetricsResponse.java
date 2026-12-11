package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.ParticipantMetrics;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON das métricas compartilhadas de participantes incluídos (RF21/RF22).
 *
 * @param total total acumulado ({@code active + withdrawn})
 * @param active participantes ativos
 * @param withdrawn participantes retirados
 * @param distinctPeople contas únicas incluídas no escopo
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "ParticipantMetrics", requiredProperties = {"total", "active", "withdrawn", "distinctPeople"})
public record ParticipantMetricsResponse(
        long total,
        long active,
        long withdrawn,
        long distinctPeople) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param metrics métricas de participantes incluídos
     * @return payload JSON correspondente
     */
    public static ParticipantMetricsResponse from(ParticipantMetrics metrics) {
        return new ParticipantMetricsResponse(
                metrics.total(),
                metrics.active(),
                metrics.withdrawn(),
                metrics.distinctPeople());
    }
}
