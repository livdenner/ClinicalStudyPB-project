package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.StudyMonitoringMetrics;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.studies.domain.StudyStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;

/**
 * Representação JSON das métricas detalhadas de um estudo no painel de acompanhamento (RF21).
 *
 * @param studyId identificador do estudo
 * @param studyTitle título do estudo
 * @param studyStatus situação atual do estudo
 * @param startDate data de início do estudo
 * @param endDate data de término do estudo
 * @param participantLimit limite máximo de participantes
 * @param candidates métricas de candidaturas do estudo
 * @param participants métricas de participantes do estudo
 * @param visits métricas de visitas do estudo
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Schema(name = "StudyMonitoringMetrics", requiredProperties = {
    "studyId", "studyTitle", "studyStatus", "startDate", "endDate", "participantLimit",
    "candidates", "participants", "visits"
})
public record StudyMonitoringMetricsResponse(
        Long studyId,
        String studyTitle,
        StudyStatus studyStatus,
        LocalDate startDate,
        LocalDate endDate,
        Integer participantLimit,
        CandidateMetricsResponse candidates,
        ParticipantMetricsResponse participants,
        VisitMetricsResponse visits) {

    /**
     * Converte o detalhamento do estudo para o payload da API.
     *
     * @param item métricas agregadas de um estudo
     * @return payload JSON correspondente
     */
    public static StudyMonitoringMetricsResponse from(StudyMonitoringMetrics item) {
        StudySnapshot study = item.study();
        return new StudyMonitoringMetricsResponse(
                study.studyId(),
                study.studyTitle(),
                study.studyStatus(),
                study.startDate(),
                study.endDate(),
                study.participantLimit(),
                CandidateMetricsResponse.from(item.candidates()),
                ParticipantMetricsResponse.from(item.participants()),
                VisitMetricsResponse.from(item.visits()));
    }
}
