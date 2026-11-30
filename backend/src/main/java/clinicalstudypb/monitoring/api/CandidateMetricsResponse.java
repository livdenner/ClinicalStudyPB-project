package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.CandidateMetrics;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON das métricas compartilhadas de candidaturas e pessoas distintas (RF21/RF22).
 *
 * @param total total de candidaturas no escopo
 * @param distinctPeople contas únicas entre as candidaturas
 * @param byStatus distribuição pelos sete estados de candidatura
 * @param byEligibility distribuição de elegibilidade das não canceladas
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "CandidateMetrics", requiredProperties = {
    "total", "distinctPeople", "byStatus", "byEligibility"
})
public record CandidateMetricsResponse(
        long total,
        long distinctPeople,
        CandidateStatusCountsResponse byStatus,
        EligibilityStatusCountsResponse byEligibility) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param metrics métricas de candidaturas
     * @return payload JSON correspondente
     */
    public static CandidateMetricsResponse from(CandidateMetrics metrics) {
        return new CandidateMetricsResponse(
                metrics.total(),
                metrics.distinctPeople(),
                CandidateStatusCountsResponse.from(metrics.byStatus()),
                EligibilityStatusCountsResponse.from(metrics.byEligibility()));
    }
}
