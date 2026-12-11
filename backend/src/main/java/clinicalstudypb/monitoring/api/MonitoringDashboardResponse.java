package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.MonitoringDashboard;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.List;

/**
 * Payload JSON completo do painel real de acompanhamento gerencial (RF21).
 *
 * @param generatedAt instante de geração da fotografia de métricas
 * @param studyId identificador do estudo filtrado, omitido quando não informado
 * @param summary bloco consolidado do painel
 * @param studies detalhamento por estudo em ordem crescente de {@code studyId}
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "MonitoringDashboard", requiredProperties = {"generatedAt", "summary", "studies"})
public record MonitoringDashboardResponse(
        Instant generatedAt,
        Long studyId,
        MonitoringSummaryResponse summary,
        List<StudyMonitoringMetricsResponse> studies) {

    /**
     * Garante array não nulo na serialização do painel.
     */
    public MonitoringDashboardResponse {
        studies = studies == null ? List.of() : List.copyOf(studies);
    }

    /**
     * Converte o painel calculado para o formato do contrato OpenAPI.
     *
     * @param dashboard fotografia consolidada e detalhada por estudo
     * @return resposta serializável em JSON
     */
    public static MonitoringDashboardResponse from(MonitoringDashboard dashboard) {
        return new MonitoringDashboardResponse(
                dashboard.generatedAt(),
                dashboard.studyId(),
                MonitoringSummaryResponse.from(dashboard.summary()),
                dashboard.studies().stream()
                        .map(StudyMonitoringMetricsResponse::from)
                        .toList());
    }
}
