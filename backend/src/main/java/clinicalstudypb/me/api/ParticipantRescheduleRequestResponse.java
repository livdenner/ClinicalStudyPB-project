package clinicalstudypb.me.api;

import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Visão do participante sobre a solicitação de reagendamento vinculada a uma visita (RF19).
 *
 * @param id identificador da solicitação
 * @param visitId identificador da visita agendada original
 * @param status situação atual da solicitação
 * @param reason motivo informado pelo participante
 * @param suggestedScheduledAt data sugerida pelo participante, quando informada
 * @param createdAt instante de abertura do pedido
 * @param decidedAt instante da decisão ou do cancelamento automático, ausente em PENDING
 * @param decisionNote justificativa ou observação da decisão, quando houver
 * @param newScheduledVisitId identificador da nova visita criada, presente só em ACCEPTED
 * @param newScheduledAt data e hora da nova visita criada, presente só em ACCEPTED
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "ParticipantRescheduleRequest", requiredProperties = {
    "id", "visitId", "status", "reason", "createdAt"
})
public record ParticipantRescheduleRequestResponse(
        Long id,
        Long visitId,
        RescheduleRequestStatus status,
        String reason,
        Instant suggestedScheduledAt,
        Instant createdAt,
        Instant decidedAt,
        String decisionNote,
        Long newScheduledVisitId,
        Instant newScheduledAt) {

    /**
     * Converte a entidade persistida para a visão pública do participante no aplicativo.
     *
     * @param request solicitação vinculada à visita, ou {@code null}
     * @return payload serializável ou {@code null}
     */
    public static ParticipantRescheduleRequestResponse from(VisitRescheduleRequest request) {
        if (request == null) {
            return null;
        }
        return new ParticipantRescheduleRequestResponse(
                request.getId(),
                request.getScheduledVisitId(),
                request.getStatus(),
                request.getReason(),
                request.getSuggestedScheduledAt(),
                request.getCreatedAt(),
                request.getDecidedAt(),
                request.getDecisionNote(),
                request.getNewScheduledVisitId(),
                request.getNewScheduledAt());
    }
}
