package clinicalstudypb.monitoring.api;

import clinicalstudypb.monitoring.domain.StudyReport;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.studies.domain.StudyStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.time.LocalDate;

/**
 * Payload JSON do relatório simplificado agregado de um estudo (RF22).
 *
 * @param generatedAt instante de geração do relatório
 * @param studyId identificador do estudo
 * @param studyTitle título do estudo
 * @param studyStatus situação atual do estudo
 * @param studyStartDate data de início do estudo
 * @param studyEndDate data de término do estudo
 * @param participantLimit limite máximo de participantes do estudo
 * @param filterStartDate data inicial aplicada ao filtro de período, quando informada
 * @param filterEndDate data final aplicada ao filtro de período, quando informada
 * @param candidates retrato consolidado atual das candidaturas do estudo
 * @param participants métricas de participantes incluídos no recorte do relatório
 * @param visits métricas de visitas agendadas no recorte do relatório
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "StudyReport", requiredProperties = {
    "generatedAt", "studyId", "studyTitle", "studyStatus", "studyStartDate",
    "studyEndDate", "participantLimit", "candidates", "participants", "visits"
})
public record StudyReportResponse(
        Instant generatedAt,
        Long studyId,
        String studyTitle,
        StudyStatus studyStatus,
        LocalDate studyStartDate,
        LocalDate studyEndDate,
        Integer participantLimit,
        LocalDate filterStartDate,
        LocalDate filterEndDate,
        CandidateMetricsResponse candidates,
        ParticipantMetricsResponse participants,
        VisitMetricsResponse visits) {

    /**
     * Converte o relatório de domínio para o payload JSON do contrato OpenAPI.
     *
     * @param report relatório simplificado agregado do estudo
     * @return representação serializável em JSON
     */
    public static StudyReportResponse from(StudyReport report) {
        StudySnapshot study = report.study();
        return new StudyReportResponse(
                report.generatedAt(),
                study.studyId(),
                study.studyTitle(),
                study.studyStatus(),
                study.startDate(),
                study.endDate(),
                study.participantLimit(),
                report.filterStartDate(),
                report.filterEndDate(),
                CandidateMetricsResponse.from(report.candidates()),
                ParticipantMetricsResponse.from(report.participants()),
                VisitMetricsResponse.from(report.visits()));
    }
}
