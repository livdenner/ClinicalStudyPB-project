package clinicalstudypb.monitoring.domain;

/**
 * Métricas compartilhadas de participantes incluídos no escopo (RF21/RF22).
 *
 * @param total total acumulado de incluídos ({@code active + withdrawn})
 * @param active participantes com vínculo ativo
 * @param withdrawn participantes retirados do estudo
 * @param distinctPeople contas únicas incluídas no escopo
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record ParticipantMetrics(
        long total,
        long active,
        long withdrawn,
        long distinctPeople) {

    /**
     * Retorna métricas zeradas de participantes incluídos.
     *
     * @return métricas zeradas de participantes
     */
    public static ParticipantMetrics zero() {
        return new ParticipantMetrics(0L, 0L, 0L, 0L);
    }
}
