package clinicalstudypb.scheduling.api;

import clinicalstudypb.scheduling.application.RescheduleDecisionResult;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Resultado HTTP da decisão sobre uma solicitação de reagendamento (RF19).
 *
 * @param request solicitação atualizada
 * @param originalVisit visita original atualizada ({@code CANCELLED} em aceite; {@code SCHEDULED} em recusa)
 * @param newVisit nova visita {@code SCHEDULED} criada no aceite; ausente na recusa
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "RescheduleRequestDecisionResponse", requiredProperties = {"request", "originalVisit"})
public record RescheduleRequestDecisionResponse(
        VisitRescheduleRequestResponse request,
        ScheduledVisitResponse originalVisit,
        ScheduledVisitResponse newVisit) {

    /**
     * Converte o resultado de aplicação no payload HTTP da decisão.
     *
     * @param result resultado consolidado da decisão
     * @return resposta serializável
     */
    public static RescheduleRequestDecisionResponse from(RescheduleDecisionResult result) {
        ScheduledVisitResponse createdVisit = result.newVisit() != null
                ? ScheduledVisitResponse.from(result.newVisit())
                : null;
        return new RescheduleRequestDecisionResponse(
                VisitRescheduleRequestResponse.from(result.request()),
                ScheduledVisitResponse.from(result.originalVisit()),
                createdVisit);
    }
}
