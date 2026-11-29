package clinicalstudypb.scheduling.domain;

/**
 * Decisão do coordenador sobre uma solicitação de reagendamento em aberto (RF19).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public enum RescheduleRequestDecision {
    /** Aceita o pedido, cancelando a visita atual e criando um novo agendamento. */
    ACCEPTED,
    /** Recusa o pedido com justificativa obrigatória, mantendo a visita original válida. */
    DECLINED
}
