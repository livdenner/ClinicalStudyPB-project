package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.MonitoringSummary;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON do bloco consolidado do painel de acompanhamento (RF21).
 *
 * @param studies quantitativo de estudos por situação
 * @param candidates métricas consolidadas de candidaturas
 * @param participants métricas consolidadas de participantes
 * @param visits métricas consolidadas de visitas
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "MonitoringSummary", requiredProperties = {
    "studies", "candidates", "participants", "visits"
})
public record MonitoringSummaryResponse(
        StudyCountsResponse studies,
        CandidateMetricsResponse candidates,
        ParticipantMetricsResponse participants,
        VisitMetricsResponse visits) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param summary resumo consolidado do painel
     * @return payload JSON correspondente
     */
    public static MonitoringSummaryResponse from(MonitoringSummary summary) {
        return new MonitoringSummaryResponse(
                StudyCountsResponse.from(summary.studies()),
                CandidateMetricsResponse.from(summary.candidates()),
                ParticipantMetricsResponse.from(summary.participants()),
                VisitMetricsResponse.from(summary.visits()));
    }
}
