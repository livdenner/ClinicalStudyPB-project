package clinicalstudypb.participants.domain;

/**
 * Situação da solicitação de retirada voluntária aberta pelo participante no aplicativo (RF20).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
public enum WithdrawalRequestStatus {
    /** Aguardando efetivação pelo coordenador via RF16. */
    PENDING,
    /** Concluída automaticamente ao efetivar a retirada em RF16. */
    COMPLETED,
    /** Cancelada automaticamente ao encerrar (CLOSED) ou cancelar (CANCELLED) o estudo. */
    CANCELLED
}
