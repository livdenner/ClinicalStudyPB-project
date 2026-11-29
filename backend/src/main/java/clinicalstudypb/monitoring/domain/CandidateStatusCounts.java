package clinicalstudypb.monitoring.domain;

/**
 * Distribuição de candidaturas pelos sete valores de situação no fluxo de recrutamento (RF21/RF22).
 *
 * @param invited conta pendente de ativação
 * @param active conta ativada aguardando avaliação ou elegível sem consentimento definido
 * @param consentPending elegível aguardando decisão de consentimento
 * @param granted consentimento concedido aguardando inclusão
 * @param declined consentimento recusado
 * @param included candidato incluído como participante
 * @param cancelled candidatura cancelada
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record CandidateStatusCounts(
        long invited,
        long active,
        long consentPending,
        long granted,
        long declined,
        long included,
        long cancelled) {

    /**
     * Retorna todos os contadores de situação zerados.
     *
     * @return contagem zerada de situações de candidatura
     */
    public static CandidateStatusCounts zero() {
        return new CandidateStatusCounts(0L, 0L, 0L, 0L, 0L, 0L, 0L);
    }
}
