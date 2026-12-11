package clinicalstudypb.patients.api;

import clinicalstudypb.patients.domain.PatientAccountStatus;
import clinicalstudypb.patients.domain.PatientAccountView;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.List;

/**
 * Representação JSON de uma conta de paciente/candidato exibida ao coordenador em {@code /api/patients}.
 *
 * @param userId identificador da conta
 * @param name nome da pessoa
 * @param email e-mail da conta
 * @param accountStatus situação derivada da conta
 * @param hasActiveParticipation indica participação {@code ACTIVE} em ao menos um estudo
 * @param activationExpiresAt expiração do último convite pendente em {@code PENDING_ACTIVATION} ou {@code EXPIRED}
 * @param archivedAt instante do arquivamento lógico, presente apenas em {@code ARCHIVED}
 * @param studies histórico completo de candidaturas/participações por estudo
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "PatientAccount", requiredProperties = {
    "userId", "name", "email", "accountStatus", "hasActiveParticipation", "studies"
})
public record PatientAccountResponse(
        Long userId,
        String name,
        String email,
        PatientAccountStatus accountStatus,
        boolean hasActiveParticipation,
        Instant activationExpiresAt,
        Instant archivedAt,
        List<PatientStudySummaryResponse> studies) {

    /** Garante array não nulo na serialização do contrato. */
    public PatientAccountResponse {
        studies = studies == null ? List.of() : List.copyOf(studies);
    }

    /**
     * Converte a visão consolidada da conta para o payload HTTP do contrato OpenAPI.
     *
     * @param view visão consolidada da conta {@code PARTICIPANT}
     * @return resposta serializável em JSON
     */
    public static PatientAccountResponse from(PatientAccountView view) {
        return new PatientAccountResponse(
                view.userId(),
                view.name(),
                view.email(),
                view.accountStatus(),
                view.hasActiveParticipation(),
                view.activationExpiresAt(),
                view.archivedAt(),
                view.studies().stream().map(PatientStudySummaryResponse::from).toList());
    }
}
