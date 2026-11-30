package clinicalstudypb.monitoring;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import clinicalstudypb.monitoring.application.StudyReportCsvExporter;
import clinicalstudypb.monitoring.domain.CandidateMetrics;
import clinicalstudypb.monitoring.domain.CandidateStatusCounts;
import clinicalstudypb.monitoring.domain.EligibilityStatusCounts;
import clinicalstudypb.monitoring.domain.ParticipantMetrics;
import clinicalstudypb.monitoring.domain.StudyReport;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.monitoring.domain.VisitMetrics;
import clinicalstudypb.studies.domain.StudyStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/** Verifica formatação RFC 4180 e proteção contra CSV formula injection na exportação RF22 (T31.1). */
class StudyReportCsvExporterTest {

    private final StudyReportCsvExporter exporter = new StudyReportCsvExporter();

    @Test
    void exportsExactSectionOrderWithEmptyOptionalDatesAndRealAggregates() {
        StudyReport report = reportWithTitle(
                "Acompanhamento de hipertensão",
                null,
                null);

        String expected = """
                secao,indicador,valor
                estudo,studyId,1
                estudo,studyTitle,Acompanhamento de hipertensão
                estudo,studyStatus,EXECUTION
                estudo,studyStartDate,2027-01-01
                estudo,studyEndDate,2027-12-31
                estudo,participantLimit,30
                filtro,filterStartDate,
                filtro,filterEndDate,
                filtro,generatedAt,2026-11-26T15:00:00Z
                candidatos,total,15
                candidatos,distinctPeople,14
                candidatos,invited,1
                candidatos,active,2
                candidatos,consentPending,1
                candidatos,granted,1
                candidatos,declined,1
                candidatos,included,8
                candidatos,cancelled,1
                candidatos,eligibilityPending,2
                candidatos,eligibilityEligible,11
                candidatos,eligibilityIneligible,1
                participantes,total,8
                participantes,active,6
                participantes,withdrawn,2
                participantes,distinctPeople,8
                visitas,total,20
                visitas,done,10
                visitas,absent,2
                visitas,cancelled,3
                visitas,pending,5
                visitas,overduePending,1
                """;

        assertEquals(expected, exporter.export(report));
    }

    @Test
    void includesAppliedPeriodDatesAndEscapesCommasQuotesAndNewlinesPerRfc4180() {
        StudyReport report = reportWithTitle(
                "Estudo \"Piloto\", Fase 2\nMulticêntrico",
                LocalDate.of(2027, 3, 1),
                LocalDate.of(2027, 3, 31));

        String csv = exporter.export(report);

        assertTrue(csv.contains("estudo,studyTitle,\"Estudo \"\"Piloto\"\", Fase 2\nMulticêntrico\"\n"));
        assertTrue(csv.contains("filtro,filterStartDate,2027-03-01\n"));
        assertTrue(csv.contains("filtro,filterEndDate,2027-03-31\n"));
    }

    static Stream<Arguments> formulaInjectionCases() {
        return Stream.of(
                Arguments.of("=SUM(A1:A2)", "'=SUM(A1:A2)"),
                Arguments.of("+1+2", "'+1+2"),
                Arguments.of("-2+3", "'-2+3"),
                Arguments.of("@SUM(1;2)", "'@SUM(1;2)"),
                Arguments.of("   =HYPERLINK(\"http://x\")", "\"'   =HYPERLINK(\"\"http://x\"\")\""),
                Arguments.of("\t=1+1", "'\t=1+1"),
                Arguments.of("\r=1+1", "\"'\r=1+1\""));
    }

    @ParameterizedTest
    @MethodSource("formulaInjectionCases")
    void neutralizesFormulaInjectionPrefixesBeforeRfc4180Serialization(String rawTitle, String expectedCell) {
        StudyReport report = reportWithTitle(rawTitle, null, null);

        String csv = exporter.export(report);

        assertTrue(csv.contains("estudo,studyTitle," + expectedCell + "\n"),
                () -> "Conteúdo CSV obtido:\n" + csv);
    }

    private static StudyReport reportWithTitle(String title, LocalDate filterStart, LocalDate filterEnd) {
        return new StudyReport(
                Instant.parse("2026-11-26T15:00:00Z"),
                new StudySnapshot(
                        1L,
                        title,
                        StudyStatus.EXECUTION,
                        LocalDate.of(2027, 1, 1),
                        LocalDate.of(2027, 12, 31),
                        30),
                filterStart,
                filterEnd,
                new CandidateMetrics(
                        15L,
                        14L,
                        new CandidateStatusCounts(1L, 2L, 1L, 1L, 1L, 8L, 1L),
                        new EligibilityStatusCounts(2L, 11L, 1L)),
                new ParticipantMetrics(8L, 6L, 2L, 8L),
                new VisitMetrics(20L, 10L, 2L, 3L, 5L, 1L));
    }
}
