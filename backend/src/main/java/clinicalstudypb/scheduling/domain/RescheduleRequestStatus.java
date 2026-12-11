package clinicalstudypb.scheduling.domain;

/**
 * Situação da solicitação de reagendamento de visita aberta pelo participante (RF19).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public enum RescheduleRequestStatus {
    /** Aguardando análise da coordenação. */
    PENDING,
    /** Aceita pelo coordenador com criação atômica de novo agendamento. */
    ACCEPTED,
    /** Recusada pelo coordenador com justificativa obrigatória. */
    DECLINED,
    /** Cancelada automaticamente por desfecho (RF13), retirada (RF16) ou cancelamento do estudo. */
    CANCELLED
}
