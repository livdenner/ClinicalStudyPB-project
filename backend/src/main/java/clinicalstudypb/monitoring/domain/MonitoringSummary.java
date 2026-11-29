package clinicalstudypb.monitoring.domain;

/**
 * Bloco consolidado de métricas do painel de acompanhamento (RF21).
 *
 * @param studies quantitativos de estudos por situação
 * @param candidates métricas consolidadas de candidaturas
 * @param participants métricas consolidadas de participantes
 * @param visits métricas consolidadas de visitas
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record MonitoringSummary(
        StudyCounts studies,
        CandidateMetrics candidates,
        ParticipantMetrics participants,
        VisitMetrics visits) {

    /**
     * Retorna resumo completamente zerado para base sem estudos.
     *
     * @return resumo zerado do painel
     */
    public static MonitoringSummary zero() {
        return new MonitoringSummary(
                StudyCounts.zero(),
                CandidateMetrics.zero(),
                ParticipantMetrics.zero(),
                VisitMetrics.zero());
    }
}
