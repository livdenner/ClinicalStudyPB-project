package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.StudyCounts;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON do quantitativo consolidado de estudos por situação (RF21).
 *
 * @param total total de estudos
 * @param planning estudos em planejamento
 * @param recruitment estudos em recrutamento
 * @param execution estudos em execução
 * @param closed estudos encerrados
 * @param cancelled estudos cancelados
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "StudyCounts", requiredProperties = {
    "total", "planning", "recruitment", "execution", "closed", "cancelled"
})
public record StudyCountsResponse(
        long total,
        long planning,
        long recruitment,
        long execution,
        long closed,
        long cancelled) {

    /**
     * Converte o bloco de domínio para resposta da API.
     *
     * @param counts quantitativos agregados de estudos
     * @return payload JSON correspondente
     */
    public static StudyCountsResponse from(StudyCounts counts) {
        return new StudyCountsResponse(
                counts.total(),
                counts.planning(),
                counts.recruitment(),
                counts.execution(),
                counts.closed(),
                counts.cancelled());
    }
}
