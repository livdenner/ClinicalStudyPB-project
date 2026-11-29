package clinicalstudypb.scheduling.api;

import clinicalstudypb.scheduling.application.VisitRescheduleRequestResult;
import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Representação HTTP de uma solicitação de reagendamento exibida à equipe do estudo (RF19).
 *
 * @param id identificador da solicitação
 * @param studyId identificador do estudo
 * @param participantId identificador do participante
 * @param participantName nome do participante
 * @param visitId identificador da visita agendada original
 * @param plannedVisitId identificador da visita prevista
 * @param plannedVisitName nome da visita prevista
 * @param originalScheduledAt data e hora originalmente agendadas
 * @param status situação da solicitação
 * @param reason motivo informado pelo participante
 * @param suggestedScheduledAt data sugerida pelo participante, quando houver
 * @param requestedByUserId usuário participante que abriu o pedido
 * @param createdAt instante de abertura do pedido
 * @param decidedByUserId coordenador que decidiu, ausente em PENDING ou CANCELLED automático
 * @param decidedAt instante da decisão ou cancelamento automático, ausente em PENDING
 * @param decisionNote observação do aceite ou justificativa da recusa, quando houver
 * @param newScheduledVisitId identificador da nova visita criada, presente só em ACCEPTED
 * @param newScheduledAt data e hora da nova visita criada, presente só em ACCEPTED
 * @param version versão para If-Match e ETag
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "VisitRescheduleRequest", requiredProperties = {
    "id", "studyId", "participantId", "participantName", "visitId", "plannedVisitId",
    "plannedVisitName", "originalScheduledAt", "status", "reason", "requestedByUserId",
    "createdAt", "version"
})
public record VisitRescheduleRequestResponse(
        Long id,
        Long studyId,
        Long participantId,
        String participantName,
        Long visitId,
        Long plannedVisitId,
        String plannedVisitName,
        Instant originalScheduledAt,
        RescheduleRequestStatus status,
        String reason,
        Instant suggestedScheduledAt,
        Long requestedByUserId,
        Instant createdAt,
        Long decidedByUserId,
        Instant decidedAt,
        String decisionNote,
        Long newScheduledVisitId,
        Instant newScheduledAt,
        Long version) {

    /**
     * Converte o resultado de aplicação no payload HTTP do contrato.
     *
     * @param result solicitação enriquecida com metadados públicos
     * @return representação serializável da solicitação
     */
    public static VisitRescheduleRequestResponse from(VisitRescheduleRequestResult result) {
        VisitRescheduleRequest request = result.request();
        return new VisitRescheduleRequestResponse(
                request.getId(),
                request.getStudyId(),
                request.getParticipantId(),
                result.participantName(),
                request.getScheduledVisitId(),
                result.plannedVisitId(),
                result.plannedVisitName(),
                result.originalScheduledAt(),
                request.getStatus(),
                request.getReason(),
                request.getSuggestedScheduledAt(),
                request.getRequestedByUserId(),
                request.getCreatedAt(),
                request.getDecidedByUserId(),
                request.getDecidedAt(),
                request.getDecisionNote(),
                request.getNewScheduledVisitId(),
                request.getNewScheduledAt(),
                request.getVersion());
    }
}
