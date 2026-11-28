package clinicalstudypb.scheduling.api;

import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Resumo da solicitação de reagendamento mais recente vinculada a uma {@code ScheduledVisit} (RF19).
 *
 * @param id identificador da solicitação
 * @param status situação atual da solicitação
 * @param reason motivo informado pelo participante
 * @param suggestedScheduledAt data e hora sugeridas, quando informadas
 * @param createdAt instante de abertura da solicitação
 * @param decidedByUserId coordenador que decidiu, ausente em PENDING ou CANCELLED automático
 * @param decidedAt instante da decisão ou cancelamento automático, ausente em PENDING
 * @param decisionNote observação do aceite ou justificativa da recusa, quando houver
 * @param newScheduledVisitId identificador da nova visita criada, presente só em ACCEPTED
 * @param newScheduledAt data e hora da nova visita criada, presente só em ACCEPTED
 * @param version versão para If-Match ao decidir o pedido
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "VisitRescheduleRequestSummary", requiredProperties = {
    "id", "status", "reason", "createdAt", "version"
})
public record VisitRescheduleRequestSummaryResponse(
        Long id,
        RescheduleRequestStatus status,
        String reason,
        Instant suggestedScheduledAt,
        Instant createdAt,
        Long decidedByUserId,
        Instant decidedAt,
        String decisionNote,
        Long newScheduledVisitId,
        Instant newScheduledAt,
        Long version) {

    /**
     * Converte a entidade de solicitação para o resumo embutido na visita agendada.
     *
     * @param request entidade persistida, ou {@code null} quando a visita não tem solicitação
     * @return resumo serializável ou {@code null}
     */
    public static VisitRescheduleRequestSummaryResponse from(VisitRescheduleRequest request) {
        if (request == null) {
            return null;
        }
        return new VisitRescheduleRequestSummaryResponse(
                request.getId(),
                request.getStatus(),
                request.getReason(),
                request.getSuggestedScheduledAt(),
                request.getCreatedAt(),
                request.getDecidedByUserId(),
                request.getDecidedAt(),
                request.getDecisionNote(),
                request.getNewScheduledVisitId(),
                request.getNewScheduledAt(),
                request.getVersion());
    }
}
