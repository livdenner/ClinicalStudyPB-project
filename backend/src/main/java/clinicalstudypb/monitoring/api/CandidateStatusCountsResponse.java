package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.CandidateStatusCounts;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON da distribuição de candidaturas pelos sete estados (RF21/RF22).
 *
 * @param invited convites pendentes de ativação
 * @param active contas ativadas aguardando avaliação
 * @param consentPending elegíveis aguardando decisão de consentimento
 * @param granted consentimento concedido
 * @param declined consentimento recusado
 * @param included incluídos como participantes
 * @param cancelled candidaturas canceladas
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "CandidateStatusCounts", requiredProperties = {
    "invited", "active", "consentPending", "granted", "declined", "included", "cancelled"
})
public record CandidateStatusCountsResponse(
        long invited,
        long active,
        long consentPending,
        long granted,
        long declined,
        long included,
        long cancelled) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param counts distribuição de situações de candidatura
     * @return payload JSON correspondente
     */
    public static CandidateStatusCountsResponse from(CandidateStatusCounts counts) {
        return new CandidateStatusCountsResponse(
                counts.invited(),
                counts.active(),
                counts.consentPending(),
                counts.granted(),
                counts.declined(),
                counts.included(),
                counts.cancelled());
    }
}
