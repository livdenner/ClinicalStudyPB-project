package clinicalstudypb.scheduling;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.scheduling.api.VisitRescheduleController;
import clinicalstudypb.scheduling.application.RescheduleDecisionResult;
import clinicalstudypb.scheduling.application.ScheduledVisitResult;
import clinicalstudypb.scheduling.application.VisitRescheduleRequestResult;
import clinicalstudypb.scheduling.application.VisitRescheduleService;
import clinicalstudypb.scheduling.domain.InvalidScheduledVisitException;
import clinicalstudypb.scheduling.domain.RescheduleRequestDecision;
import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.ScheduledVisitStatus;
import clinicalstudypb.scheduling.domain.SchedulingConflictException;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import clinicalstudypb.shared.ResourceNotFoundException;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Verifica camada HTTP, cabeçalhos If-Match/ETag, serialização e mapeamento de erros de
 * {@link VisitRescheduleController} (RF19, T28.3).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@WebMvcTest(VisitRescheduleController.class)
@AutoConfigureMockMvc(addFilters = false)
class VisitRescheduleControllerTest {

    private static final String LIST_PATH = "/api/studies/{studyId}/reschedule-requests";
    private static final String DECISION_PATH = LIST_PATH + "/{requestId}/decision";
    private static final Instant ORIGINAL_AT = Instant.parse("2027-03-10T15:00:00Z");
    private static final Instant CREATED_AT = Instant.parse("2027-03-01T12:00:00Z");
    private static final Instant DECIDED_AT = Instant.parse("2027-03-02T14:00:00Z");
    private static final Instant NEW_AT = Instant.parse("2027-03-18T17:00:00Z");

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private VisitRescheduleService service;

    @Test
    void listSerializesPendingWithoutNullFieldsAndAcceptedWithResolutionMetadata() throws Exception {
        VisitRescheduleRequest pending = request(10L, 40L, RescheduleRequestStatus.PENDING,
                "Exame", null, null, null, null, null, null, 0L);
        VisitRescheduleRequest accepted = request(11L, 41L, RescheduleRequestStatus.ACCEPTED,
                "Viagem", NEW_AT, 7L, DECIDED_AT, "Ajustado", 99L, NEW_AT, 1L);
        when(service.listByStudy(2L, null, null)).thenReturn(List.of(
                new VisitRescheduleRequestResult(pending, "Ana Souza", 30L, "Inicial", ORIGINAL_AT),
                new VisitRescheduleRequestResult(accepted, "Bruno Lima", 31L, "Retorno", ORIGINAL_AT)));

        mockMvc.perform(get(LIST_PATH, 2L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(10))
                .andExpect(jsonPath("$[0].participantName").value("Ana Souza"))
                .andExpect(jsonPath("$[0].status").value("PENDING"))
                .andExpect(jsonPath("$[0].version").value(0))
                .andExpect(jsonPath("$[0].suggestedScheduledAt").doesNotExist())
                .andExpect(jsonPath("$[0].decidedByUserId").doesNotExist())
                .andExpect(jsonPath("$[0].newScheduledVisitId").doesNotExist())
                .andExpect(jsonPath("$[1].id").value(11))
                .andExpect(jsonPath("$[1].status").value("ACCEPTED"))
                .andExpect(jsonPath("$[1].decidedByUserId").value(7))
                .andExpect(jsonPath("$[1].decisionNote").value("Ajustado"))
                .andExpect(jsonPath("$[1].newScheduledVisitId").value(99))
                .andExpect(jsonPath("$[1].version").value(1));

        verify(service).listByStudy(2L, null, null);
    }

    @Test
    void listForwardsFiltersRejectsInvalidStatusEnumAndMapsErrors() throws Exception {
        when(service.listByStudy(2L, RescheduleRequestStatus.DECLINED, 5L)).thenReturn(List.of());
        when(service.listByStudy(99L, null, null)).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mockMvc.perform(get(LIST_PATH, 2L).param("status", "DECLINED").param("participantId", "5"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));

        mockMvc.perform(get(LIST_PATH, 99L))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON));

        mockMvc.perform(get(LIST_PATH, 2L).param("status", "INVALID"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void decideReturnsEtagAndNewVisitOnAcceptAndOmitsNewVisitOnDecline() throws Exception {
        VisitRescheduleRequest accepted = request(10L, 40L, RescheduleRequestStatus.ACCEPTED,
                "Exame", null, 7L, DECIDED_AT, "Ok", 99L, NEW_AT, 1L);
        ScheduledVisit original = visit(40L, ORIGINAL_AT, ScheduledVisitStatus.CANCELLED, 1L);
        ScheduledVisit created = visit(99L, NEW_AT, ScheduledVisitStatus.SCHEDULED, 0L);
        RescheduleDecisionResult acceptResult = new RescheduleDecisionResult(
                new VisitRescheduleRequestResult(accepted, "Ana", 30L, "Inicial", ORIGINAL_AT),
                new ScheduledVisitResult(original, "Ana", "Inicial", accepted),
                new ScheduledVisitResult(created, "Ana", "Inicial", null));
        when(service.decide(2L, 10L, 0L, RescheduleRequestDecision.ACCEPTED, NEW_AT, "Ok"))
                .thenReturn(acceptResult);

        mockMvc.perform(post(DECISION_PATH, 2L, 10L)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-18T14:00:00-03:00\","
                                + "\"note\":\"Ok\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ETAG, "\"1\""))
                .andExpect(jsonPath("$.request.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.originalVisit.status").value("CANCELLED"))
                .andExpect(jsonPath("$.newVisit.id").value(99));

        VisitRescheduleRequest declined = request(10L, 40L, RescheduleRequestStatus.DECLINED,
                "Exame", null, 7L, DECIDED_AT, "Sem agenda", null, null, 2L);
        ScheduledVisit stillScheduled = visit(40L, ORIGINAL_AT, ScheduledVisitStatus.SCHEDULED, 0L);
        RescheduleDecisionResult declineResult = new RescheduleDecisionResult(
                new VisitRescheduleRequestResult(declined, "Ana", 30L, "Inicial", ORIGINAL_AT),
                new ScheduledVisitResult(stillScheduled, "Ana", "Inicial", declined),
                null);
        when(service.decide(2L, 10L, 1L, RescheduleRequestDecision.DECLINED, null, "Sem agenda"))
                .thenReturn(declineResult);

        mockMvc.perform(post(DECISION_PATH, 2L, 10L)
                        .header(HttpHeaders.IF_MATCH, "\"1\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Sem agenda\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ETAG, "\"2\""))
                .andExpect(jsonPath("$.request.status").value("DECLINED"))
                .andExpect(jsonPath("$.newVisit").doesNotExist());
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "W/\"0\"", "\"-1\"", "\"abc\"", "\"99999999999999999999999999\""})
    void decideRejectsInvalidIfMatchHeaderBeforeCallingService(String invalidIfMatch) throws Exception {
        mockMvc.perform(post(DECISION_PATH, 2L, 10L)
                        .header(HttpHeaders.IF_MATCH, invalidIfMatch)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Motivo\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_IF_MATCH"));

        verifyNoInteractions(service);
    }

    @Test
    void decideMapsConflictValidationAndNotFoundExceptionsToProblemDetail() throws Exception {
        when(service.decide(eq(2L), eq(10L), eq(0L), any(), any(), any()))
                .thenThrow(new SchedulingConflictException("VERSION_MISMATCH", "Desatualizado"));
        when(service.decide(eq(2L), eq(11L), eq(0L), any(), any(), any()))
                .thenThrow(new InvalidScheduledVisitException("RESCHEDULE_DECISION_NOTE_REQUIRED", "Sem nota"));
        when(service.decide(eq(2L), eq(99L), eq(0L), any(), any(), any()))
                .thenThrow(new ResourceNotFoundException("Solicitação não encontrada"));

        mockMvc.perform(post(DECISION_PATH, 2L, 10L)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Motivo\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VERSION_MISMATCH"));

        mockMvc.perform(post(DECISION_PATH, 2L, 11L)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_DECISION_NOTE_REQUIRED"));

        mockMvc.perform(post(DECISION_PATH, 2L, 99L)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Motivo\"}"))
                .andExpect(status().isNotFound());
    }

    private static VisitRescheduleRequest request(Long id, Long visitId, RescheduleRequestStatus status,
                                                  String reason, Instant suggested, Long decidedBy,
                                                  Instant decidedAt, String decisionNote, Long newVisitId,
                                                  Instant newAt, Long version) {
        VisitRescheduleRequest request = new VisitRescheduleRequest(
                2L, 5L, visitId, reason, suggested, 50L, CREATED_AT);
        ReflectionTestUtils.setField(request, "id", id);
        ReflectionTestUtils.setField(request, "status", status);
        ReflectionTestUtils.setField(request, "decidedByUserId", decidedBy);
        ReflectionTestUtils.setField(request, "decidedAt", decidedAt);
        ReflectionTestUtils.setField(request, "decisionNote", decisionNote);
        ReflectionTestUtils.setField(request, "newScheduledVisitId", newVisitId);
        ReflectionTestUtils.setField(request, "newScheduledAt", newAt);
        ReflectionTestUtils.setField(request, "version", version);
        return request;
    }

    private static ScheduledVisit visit(Long id, Instant scheduledAt, ScheduledVisitStatus status, Long version) {
        ScheduledVisit visit = new ScheduledVisit(2L, 5L, 30L, scheduledAt, 7L, CREATED_AT);
        ReflectionTestUtils.setField(visit, "id", id);
        ReflectionTestUtils.setField(visit, "version", version);
        if (status != ScheduledVisitStatus.SCHEDULED) {
            visit.registerOutcome(status, 7L, DECIDED_AT, "Cancelada por reagendamento aceito");
        }
        return visit;
    }
}
