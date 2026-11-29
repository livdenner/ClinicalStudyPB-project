package clinicalstudypb.me.api;

import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Visão do participante sobre a solicitação de retirada voluntária mais recente (RF20).
 * A autoria da resolução não é exposta ao participante.
 *
 * @param id identificador da solicitação
 * @param participantId participação da conta autenticada no estudo
 * @param studyId identificador do estudo
 * @param status situação atual ({@code PENDING}, {@code COMPLETED} ou {@code CANCELLED})
 * @param reason motivo opcional informado pelo participante, quando preenchido
 * @param requestedAt instante de criação da solicitação
 * @param resolvedAt instante de conclusão (RF16) ou cancelamento automático; ausente em PENDING
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "ParticipantWithdrawalRequestView", requiredProperties = {
    "id", "participantId", "studyId", "status", "requestedAt"
})
public record ParticipantWithdrawalRequestViewResponse(
        Long id,
        Long participantId,
        Long studyId,
        WithdrawalRequestStatus status,
        String reason,
        Instant requestedAt,
        Instant resolvedAt) {

    /**
     * Converte a entidade persistida na visão do participante, omitindo a autoria da resolução.
     *
     * @param request solicitação vinculada à participação, ou {@code null}
     * @return representação serializável ou {@code null}
     */
    public static ParticipantWithdrawalRequestViewResponse from(WithdrawalRequest request) {
        if (request == null) {
            return null;
        }
        return new ParticipantWithdrawalRequestViewResponse(
                request.getId(),
                request.getParticipantId(),
                request.getStudyId(),
                request.getStatus(),
                request.getReason(),
                request.getRequestedAt(),
                request.getResolvedAt());
    }
}
