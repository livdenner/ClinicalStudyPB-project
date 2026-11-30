package clinicalstudypb.monitoring.domain;

import java.time.Instant;
import java.util.List;

/**
 * Resultado completo do painel consolidado de acompanhamento gerencial (RF21).
 *
 * @param generatedAt instante de geração da fotografia de métricas
 * @param studyId identificador do estudo filtrado, ou {@code null} quando não filtrado
 * @param summary indicadores consolidados do escopo
 * @param studies detalhamento por estudo em ordem crescente de {@code studyId}
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record MonitoringDashboard(
        Instant generatedAt,
        Long studyId,
        MonitoringSummary summary,
        List<StudyMonitoringMetrics> studies) {

    /**
     * Garante imutabilidade da lista de estudos exibidos no painel.
     */
    public MonitoringDashboard {
        studies = studies == null ? List.of() : List.copyOf(studies);
    }

    /**
     * Cria fotografia vazia com contadores zerados quando não existem estudos cadastrados.
     *
     * @param generatedAt instante de geração da consulta
     * @return painel vazio com zeros válidos
     */
    public static MonitoringDashboard empty(Instant generatedAt) {
        return new MonitoringDashboard(generatedAt, null, MonitoringSummary.zero(), List.of());
    }
}
