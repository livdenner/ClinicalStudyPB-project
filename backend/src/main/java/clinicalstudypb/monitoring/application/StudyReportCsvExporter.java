package clinicalstudypb.monitoring.application;

import clinicalstudypb.monitoring.domain.CandidateMetrics;
import clinicalstudypb.monitoring.domain.CandidateStatusCounts;
import clinicalstudypb.monitoring.domain.EligibilityStatusCounts;
import clinicalstudypb.monitoring.domain.ParticipantMetrics;
import clinicalstudypb.monitoring.domain.StudyReport;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.monitoring.domain.VisitMetrics;
import org.springframework.stereotype.Component;

/**
 * Serializa o relatório simplificado agregado de um estudo em CSV UTF-8 conforme RFC 4180,
 * aplicando proteção contra CSV formula injection em células textuais (RF22, T31.1).
 *
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Component
public class StudyReportCsvExporter {

    /** Cria o componente exportador de relatórios CSV. */
    public StudyReportCsvExporter() {
    }

    /**
     * Converte os indicadores agregados do estudo para o formato tabular
     * {@code secao,indicador,valor}, sem listagem nominal de participantes ou candidatos.
     *
     * @param report relatório simplificado agregado do estudo
     * @return conteúdo CSV em UTF-8 pronto para download
     */
    public String export(StudyReport report) {
        StudySnapshot study = report.study();
        CandidateMetrics candidates = report.candidates();
        CandidateStatusCounts byStatus = candidates.byStatus();
        EligibilityStatusCounts byEligibility = candidates.byEligibility();
        ParticipantMetrics participants = report.participants();
        VisitMetrics visits = report.visits();

        StringBuilder csv = new StringBuilder(1024);
        csv.append("secao,indicador,valor\n");

        appendRow(csv, "estudo", "studyId", study.studyId());
        appendRow(csv, "estudo", "studyTitle", study.studyTitle());
        appendRow(csv, "estudo", "studyStatus", study.studyStatus().name());
        appendRow(csv, "estudo", "studyStartDate", study.startDate());
        appendRow(csv, "estudo", "studyEndDate", study.endDate());
        appendRow(csv, "estudo", "participantLimit", study.participantLimit());

        appendRow(csv, "filtro", "filterStartDate", report.filterStartDate());
        appendRow(csv, "filtro", "filterEndDate", report.filterEndDate());
        appendRow(csv, "filtro", "generatedAt", report.generatedAt());

        appendRow(csv, "candidatos", "total", candidates.total());
        appendRow(csv, "candidatos", "distinctPeople", candidates.distinctPeople());
        appendRow(csv, "candidatos", "invited", byStatus.invited());
        appendRow(csv, "candidatos", "active", byStatus.active());
        appendRow(csv, "candidatos", "consentPending", byStatus.consentPending());
        appendRow(csv, "candidatos", "granted", byStatus.granted());
        appendRow(csv, "candidatos", "declined", byStatus.declined());
        appendRow(csv, "candidatos", "included", byStatus.included());
        appendRow(csv, "candidatos", "cancelled", byStatus.cancelled());
        appendRow(csv, "candidatos", "eligibilityPending", byEligibility.pending());
        appendRow(csv, "candidatos", "eligibilityEligible", byEligibility.eligible());
        appendRow(csv, "candidatos", "eligibilityIneligible", byEligibility.ineligible());

        appendRow(csv, "participantes", "total", participants.total());
        appendRow(csv, "participantes", "active", participants.active());
        appendRow(csv, "participantes", "withdrawn", participants.withdrawn());
        appendRow(csv, "participantes", "distinctPeople", participants.distinctPeople());

        appendRow(csv, "visitas", "total", visits.total());
        appendRow(csv, "visitas", "done", visits.done());
        appendRow(csv, "visitas", "absent", visits.absent());
        appendRow(csv, "visitas", "cancelled", visits.cancelled());
        appendRow(csv, "visitas", "pending", visits.pending());
        appendRow(csv, "visitas", "overduePending", visits.overduePending());

        return csv.toString();
    }

    private static void appendRow(StringBuilder csv, String section, String indicator, Object value) {
        String rawValue = value == null ? "" : value.toString();
        csv.append(formatCsvCell(sanitizeTextCell(section)))
                .append(',')
                .append(formatCsvCell(sanitizeTextCell(indicator)))
                .append(',')
                .append(formatCsvCell(sanitizeTextCell(rawValue)))
                .append('\n');
    }

    private static String sanitizeTextCell(String rawValue) {
        if (rawValue == null || rawValue.isEmpty()) {
            return "";
        }
        char first = rawValue.charAt(0);
        if (first == '=' || first == '+' || first == '-' || first == '@'
                || first == '\t' || first == '\r') {
            return "'" + rawValue;
        }
        String trimmedLeading = rawValue.stripLeading();
        if (!trimmedLeading.isEmpty()) {
            char firstVisible = trimmedLeading.charAt(0);
            if (firstVisible == '=' || firstVisible == '+' || firstVisible == '-' || firstVisible == '@') {
                return "'" + rawValue;
            }
        }
        return rawValue;
    }

    private static String formatCsvCell(String sanitizedValue) {
        if (sanitizedValue.isEmpty()) {
            return "";
        }
        boolean needsQuotes = sanitizedValue.indexOf(',') >= 0
                || sanitizedValue.indexOf('"') >= 0
                || sanitizedValue.indexOf('\n') >= 0
                || sanitizedValue.indexOf('\r') >= 0;
        if (!needsQuotes) {
            return sanitizedValue;
        }
        return '"' + sanitizedValue.replace("\"", "\"\"") + '"';
    }
}
