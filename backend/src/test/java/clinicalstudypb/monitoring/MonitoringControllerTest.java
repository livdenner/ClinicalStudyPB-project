package clinicalstudypb.monitoring;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.monitoring.api.MonitoringController;
import clinicalstudypb.monitoring.application.MonitoringService;
import clinicalstudypb.monitoring.domain.CandidateMetrics;
import clinicalstudypb.monitoring.domain.CandidateStatusCounts;
import clinicalstudypb.monitoring.domain.EligibilityStatusCounts;
import clinicalstudypb.monitoring.domain.InvalidMonitoringFilterException;
import clinicalstudypb.monitoring.domain.MonitoringDashboard;
import clinicalstudypb.monitoring.domain.MonitoringSummary;
import clinicalstudypb.monitoring.domain.ParticipantMetrics;
import clinicalstudypb.monitoring.domain.StudyCounts;
import clinicalstudypb.monitoring.domain.StudyMonitoringMetrics;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.monitoring.domain.VisitMetrics;
import clinicalstudypb.shared.ResourceNotFoundException;
import clinicalstudypb.studies.domain.StudyStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Verifica a camada HTTP, serialização JSON e mapeamento de erros de {@link MonitoringController}
 * para o painel de acompanhamento (RF21, T30.3).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@WebMvcTest(MonitoringController.class)
@AutoConfigureMockMvc(addFilters = false)
class MonitoringControllerTest {

    private static final String DASHBOARD_URL = "/api/monitoring/dashboard";
    private static final Instant GENERATED_AT = Instant.parse("2027-03-15T12:00:00Z");

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MonitoringService service;

    @Test
    void getDashboardWithoutStudyIdOmitsStudyIdAndSerializesFullNestedMetrics() throws Exception {
        StudySnapshot study = new StudySnapshot(2L, "Estudo Clínico", StudyStatus.EXECUTION,
                LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 25);
        CandidateMetrics candidates = new CandidateMetrics(
                5L, 4L,
                new CandidateStatusCounts(1L, 1L, 0L, 1L, 0L, 1L, 1L),
                new EligibilityStatusCounts(1L, 2L, 1L));
        ParticipantMetrics participants = new ParticipantMetrics(3L, 2L, 1L, 3L);
        VisitMetrics visits = new VisitMetrics(6L, 2L, 1L, 1L, 2L, 1L);
        MonitoringDashboard dashboard = new MonitoringDashboard(
                GENERATED_AT,
                null,
                new MonitoringSummary(new StudyCounts(1L, 0L, 0L, 1L, 0L, 0L), candidates, participants, visits),
                List.of(new StudyMonitoringMetrics(study, candidates, participants, visits)));
        when(service.getDashboard(null)).thenReturn(dashboard);

        mockMvc.perform(get(DASHBOARD_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.generatedAt").value("2027-03-15T12:00:00Z"))
                .andExpect(jsonPath("$.studyId").doesNotExist())
                .andExpect(jsonPath("$.summary.studies.total").value(1))
                .andExpect(jsonPath("$.summary.studies.execution").value(1))
                .andExpect(jsonPath("$.summary.candidates.total").value(5))
                .andExpect(jsonPath("$.summary.candidates.distinctPeople").value(4))
                .andExpect(jsonPath("$.summary.candidates.byStatus.invited").value(1))
                .andExpect(jsonPath("$.summary.candidates.byStatus.granted").value(1))
                .andExpect(jsonPath("$.summary.candidates.byEligibility.ineligible").value(1))
                .andExpect(jsonPath("$.summary.participants.total").value(3))
                .andExpect(jsonPath("$.summary.participants.active").value(2))
                .andExpect(jsonPath("$.summary.participants.withdrawn").value(1))
                .andExpect(jsonPath("$.summary.visits.total").value(6))
                .andExpect(jsonPath("$.summary.visits.pending").value(2))
                .andExpect(jsonPath("$.summary.visits.overduePending").value(1))
                .andExpect(jsonPath("$.studies[0].studyId").value(2))
                .andExpect(jsonPath("$.studies[0].studyTitle").value("Estudo Clínico"))
                .andExpect(jsonPath("$.studies[0].studyStatus").value("EXECUTION"))
                .andExpect(jsonPath("$.studies[0].startDate").value("2027-01-01"))
                .andExpect(jsonPath("$.studies[0].endDate").value("2027-12-31"))
                .andExpect(jsonPath("$.studies[0].participantLimit").value(25));

        verify(service).getDashboard(null);
    }

    @Test
    void getDashboardWithStudyIdForwardsParameterAndSerializesStudyId() throws Exception {
        StudySnapshot study = new StudySnapshot(7L, "Estudo Único", StudyStatus.PLANNING,
                LocalDate.of(2027, 2, 1), LocalDate.of(2027, 10, 31), 10);
        MonitoringDashboard dashboard = new MonitoringDashboard(
                GENERATED_AT,
                7L,
                new MonitoringSummary(new StudyCounts(1L, 1L, 0L, 0L, 0L, 0L),
                        CandidateMetrics.zero(), ParticipantMetrics.zero(), VisitMetrics.zero()),
                List.of(new StudyMonitoringMetrics(
                        study, CandidateMetrics.zero(), ParticipantMetrics.zero(), VisitMetrics.zero())));
        when(service.getDashboard(7L)).thenReturn(dashboard);

        mockMvc.perform(get(DASHBOARD_URL).param("studyId", "7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studyId").value(7))
                .andExpect(jsonPath("$.studies.length()").value(1))
                .andExpect(jsonPath("$.studies[0].studyId").value(7));

        verify(service).getDashboard(7L);
    }

    @Test
    void getDashboardRejectsNonNumericStudyIdBeforeCallingService() throws Exception {
        mockMvc.perform(get(DASHBOARD_URL).param("studyId", "nao-numerico"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void getDashboardMapsInvalidStudyIdAndNotFoundToProblemDetail() throws Exception {
        when(service.getDashboard(0L))
                .thenThrow(new InvalidMonitoringFilterException(
                        "INVALID_STUDY_ID", "O identificador do estudo deve ser um inteiro positivo."));
        when(service.getDashboard(99L))
                .thenThrow(new ResourceNotFoundException("Estudo não encontrado: 99"));

        mockMvc.perform(get(DASHBOARD_URL).param("studyId", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_STUDY_ID"))
                .andExpect(jsonPath("$.detail").value("O identificador do estudo deve ser um inteiro positivo."));

        mockMvc.perform(get(DASHBOARD_URL).param("studyId", "99"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Estudo não encontrado: 99"));
    }
}
