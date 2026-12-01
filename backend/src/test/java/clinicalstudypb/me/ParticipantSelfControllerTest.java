package clinicalstudypb.me;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.me.api.ParticipantSelfController;
import clinicalstudypb.me.application.ParticipantSelfService;
import clinicalstudypb.me.application.ParticipantStudyView;
import clinicalstudypb.me.application.ParticipantVisitView;
import clinicalstudypb.participants.domain.InvalidWithdrawalException;
import clinicalstudypb.participants.domain.Participant;
import clinicalstudypb.participants.domain.WithdrawalConflictException;
import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import clinicalstudypb.scheduling.domain.InvalidScheduledVisitException;
import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.SchedulingConflictException;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import clinicalstudypb.shared.ResourceNotFoundException;
import clinicalstudypb.studies.domain.Study;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Verifica a camada HTTP de {@link ParticipantSelfController} para o RF20 (T29.3): criação com
 * corpo opcional, omissão de autoria da resolução, serialização de {@code withdrawalRequest} em
 * {@code /api/me/studies} e mapeamento de erros contratuais.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@WebMvcTest(ParticipantSelfController.class)
@AutoConfigureMockMvc(addFilters = false)
class ParticipantSelfControllerTest {

    private static final String WITHDRAWAL_REQUEST_PATH = "/api/me/studies/{participantId}/withdrawal-request";
    private static final Instant INCLUDED_AT = Instant.parse("2026-11-10T10:00:00Z");
    private static final Instant REQUESTED_AT = Instant.parse("2026-11-26T12:30:00Z");
    private static final Instant RESOLVED_AT = Instant.parse("2026-11-27T15:00:00Z");

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ParticipantSelfService service;

    @Test
    void postWithdrawalRequestAcceptsAbsentBodyAndOmitsNullFields() throws Exception {
        WithdrawalRequest created = request(4L, 3L, 6L, WithdrawalRequestStatus.PENDING,
                null, REQUESTED_AT, null, null);
        when(service.requestVoluntaryWithdrawal(6L, null)).thenReturn(created);

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 6L))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(4))
                .andExpect(jsonPath("$.participantId").value(6))
                .andExpect(jsonPath("$.studyId").value(3))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.requestedAt").value("2026-11-26T12:30:00Z"))
                .andExpect(jsonPath("$.reason").doesNotExist())
                .andExpect(jsonPath("$.resolvedAt").doesNotExist())
                .andExpect(jsonPath("$.resolvedByUserId").doesNotExist());

        verify(service).requestVoluntaryWithdrawal(6L, null);
    }

    @Test
    void postWithdrawalRequestForwardsReasonAndRejectsMalformedJson() throws Exception {
        WithdrawalRequest created = request(3L, 2L, 5L, WithdrawalRequestStatus.PENDING,
                "Mudança de cidade", REQUESTED_AT, null, null);
        when(service.requestVoluntaryWithdrawal(5L, "Mudança de cidade")).thenReturn(created);

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 5L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Mudança de cidade\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reason").value("Mudança de cidade"))
                .andExpect(jsonPath("$.resolvedByUserId").doesNotExist());

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 5L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{malformed"))
                .andExpect(status().isBadRequest());

        verify(service).requestVoluntaryWithdrawal(5L, "Mudança de cidade");
    }

    @ParameterizedTest
    @ValueSource(strings = {
        WithdrawalConflictException.STUDY_READ_ONLY,
        WithdrawalConflictException.PARTICIPANT_ALREADY_WITHDRAWN,
        WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING
    })
    void postWithdrawalRequestMapsConflictCodesValidationAndNotFound(String code) throws Exception {
        when(service.requestVoluntaryWithdrawal(5L, null))
                .thenThrow(new WithdrawalConflictException(code, "Conflito RF20"));

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 5L))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value(code))
                .andExpect(jsonPath("$.detail").value("Conflito RF20"));
    }

    @Test
    void postWithdrawalRequestMapsInvalidReasonAndNotFoundToProblemDetail() throws Exception {
        when(service.requestVoluntaryWithdrawal(5L, "grande"))
                .thenThrow(new InvalidWithdrawalException("O motivo da solicitação deve ter até 500 caracteres."));
        when(service.requestVoluntaryWithdrawal(99L, null))
                .thenThrow(new ResourceNotFoundException("Participação não encontrada: 99"));

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 5L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"grande\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("O motivo da solicitação deve ter até 500 caracteres."));

        mockMvc.perform(post(WITHDRAWAL_REQUEST_PATH, 99L))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Participação não encontrada: 99"));
    }

    @Test
    void getStudiesExposesWithdrawalRequestWithoutResolvedByUserIdAndOmitsWhenAbsent() throws Exception {
        Study studyWithRequest = study(2L, "Estudo A");
        Study studyWithoutRequest = study(1L, "Estudo B");
        Participant pWith = participant(5L, 2L);
        Participant pWithout = participant(4L, 1L);
        WithdrawalRequest resolved = request(3L, 2L, 5L, WithdrawalRequestStatus.CANCELLED,
                "Sem disponibilidade", REQUESTED_AT, 77L, RESOLVED_AT);
        when(service.listStudies()).thenReturn(List.of(
                new ParticipantStudyView(pWith, studyWithRequest, "Paula", List.of(), resolved),
                new ParticipantStudyView(pWithout, studyWithoutRequest, "Paula", List.of())));

        mockMvc.perform(get("/api/me/studies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].participantId").value(5))
                .andExpect(jsonPath("$[0].participationStatus").value("ACTIVE"))
                .andExpect(jsonPath("$[0].withdrawalRequest.id").value(3))
                .andExpect(jsonPath("$[0].withdrawalRequest.status").value("CANCELLED"))
                .andExpect(jsonPath("$[0].withdrawalRequest.reason").value("Sem disponibilidade"))
                .andExpect(jsonPath("$[0].withdrawalRequest.requestedAt").value("2026-11-26T12:30:00Z"))
                .andExpect(jsonPath("$[0].withdrawalRequest.resolvedAt").value("2026-11-27T15:00:00Z"))
                .andExpect(jsonPath("$[0].withdrawalRequest.resolvedByUserId").doesNotExist())
                .andExpect(jsonPath("$[1].participantId").value(4))
                .andExpect(jsonPath("$[1].withdrawalRequest").doesNotExist());

        verify(service).listStudies();
    }

    @Test
    void postWithdrawalRequestRejectsNonNumericParticipantIdBeforeCallingService() throws Exception {
        mockMvc.perform(post("/api/me/studies/abc/withdrawal-request"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void postVisitConfirmationSerializesPresenceAndMapsConflicts() throws Exception {
        ScheduledVisit visit = new ScheduledVisit(2L, 5L, 30L,
                Instant.parse("2027-03-10T15:00:00Z"), 9L, INCLUDED_AT);
        ReflectionTestUtils.setField(visit, "id", 40L);
        visit.confirmPresence(REQUESTED_AT);
        when(service.confirmVisitPresence(40L))
                .thenReturn(new ParticipantVisitView(visit, "Estudo A", "Inicial", List.of(), null));
        when(service.confirmVisitPresence(41L))
                .thenThrow(new SchedulingConflictException("VISIT_NOT_FUTURE", "Visita passada"));

        mockMvc.perform(post("/api/me/visits/{visitId}/confirmation", 40L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(40))
                .andExpect(jsonPath("$.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.presenceConfirmedAt").value("2026-11-26T12:30:00Z"))
                .andExpect(jsonPath("$.rescheduleRequest").doesNotExist());

        mockMvc.perform(post("/api/me/visits/{visitId}/confirmation", 41L))
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("VISIT_NOT_FUTURE"));
    }

    @Test
    void postVisitRescheduleRequestForwardsSuggestedDateAndMapsErrors() throws Exception {
        Instant suggested = Instant.parse("2027-03-17T17:00:00Z");
        VisitRescheduleRequest created = new VisitRescheduleRequest(
                2L, 5L, 40L, "Exame fora", suggested, 50L, REQUESTED_AT);
        ReflectionTestUtils.setField(created, "id", 88L);
        when(service.requestVisitReschedule(40L, "Exame fora", suggested)).thenReturn(created);
        when(service.requestVisitReschedule(40L, "   ", null))
                .thenThrow(new InvalidScheduledVisitException("RESCHEDULE_REASON_REQUIRED", "Motivo obrigatório"));

        mockMvc.perform(post("/api/me/visits/{visitId}/reschedule-request", 40L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Exame fora\",\"suggestedScheduledAt\":\"2027-03-17T14:00:00-03:00\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(88))
                .andExpect(jsonPath("$.visitId").value(40))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.suggestedScheduledAt").value("2027-03-17T17:00:00Z"))
                .andExpect(jsonPath("$.decidedByUserId").doesNotExist());

        mockMvc.perform(post("/api/me/visits/{visitId}/reschedule-request", 40L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_REASON_REQUIRED"));
    }

    private static Participant participant(Long id, Long studyId) {
        Participant participant = new Participant(studyId, id + 100, 9L, INCLUDED_AT);
        ReflectionTestUtils.setField(participant, "id", id);
        return participant;
    }

    private static Study study(Long id, String title) {
        Study study = new Study(title, "Objetivo", 7L,
                LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 5);
        ReflectionTestUtils.setField(study, "id", id);
        return study;
    }

    private static WithdrawalRequest request(Long id, Long studyId, Long participantId,
                                             WithdrawalRequestStatus status, String reason,
                                             Instant requestedAt, Long resolvedByUserId, Instant resolvedAt) {
        WithdrawalRequest request = new WithdrawalRequest(studyId, participantId, reason, requestedAt);
        ReflectionTestUtils.setField(request, "id", id);
        ReflectionTestUtils.setField(request, "status", status);
        ReflectionTestUtils.setField(request, "resolvedByUserId", resolvedByUserId);
        ReflectionTestUtils.setField(request, "resolvedAt", resolvedAt);
        return request;
    }
}
