package clinicalstudypb.scheduling.api;

import clinicalstudypb.scheduling.domain.RescheduleRequestDecision;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;

/**
 * Entrada da decisão do coordenador sobre uma solicitação de reagendamento {@code PENDING} (RF19).
 *
 * @param decision decisão escolhida ({@code ACCEPTED} ou {@code DECLINED})
 * @param newScheduledAt nova data e hora com fuso (obrigatória em {@code ACCEPTED}; proibida em {@code DECLINED})
 * @param note observação opcional em {@code ACCEPTED}; justificativa obrigatória em {@code DECLINED}
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@Schema(name = "RescheduleRequestDecisionRequest")
public record RescheduleRequestDecisionRequest(
        @NotNull RescheduleRequestDecision decision,
        OffsetDateTime newScheduledAt,
        @Schema(maxLength = 500) String note) {
}
