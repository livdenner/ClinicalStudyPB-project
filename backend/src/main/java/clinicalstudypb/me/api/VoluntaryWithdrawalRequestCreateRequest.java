package clinicalstudypb.me.api;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Pedido opcional de retirada voluntária enviado pelo participante autenticado no aplicativo (RF20).
 *
 * @param reason motivo opcional informado pelo participante (até 500 caracteres após trim)
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@Schema(name = "VoluntaryWithdrawalRequestCreate")
public record VoluntaryWithdrawalRequestCreateRequest(
        @Schema(maxLength = 500,
                description = "Motivo opcional informado pelo participante; em branco equivale a não informado")
        String reason) {
}
