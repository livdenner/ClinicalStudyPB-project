package clinicalstudypb.monitoring.domain;

/**
 * Métricas compartilhadas de candidaturas e pessoas distintas no escopo (RF21/RF22).
 *
 * @param total total de candidaturas no escopo
 * @param distinctPeople contas únicas de participantes entre as candidaturas
 * @param byStatus distribuição pelos sete estados de candidatura
 * @param byEligibility distribuição de elegibilidade das candidaturas não canceladas
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record CandidateMetrics(
        long total,
        long distinctPeople,
        CandidateStatusCounts byStatus,
        EligibilityStatusCounts byEligibility) {

    /**
     * Retorna métricas de candidatura completamente zeradas.
     *
     * @return métricas zeradas de candidatos
     */
    public static CandidateMetrics zero() {
        return new CandidateMetrics(0L, 0L, CandidateStatusCounts.zero(), EligibilityStatusCounts.zero());
    }
}
