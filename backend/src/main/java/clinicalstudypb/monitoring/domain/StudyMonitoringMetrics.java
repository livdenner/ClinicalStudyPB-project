package clinicalstudypb.monitoring.domain;

/**
 * Métricas detalhadas de um único estudo no painel de acompanhamento (RF21).
 *
 * @param study metadados básicos do estudo
 * @param candidates métricas de candidaturas do estudo
 * @param participants métricas de participantes do estudo
 * @param visits métricas de visitas do estudo
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record StudyMonitoringMetrics(
        StudySnapshot study,
        CandidateMetrics candidates,
        ParticipantMetrics participants,
        VisitMetrics visits) {
}
