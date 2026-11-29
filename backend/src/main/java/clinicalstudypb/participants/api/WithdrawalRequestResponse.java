package clinicalstudypb.participants.api;

import clinicalstudypb.participants.application.WithdrawalRequestResult;
import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Representação HTTP de uma solicitação de retirada voluntária exibida à equipe do estudo (RF20).
 *
 * @param id identificador da solicitação
 * @param studyId identificador do estudo
 * @param participantId identificador da participação
 * @param participantName nome do participante incluído
 * @param status situação atual ({@code PENDING}, {@code COMPLETED} ou {@code CANCELLED})
 * @param reason motivo opcional informado pelo participante, quando preenchido
 * @param requestedAt instante de criação da solicitação
 * @param resolvedByUserId autor da conclusão (RF16) ou encerramento/cancelamento do estudo; ausente em PENDING
 * @param resolvedAt instante da resolução; ausente em PENDING
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "WithdrawalRequest", requiredProperties = {
    "id", "studyId", "participantId", "participantName", "status", "requestedAt"
})
public record WithdrawalRequestResponse(
        Long id,
        Long studyId,
        Long participantId,
        String participantName,
        WithdrawalRequestStatus status,
        String reason,
        Instant requestedAt,
        Long resolvedByUserId,
        Instant resolvedAt) {

    /**
     * Converte o resultado de aplicação no payload HTTP do contrato.
     *
     * @param result solicitação enriquecida com o nome do participante
     * @return representação serializável da solicitação
     */
    public static WithdrawalRequestResponse from(WithdrawalRequestResult result) {
        WithdrawalRequest request = result.request();
        return new WithdrawalRequestResponse(
                request.getId(),
                request.getStudyId(),
                request.getParticipantId(),
                result.participantName(),
                request.getStatus(),
                request.getReason(),
                request.getRequestedAt(),
                request.getResolvedByUserId(),
                request.getResolvedAt());
    }
}
