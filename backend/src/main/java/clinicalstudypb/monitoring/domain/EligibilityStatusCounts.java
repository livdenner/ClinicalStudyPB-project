package clinicalstudypb.monitoring.domain;

/**
 * Contagem de elegibilidade exclusivamente das candidaturas não canceladas (RF21/RF22).
 *
 * @param pending candidaturas com elegibilidade pendente
 * @param eligible candidaturas avaliadas como elegíveis
 * @param ineligible candidaturas avaliadas como inelegíveis
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record EligibilityStatusCounts(
        long pending,
        long eligible,
        long ineligible) {

    /**
     * Retorna contadores zerados de elegibilidade.
     *
     * @return contagem zerada de elegibilidade
     */
    public static EligibilityStatusCounts zero() {
        return new EligibilityStatusCounts(0L, 0L, 0L);
    }
}
