package clinicalstudypb.patients.domain;

import java.time.Instant;
import java.util.List;

/**
 * Visão consolidada de uma conta {@code PARTICIPANT} gerida pelo coordenador em {@code /api/patients}.
 *
 * @param userId identificador da conta do paciente
 * @param name nome da pessoa
 * @param email e-mail da conta
 * @param accountStatus situação derivada da conta
 * @param hasActiveParticipation indica participação {@code ACTIVE} em ao menos um estudo
 * @param activationExpiresAt expiração do último convite pendente em {@code PENDING_ACTIVATION}/{@code EXPIRED}
 * @param archivedAt instante do arquivamento lógico, preenchido apenas em {@code ARCHIVED}
 * @param studies histórico de candidaturas e participações ordenado por {@code studyId} e {@code candidateId}
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
public record PatientAccountView(
        Long userId,
        String name,
        String email,
        PatientAccountStatus accountStatus,
        boolean hasActiveParticipation,
        Instant activationExpiresAt,
        Instant archivedAt,
        List<PatientStudySummary> studies) {

    /** Garante imutabilidade da lista de estudos associados ao paciente. */
    public PatientAccountView {
        studies = studies == null ? List.of() : List.copyOf(studies);
    }
}
