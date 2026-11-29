package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.EligibilityStatusCounts;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON da distribuição de elegibilidade entre candidaturas não canceladas (RF21/RF22).
 *
 * @param pending candidaturas pendentes de avaliação
 * @param eligible candidaturas elegíveis
 * @param ineligible candidaturas inelegíveis
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "EligibilityStatusCounts", requiredProperties = {"pending", "eligible", "ineligible"})
public record EligibilityStatusCountsResponse(
        long pending,
        long eligible,
        long ineligible) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param counts distribuição de elegibilidade
     * @return payload JSON correspondente
     */
    public static EligibilityStatusCountsResponse from(EligibilityStatusCounts counts) {
        return new EligibilityStatusCountsResponse(counts.pending(), counts.eligible(), counts.ineligible());
    }
}
