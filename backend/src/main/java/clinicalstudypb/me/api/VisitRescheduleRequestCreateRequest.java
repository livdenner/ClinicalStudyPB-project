package clinicalstudypb.me.api;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.OffsetDateTime;

/**
 * Pedido de reagendamento enviado pelo participante autenticado no aplicativo (RF19).
 *
 * @param reason motivo obrigatório do pedido (1 a 500 caracteres após trim)
 * @param suggestedScheduledAt data e hora sugeridas opcionais com fuso horário
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@Schema(name = "VisitRescheduleRequestCreate")
public record VisitRescheduleRequestCreateRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, minLength = 1, maxLength = 500,
                description = "Motivo obrigatório do pedido de reagendamento")
        String reason,
        @Schema(description = "Data e hora sugeridas opcionais em ISO 8601 com fuso horário")
        OffsetDateTime suggestedScheduledAt) {
}
