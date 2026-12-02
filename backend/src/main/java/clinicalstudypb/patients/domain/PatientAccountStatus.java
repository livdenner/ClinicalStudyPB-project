package clinicalstudypb.patients.domain;

/**
 * Situação derivada da conta {@code PARTICIPANT} exibida ao coordenador em {@code /api/patients}.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
public enum PatientAccountStatus {
    /** Conta ativada pelo participante ({@code active=true, activationPending=false, archivedAt=null}). */
    ACTIVE,
    /** Conta nunca ativada com convite ainda vigente ({@code expiresAt > agora}). */
    PENDING_ACTIVATION,
    /** Conta nunca ativada com convite vencido ({@code expiresAt <= agora}) ou invalidado. */
    EXPIRED,
    /** Conta nunca ativada arquivada logicamente ({@code archivedAt} preenchido). */
    ARCHIVED,
    /** Conta desativada pelo coordenador ({@code active=false, activationPending=false, archivedAt=null}). */
    DEACTIVATED
}
