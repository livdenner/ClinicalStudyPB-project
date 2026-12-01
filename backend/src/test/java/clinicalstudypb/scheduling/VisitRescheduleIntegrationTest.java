package clinicalstudypb.scheduling;

import static org.hamcrest.Matchers.contains;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.support.IntegrationTestSupport;
import clinicalstudypb.users.domain.User;
import clinicalstudypb.users.domain.UserRole;
import com.fasterxml.jackson.databind.JsonNode;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Verifica ponta a ponta sobre PostgreSQL real as regras do RF19 (T28.2): confirmação idempotente
 * sem incrementar versão, abertura e decisão atômica de reagendamento, ordenação de fila,
 * invalidação automática em RF13/RF16/RF07 e publicação no Swagger UI.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
class VisitRescheduleIntegrationTest extends IntegrationTestSupport {

    private static final Instant NOW = Instant.parse("2027-03-01T12:00:00Z");
    private static final String CONFIRM_PATH = "/api/me/visits/{visitId}/confirmation";
    private static final String REQUEST_PATH = "/api/me/visits/{visitId}/reschedule-request";
    private static final String LIST_REQUESTS_PATH = "/api/studies/{studyId}/reschedule-requests";
    private static final String DECISION_PATH = LIST_REQUESTS_PATH + "/{requestId}/decision";
    private static final String OUTCOME_PATH =
            "/api/studies/{studyId}/participants/{participantId}/visits/{visitId}/outcome";

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean(name = "schedulingClock")
    private Clock schedulingClock;

    @MockitoBean(name = "participantClock")
    private Clock participantClock;

    private User researcher;
    private User coordinator;
    private User anaAccount;
    private User brunoAccount;
    private String researcherToken;
    private String coordinatorToken;
    private String adminToken;
    private String anaToken;
    private String brunoToken;

    private Long studyId;
    private Long firstPlannedVisitId;
    private Long secondPlannedVisitId;
    private Long anaParticipantId;
    private Long brunoParticipantId;

    @BeforeEach
    void prepare() throws Exception {
        when(schedulingClock.instant()).thenReturn(NOW);
        when(participantClock.instant()).thenReturn(NOW);
        researcher = saveUser("Pesquisadora", "rf19.researcher@test.local", UserRole.RESEARCHER);
        coordinator = saveUser("Coordenador", "rf19.coordinator@test.local", UserRole.COORDINATOR);
        User admin = saveUser("Administrador", "rf19.admin@test.local", UserRole.ADMINISTRATOR);
        anaAccount = saveUser("Ana Souza", "rf19.ana@clinicalstudypb.test", UserRole.PARTICIPANT);
        brunoAccount = saveUser("Bruno Lima", "rf19.bruno@clinicalstudypb.test", UserRole.PARTICIPANT);

        researcherToken = tokenFor(researcher.getEmail());
        coordinatorToken = tokenFor(coordinator.getEmail());
        adminToken = tokenFor(admin.getEmail());
        anaToken = tokenFor(anaAccount.getEmail());
        brunoToken = tokenFor(brunoAccount.getEmail());

        studyId = studyRepository.save(new Study("Estudo RF19", "Reagendamento e confirmação",
                researcher.getId(), LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 10)).getId();
        jdbc.update("UPDATE studies SET status = 'EXECUTION' WHERE id = ?", studyId);
        firstPlannedVisitId = plannedVisit(studyId, "Inicial", "2027-03-10", 1);
        activity(firstPlannedVisitId, "Aferição clínica", 1);
        secondPlannedVisitId = plannedVisit(studyId, "Retorno", "2027-04-10", 2);
        activity(secondPlannedVisitId, "Coleta", 1);
        anaParticipantId = includedParticipant(studyId, anaAccount);
        brunoParticipantId = includedParticipant(studyId, brunoAccount);
    }

    @Test
    void confirmationIsIdempotentPreservesScheduledStatusAndDoesNotIncrementVersion() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");

        confirm(visitId, anaToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(visitId))
                .andExpect(jsonPath("$.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.presenceConfirmedAt").value(NOW.toString()))
                .andExpect(jsonPath("$.activities[0].name").value("Aferição clínica"));

        assertEquals(0L, jdbc.queryForObject(
                "SELECT version FROM scheduled_visits WHERE id = ?", Long.class, visitId));

        when(schedulingClock.instant()).thenReturn(NOW.plusSeconds(300));
        confirm(visitId, anaToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.presenceConfirmedAt").value(NOW.toString()));

        assertEquals(0L, jdbc.queryForObject(
                "SELECT version FROM scheduled_visits WHERE id = ?", Long.class, visitId));

        mockMvc.perform(get("/api/me/visits").header(HttpHeaders.AUTHORIZATION, bearer(anaToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcoming[0].presenceConfirmedAt").value(NOW.toString()));

        mockMvc.perform(get("/api/studies/{studyId}/visits", studyId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].presenceConfirmedAt").value(NOW.toString()))
                .andExpect(jsonPath("$[0].version").value(0));

        mockMvc.perform(get("/api/studies/{studyId}/participants/{participantId}/history",
                        studyId, anaParticipantId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visits[0].presenceConfirmedAt").value(NOW.toString()));

        mockMvc.perform(post(OUTCOME_PATH, studyId, anaParticipantId, visitId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"outcome\":\"DONE\",\"note\":\"Compareceu\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"))
                .andExpect(jsonPath("$.presenceConfirmedAt").value(NOW.toString()))
                .andExpect(jsonPath("$.version").value(1));
    }

    @Test
    void confirmationValidatesOwnershipPermissionsAndStateConflicts() throws Exception {
        Long futureVisit = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        Long pastVisit = scheduledVisit(studyId, anaParticipantId, secondPlannedVisitId,
                "2027-02-20T12:00:00Z", "SCHEDULED");

        mockMvc.perform(post(CONFIRM_PATH, futureVisit)).andExpect(status().isUnauthorized());
        for (String token : new String[] {coordinatorToken, researcherToken, adminToken}) {
            confirm(futureVisit, token).andExpect(status().isForbidden());
        }
        confirm(futureVisit, brunoToken).andExpect(status().isNotFound());
        confirm(futureVisit + 9999L, anaToken).andExpect(status().isNotFound());

        confirm(pastVisit, anaToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VISIT_NOT_FUTURE"));

        jdbc.update("UPDATE studies SET status = 'PLANNING' WHERE id = ?", studyId);
        confirm(futureVisit, anaToken).andExpect(status().isOk());

        jdbc.update("UPDATE studies SET status = 'CLOSED' WHERE id = ?", studyId);
        confirm(futureVisit, anaToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STUDY_READ_ONLY"));

        jdbc.update("UPDATE studies SET status = 'EXECUTION' WHERE id = ?", studyId);
        jdbc.update("UPDATE scheduled_visits SET status = 'DONE', version = 1 WHERE id = ?", futureVisit);
        confirm(futureVisit, anaToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VISIT_OUTCOME_FINAL"));

        jdbc.update("UPDATE participants SET status = 'WITHDRAWN', withdrawal_reason = 'Saída', "
                + "withdrawn_at = NOW(), withdrawn_by_user_id = ?, withdrawal_cancelled_visit_count = 0 WHERE id = ?",
                coordinator.getId(), anaParticipantId);
        confirm(pastVisit, anaToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PARTICIPANT_WITHDRAWN"));
    }

    @Test
    void rescheduleRequestValidatesInputBlocksDuplicateAndAllowsConfirmationWhilePending() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");

        requestReschedule(visitId, anaToken, "{\"reason\":\"   \"}")
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("RESCHEDULE_REASON_REQUIRED"));

        requestReschedule(visitId, anaToken, "{\"reason\":\"" + "a".repeat(501) + "\"}")
                .andExpect(status().isBadRequest());

        requestReschedule(visitId, anaToken,
                "{\"reason\":\"Compromisso\",\"suggestedScheduledAt\":\"2027-03-01T11:00:00Z\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VISIT_DATE_NOT_FUTURE"));

        requestReschedule(visitId, anaToken,
                "{\"reason\":\"Compromisso\",\"suggestedScheduledAt\":\"2028-01-02T12:00:00Z\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VISIT_DATE_OUTSIDE_STUDY_PERIOD"));

        requestReschedule(visitId, brunoToken, "{\"reason\":\"Outro participante\"}")
                .andExpect(status().isNotFound());
        requestReschedule(visitId, coordinatorToken, "{\"reason\":\"Equipe\"}")
                .andExpect(status().isForbidden());

        requestReschedule(visitId, anaToken,
                "{\"reason\":\"  Exame em outra cidade  \",\"suggestedScheduledAt\":\"2027-03-17T14:00:00-03:00\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.visitId").value(visitId))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.reason").value("Exame em outra cidade"))
                .andExpect(jsonPath("$.suggestedScheduledAt").value("2027-03-17T17:00:00Z"))
                .andExpect(jsonPath("$.createdAt").value(NOW.toString()))
                .andExpect(jsonPath("$.decidedAt").doesNotExist());

        requestReschedule(visitId, anaToken, "{\"reason\":\"Segundo pedido\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_REQUEST_ALREADY_PENDING"));

        confirm(visitId, anaToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.presenceConfirmedAt").value(NOW.toString()))
                .andExpect(jsonPath("$.rescheduleRequest.status").value("PENDING"));
    }

    @Test
    void acceptingRescheduleAtomicallyCancelsOriginalAndCreatesNewVisitWithoutConfirmation() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        confirm(visitId, anaToken).andExpect(status().isOk());

        String createdBody = requestReschedule(visitId, anaToken,
                "{\"reason\":\"Exame fora\",\"suggestedScheduledAt\":\"2027-03-17T14:00:00-03:00\"}")
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long requestId = objectMapper.readTree(createdBody).path("id").asLong();

        Instant decidedAt = NOW.plusSeconds(3600);
        when(schedulingClock.instant()).thenReturn(decidedAt);

        String decisionBody = decide(studyId, requestId, "\"0\"", coordinatorToken, """
                {"decision":"ACCEPTED","newScheduledAt":"2027-03-18T14:00:00-03:00",
                 "note":"  Ajustado conforme agenda  "}
                """)
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ETAG, "\"1\""))
                .andExpect(jsonPath("$.request.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.request.decidedByUserId").value(coordinator.getId()))
                .andExpect(jsonPath("$.request.decidedAt").value(decidedAt.toString()))
                .andExpect(jsonPath("$.request.decisionNote").value("Ajustado conforme agenda"))
                .andExpect(jsonPath("$.request.newScheduledAt").value("2027-03-18T17:00:00Z"))
                .andExpect(jsonPath("$.request.version").value(1))
                .andExpect(jsonPath("$.originalVisit.id").value(visitId))
                .andExpect(jsonPath("$.originalVisit.status").value("CANCELLED"))
                .andExpect(jsonPath("$.originalVisit.outcomeNote").value("Cancelada por reagendamento aceito"))
                .andExpect(jsonPath("$.originalVisit.version").value(1))
                .andExpect(jsonPath("$.originalVisit.rescheduleRequest.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.newVisit.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.newVisit.scheduledAt").value("2027-03-18T17:00:00Z"))
                .andExpect(jsonPath("$.newVisit.presenceConfirmedAt").doesNotExist())
                .andExpect(jsonPath("$.newVisit.rescheduleRequest").doesNotExist())
                .andExpect(jsonPath("$.newVisit.version").value(0))
                .andReturn().getResponse().getContentAsString();
        JsonNode decisionJson = objectMapper.readTree(decisionBody);
        long newVisitId = decisionJson.path("newVisit").path("id").asLong();
        assertEquals(newVisitId, decisionJson.path("request").path("newScheduledVisitId").asLong());

        mockMvc.perform(get("/api/me/visits").header(HttpHeaders.AUTHORIZATION, bearer(anaToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcoming.length()").value(1))
                .andExpect(jsonPath("$.upcoming[0].id").value(newVisitId))
                .andExpect(jsonPath("$.upcoming[0].presenceConfirmedAt").doesNotExist())
                .andExpect(jsonPath("$.history.length()").value(1))
                .andExpect(jsonPath("$.history[0].id").value(visitId))
                .andExpect(jsonPath("$.history[0].status").value("CANCELLED"))
                .andExpect(jsonPath("$.history[0].cancellationReason").value("Cancelada por reagendamento aceito"))
                .andExpect(jsonPath("$.history[0].rescheduleRequest.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.history[0].rescheduleRequest.newScheduledVisitId").value(newVisitId));

        decide(studyId, requestId, "\"0\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Tarde demais\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VERSION_MISMATCH"));

        decide(studyId, requestId, "\"1\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Tarde demais\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_REQUEST_NOT_PENDING"));
    }

    @Test
    void decliningValidatesRulesWorksInPlanningPreservesVisitAndAllowsNewRequest() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        confirm(visitId, anaToken).andExpect(status().isOk());

        long requestId = objectMapper.readTree(requestReschedule(visitId, anaToken, "{\"reason\":\"Viagem\"}")
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).path("id").asLong();

        mockMvc.perform(post(DECISION_PATH, studyId, requestId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Justificativa\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_IF_MATCH"));

        decide(studyId, requestId, "0", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Justificativa\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_IF_MATCH"));

        decide(studyId, requestId, "\"0\"", coordinatorToken, "{\"decision\":\"ACCEPTED\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_NEW_DATE_REQUIRED"));

        decide(studyId, requestId, "\"0\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"newScheduledAt\":\"2027-03-18T12:00:00Z\",\"note\":\"Não pode\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_NEW_DATE_NOT_ALLOWED"));

        decide(studyId, requestId, "\"0\"", coordinatorToken, "{\"decision\":\"DECLINED\",\"note\":\"   \"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("RESCHEDULE_DECISION_NOTE_REQUIRED"));

        for (String token : new String[] {researcherToken, anaToken, adminToken}) {
            decide(studyId, requestId, "\"0\"", token, "{\"decision\":\"DECLINED\",\"note\":\"Negado\"}")
                    .andExpect(status().isForbidden());
        }

        jdbc.update("UPDATE studies SET status = 'PLANNING' WHERE id = ?", studyId);
        decide(studyId, requestId, "\"0\"", coordinatorToken,
                "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-18T12:00:00Z\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STUDY_STATUS_DOES_NOT_ALLOW_SCHEDULING"));

        decide(studyId, requestId, "\"0\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Janela do protocolo não permite adiamento\"}")
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ETAG, "\"1\""))
                .andExpect(jsonPath("$.request.status").value("DECLINED"))
                .andExpect(jsonPath("$.request.decisionNote").value("Janela do protocolo não permite adiamento"))
                .andExpect(jsonPath("$.originalVisit.status").value("SCHEDULED"))
                .andExpect(jsonPath("$.originalVisit.version").value(0))
                .andExpect(jsonPath("$.originalVisit.presenceConfirmedAt").value(NOW.toString()))
                .andExpect(jsonPath("$.newVisit").doesNotExist());

        requestReschedule(visitId, anaToken, "{\"reason\":\"Novo pedido com outra data\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void listStudyRescheduleRequestsOrdersPendingFifoThenDecidedDescendingAndFilters() throws Exception {
        Long anaVisit1 = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        Long anaVisit2 = scheduledVisit(studyId, anaParticipantId, secondPlannedVisitId,
                "2027-04-10T12:00:00Z", "SCHEDULED");
        Long brunoVisit1 = scheduledVisit(studyId, brunoParticipantId, firstPlannedVisitId,
                "2027-03-11T12:00:00Z", "SCHEDULED");
        Long brunoVisit2 = scheduledVisit(studyId, brunoParticipantId, secondPlannedVisitId,
                "2027-04-11T12:00:00Z", "SCHEDULED");

        when(schedulingClock.instant()).thenReturn(NOW);
        long declinedId = createRequestId(anaVisit1, anaToken, "Pedido 1");
        when(schedulingClock.instant()).thenReturn(NOW.plusSeconds(10));
        long pendingOldId = createRequestId(anaVisit2, anaToken, "Pedido 2");
        when(schedulingClock.instant()).thenReturn(NOW.plusSeconds(20));
        long acceptedId = createRequestId(brunoVisit1, brunoToken, "Pedido 3");
        when(schedulingClock.instant()).thenReturn(NOW.plusSeconds(30));
        long pendingNewId = createRequestId(brunoVisit2, brunoToken, "Pedido 4");

        decide(studyId, declinedId, "\"0\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Sem vaga\"}").andExpect(status().isOk());
        decide(studyId, acceptedId, "\"0\"", coordinatorToken,
                "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-19T12:00:00Z\"}")
                .andExpect(status().isOk());

        for (String token : new String[] {researcherToken, coordinatorToken}) {
            mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                            .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[*].id").value(contains(
                            (int) pendingOldId, (int) pendingNewId, (int) acceptedId, (int) declinedId)));
        }

        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                        .param("status", "PENDING")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains((int) pendingOldId, (int) pendingNewId)));

        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                        .param("participantId", String.valueOf(anaParticipantId))
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains((int) pendingOldId, (int) declinedId)));

        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                        .param("participantId", "0")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isBadRequest());

        for (String token : new String[] {anaToken, adminToken}) {
            mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                            .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                    .andExpect(status().isForbidden());
        }
    }

    @Test
    void pendingRequestsAreCancelledAutomaticallyOnOutcomeWithdrawalAndStudyCancellation() throws Exception {
        Long outcomeVisit = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        Long withdrawalVisit = scheduledVisit(studyId, anaParticipantId, secondPlannedVisitId,
                "2027-04-10T12:00:00Z", "SCHEDULED");
        Long studyCancelVisit = scheduledVisit(studyId, brunoParticipantId, firstPlannedVisitId,
                "2027-03-15T12:00:00Z", "SCHEDULED");

        long reqOutcome = createRequestId(outcomeVisit, anaToken, "Pedido antes do desfecho");
        long reqWithdrawal = createRequestId(withdrawalVisit, anaToken, "Pedido antes da retirada");
        long reqStudyCancel = createRequestId(studyCancelVisit, brunoToken, "Pedido antes de cancelar estudo");

        Instant outcomeInstant = NOW.plusSeconds(60);
        when(schedulingClock.instant()).thenReturn(outcomeInstant);
        mockMvc.perform(post(OUTCOME_PATH, studyId, anaParticipantId, outcomeVisit)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"outcome\":\"DONE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rescheduleRequest.id").value(reqOutcome))
                .andExpect(jsonPath("$.rescheduleRequest.status").value("CANCELLED"))
                .andExpect(jsonPath("$.rescheduleRequest.decidedByUserId").doesNotExist())
                .andExpect(jsonPath("$.rescheduleRequest.decidedAt").value(outcomeInstant.toString()))
                .andExpect(jsonPath("$.rescheduleRequest.version").value(1));

        Instant withdrawInstant = NOW.plusSeconds(120);
        when(participantClock.instant()).thenReturn(withdrawInstant);
        mockMvc.perform(post("/api/studies/{studyId}/participants/{participantId}/withdrawal",
                        studyId, anaParticipantId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Mudou de cidade\"}"))
                .andExpect(status().isOk());

        assertCancelledAutomatically(reqWithdrawal);

        mockMvc.perform(patch("/api/studies/{studyId}/status", studyId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CANCELLED\",\"expectedStatus\":\"EXECUTION\","
                                + "\"reason\":\"Interrupção do estudo\"}"))
                .andExpect(status().isOk());

        assertCancelledAutomatically(reqStudyCancel);
    }

    @Test
    void swaggerOpenApiExposesAllRf19Endpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/me/visits/{visitId}/confirmation'].post").exists())
                .andExpect(jsonPath("$.paths['/api/me/visits/{visitId}/reschedule-request'].post").exists())
                .andExpect(jsonPath("$.paths['/api/studies/{studyId}/reschedule-requests'].get").exists())
                .andExpect(jsonPath("$.paths['/api/studies/{studyId}/reschedule-requests/{requestId}/decision'].post")
                        .exists());
    }

    @Test
    void boundariesTimezonePasswordChangeBlockAuthAndCrossStudyIsolationAreEnforced() throws Exception {
        Long visitAtNow = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                NOW.toString(), "SCHEDULED");
        Long futureVisit = scheduledVisit(studyId, anaParticipantId, secondPlannedVisitId,
                "2027-04-10T12:00:00Z", "SCHEDULED");
        Long brunoVisit = scheduledVisit(studyId, brunoParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");

        confirm(visitAtNow, anaToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VISIT_NOT_FUTURE"));

        // 2028-01-01T03:00:00Z = 2028-01-01 00:00:00-03 (fora de 2027); 02:59:59Z = 2027-12-31 23:59:59-03 (dentro)
        requestReschedule(futureVisit, anaToken,
                "{\"reason\":\"Borda fora\",\"suggestedScheduledAt\":\"2028-01-01T03:00:00Z\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VISIT_DATE_OUTSIDE_STUDY_PERIOD"));

        String exact500 = "m".repeat(500);
        long reqId = objectMapper.readTree(requestReschedule(futureVisit, anaToken,
                "{\"reason\":\"  " + exact500 + "  \",\"suggestedScheduledAt\":\"2028-01-01T02:59:59Z\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reason").value(exact500))
                .andReturn().getResponse().getContentAsString()).path("id").asLong();

        decide(studyId, reqId, "\"0\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"" + "n".repeat(501) + "\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_RESCHEDULE_DECISION_NOTE"));

        decide(studyId, reqId, "\"0\"", coordinatorToken,
                "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2028-01-01T03:00:00Z\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VISIT_DATE_OUTSIDE_STUDY_PERIOD"));

        decide(studyId, reqId, "\"0\"", coordinatorToken,
                "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2028-01-01T02:59:59Z\",\"note\":\"  "
                        + exact500 + "  \"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.request.decisionNote").value(exact500));

        jdbc.update("UPDATE users SET activation_pending = true WHERE id = ?", brunoAccount.getId());
        String restrictedBrunoToken = tokenFor(brunoAccount.getEmail());
        confirm(brunoVisit, restrictedBrunoToken)
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PASSWORD_CHANGE_REQUIRED"));
        requestReschedule(brunoVisit, restrictedBrunoToken, "{\"reason\":\"Bloqueado\"}")
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PASSWORD_CHANGE_REQUIRED"));

        mockMvc.perform(post(REQUEST_PATH, futureVisit)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Sem token\"}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)).andExpect(status().isUnauthorized());
        mockMvc.perform(post(DECISION_PATH, studyId, reqId)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"DECLINED\",\"note\":\"Sem token\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                        .param("status", "INVALID")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId)
                        .param("participantId", String.valueOf(anaParticipantId))
                        .param("status", "PENDING")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        Long otherStudyId = studyRepository.save(new Study("Outro Estudo RF19", "Isolamento",
                researcher.getId(), LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 5)).getId();
        decide(otherStudyId, reqId, "\"1\"", coordinatorToken,
                "{\"decision\":\"DECLINED\",\"note\":\"Outro estudo\"}")
                .andExpect(status().isNotFound());
        mockMvc.perform(get(LIST_REQUESTS_PATH, studyId + 9999L)
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isNotFound());
    }

    @Test
    void acceptRollsBackAtomicallyWhenUpdatingRequestFailsAndSucceedsOnRetry() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        confirm(visitId, anaToken).andExpect(status().isOk());
        long reqId = createRequestId(visitId, anaToken, "Pedido atômico");

        try {
            jdbc.execute("""
                    CREATE FUNCTION test_fail_reschedule_update() RETURNS trigger LANGUAGE plpgsql AS $$
                    BEGIN
                        RAISE EXCEPTION 'falha simulada no aceite' USING ERRCODE = 'check_violation';
                    END $$""");
            jdbc.execute("CREATE TRIGGER test_fail_reschedule_update AFTER UPDATE ON visit_reschedule_requests "
                    + "FOR EACH STATEMENT EXECUTE FUNCTION test_fail_reschedule_update()");
            decide(studyId, reqId, "\"0\"", coordinatorToken,
                    "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-18T17:00:00Z\"}")
                    .andExpect(status().isConflict());
        } finally {
            jdbc.execute("DROP TRIGGER IF EXISTS test_fail_reschedule_update ON visit_reschedule_requests");
            jdbc.execute("DROP FUNCTION IF EXISTS test_fail_reschedule_update()");
        }

        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM scheduled_visits WHERE participant_id = ?", Integer.class, anaParticipantId));
        var originalRow = jdbc.queryForMap(
                "SELECT status, version, presence_confirmed_at FROM scheduled_visits WHERE id = ?", visitId);
        assertEquals("SCHEDULED", originalRow.get("status"));
        assertEquals(0L, ((Number) originalRow.get("version")).longValue());
        assertNotNull(originalRow.get("presence_confirmed_at"));
        assertEquals("PENDING", jdbc.queryForObject(
                "SELECT status FROM visit_reschedule_requests WHERE id = ?", String.class, reqId));
        assertEquals(0L, jdbc.queryForObject(
                "SELECT version FROM visit_reschedule_requests WHERE id = ?", Long.class, reqId));

        decide(studyId, reqId, "\"0\"", coordinatorToken,
                "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-18T17:00:00Z\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.request.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.newVisit.status").value("SCHEDULED"));
        assertEquals(2, jdbc.queryForObject(
                "SELECT COUNT(*) FROM scheduled_visits WHERE participant_id = ?", Integer.class, anaParticipantId));
    }

    @Test
    void concurrentConfirmationsAndDuplicateRescheduleRequestsStayConsistent() throws Exception {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");

        List<Integer> confirmStatuses = runTwoConcurrentCalls(
                () -> confirm(visitId, anaToken).andReturn().getResponse().getStatus(),
                () -> confirm(visitId, anaToken).andReturn().getResponse().getStatus());
        assertEquals(List.of(200, 200), confirmStatuses);
        assertEquals(0L, jdbc.queryForObject(
                "SELECT version FROM scheduled_visits WHERE id = ?", Long.class, visitId));

        List<Integer> requestStatuses = runTwoConcurrentCalls(
                () -> requestReschedule(visitId, anaToken, "{\"reason\":\"A\"}")
                        .andReturn().getResponse().getStatus(),
                () -> requestReschedule(visitId, anaToken, "{\"reason\":\"B\"}")
                        .andReturn().getResponse().getStatus());
        assertEquals(1L, requestStatuses.stream().filter(code -> code == 201).count());
        assertEquals(1L, requestStatuses.stream().filter(code -> code == 409).count());
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM visit_reschedule_requests WHERE scheduled_visit_id = ? AND status = 'PENDING'",
                Integer.class, visitId));
    }

    @Test
    void concurrentDecisionsAndRequestAgainstOutcomeNeverLeaveInconsistentState() throws Exception {
        Long visitForDecision = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        long reqId = createRequestId(visitForDecision, anaToken, "Corrida de decisão");

        List<Integer> decisionStatuses = runTwoConcurrentCalls(
                () -> decide(studyId, reqId, "\"0\"", coordinatorToken,
                        "{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-03-18T17:00:00Z\"}")
                        .andReturn().getResponse().getStatus(),
                () -> decide(studyId, reqId, "\"0\"", coordinatorToken,
                        "{\"decision\":\"DECLINED\",\"note\":\"Conflito\"}")
                        .andReturn().getResponse().getStatus());
        assertEquals(1L, decisionStatuses.stream().filter(code -> code == 200).count());
        assertEquals(1L, decisionStatuses.stream().filter(code -> code == 409).count());
        String finalReqStatus = jdbc.queryForObject(
                "SELECT status FROM visit_reschedule_requests WHERE id = ?", String.class, reqId);
        int visitsCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM scheduled_visits WHERE participant_id = ? AND planned_visit_id = ?",
                Integer.class, anaParticipantId, firstPlannedVisitId);
        if ("ACCEPTED".equals(finalReqStatus)) {
            assertEquals(2, visitsCount);
        } else {
            assertEquals("DECLINED", finalReqStatus);
            assertEquals(1, visitsCount);
        }

        Long visitForOutcomeRace = scheduledVisit(studyId, brunoParticipantId, firstPlannedVisitId,
                "2027-03-15T12:00:00Z", "SCHEDULED");
        List<Integer> outcomeRaceStatuses = runTwoConcurrentCalls(
                () -> requestReschedule(visitForOutcomeRace, brunoToken, "{\"reason\":\"Corrida RF13\"}")
                        .andReturn().getResponse().getStatus(),
                () -> mockMvc.perform(post(OUTCOME_PATH, studyId, brunoParticipantId, visitForOutcomeRace)
                                .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                                .header(HttpHeaders.IF_MATCH, "\"0\"")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"outcome\":\"DONE\"}"))
                        .andReturn().getResponse().getStatus());
        int reqStatus = outcomeRaceStatuses.get(0);
        int outcomeStatus = outcomeRaceStatuses.get(1);
        assertEquals(200, outcomeStatus);
        assertTrue(reqStatus == 201 || reqStatus == 409);
        assertEquals(0, jdbc.queryForObject(
                "SELECT COUNT(*) FROM visit_reschedule_requests WHERE scheduled_visit_id = ? AND status = 'PENDING'",
                Integer.class, visitForOutcomeRace));
        if (reqStatus == 201) {
            assertEquals("CANCELLED", jdbc.queryForObject(
                    "SELECT status FROM visit_reschedule_requests WHERE scheduled_visit_id = ?",
                    String.class, visitForOutcomeRace));
        }
    }

    @Test
    void databaseConstraintsEnforceV16IntegrityRules() {
        Long visitId = scheduledVisit(studyId, anaParticipantId, firstPlannedVisitId,
                "2027-03-10T12:00:00Z", "SCHEDULED");
        Timestamp ts = Timestamp.from(NOW);

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, version) "
                        + "VALUES (?, ?, ?, 'INVALID', 'Ok', ?, ?, 0)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts));

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, version) "
                        + "VALUES (?, ?, ?, 'PENDING', '   ', ?, ?, 0)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts));

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, decided_by_user_id, decided_at, version) "
                        + "VALUES (?, ?, ?, 'ACCEPTED', 'Ok', ?, ?, ?, ?, 1)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts, coordinator.getId(), ts));

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, decided_by_user_id, decided_at, version) "
                        + "VALUES (?, ?, ?, 'DECLINED', 'Ok', ?, ?, ?, ?, 1)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts, coordinator.getId(), ts));

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, version) "
                        + "VALUES (?, ?, ?, 'PENDING', 'Outro participante', ?, ?, 0)",
                studyId, brunoParticipantId, visitId, brunoAccount.getId(), ts));

        jdbc.update("INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                + "reason, requested_by_user_id, created_at, version) VALUES (?, ?, ?, 'PENDING', 'Primeiro', ?, ?, 0)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts);
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO visit_reschedule_requests (study_id, participant_id, scheduled_visit_id, status, "
                        + "reason, requested_by_user_id, created_at, version) "
                        + "VALUES (?, ?, ?, 'PENDING', 'Duplicado', ?, ?, 0)",
                studyId, anaParticipantId, visitId, anaAccount.getId(), ts));
    }

    private List<Integer> runTwoConcurrentCalls(Callable<Integer> first, Callable<Integer> second) throws Exception {
        CyclicBarrier barrier = new CyclicBarrier(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Future<Integer>> futures = pool.invokeAll(List.of(
                    () -> {
                        barrier.await(5, TimeUnit.SECONDS);
                        return first.call();
                    },
                    () -> {
                        barrier.await(5, TimeUnit.SECONDS);
                        return second.call();
                    }));
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> future : futures) {
                statuses.add(future.get(15, TimeUnit.SECONDS));
            }
            return statuses;
        } finally {
            pool.shutdownNow();
        }
    }

    private void assertCancelledAutomatically(long requestId) {
        var row = jdbc.queryForMap("SELECT status, decided_by_user_id, decided_at, version "
                + "FROM visit_reschedule_requests WHERE id = ?", requestId);
        assertEquals("CANCELLED", row.get("status"));
        assertNull(row.get("decided_by_user_id"));
        assertNotNull(row.get("decided_at"));
        assertEquals(1L, ((Number) row.get("version")).longValue());
    }

    private long createRequestId(Long visitId, String token, String reason) throws Exception {
        String body = requestReschedule(visitId, token, "{\"reason\":\"" + reason + "\"}")
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).path("id").asLong();
    }

    private ResultActions confirm(Long visitId, String token) throws Exception {
        return mockMvc.perform(post(CONFIRM_PATH, visitId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private ResultActions requestReschedule(Long visitId, String token, String body) throws Exception {
        return mockMvc.perform(post(REQUEST_PATH, visitId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions decide(Long targetStudyId, Long requestId, String ifMatch,
                                 String token, String body) throws Exception {
        return mockMvc.perform(post(DECISION_PATH, targetStudyId, requestId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token))
                .header(HttpHeaders.IF_MATCH, ifMatch)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private Long plannedVisit(Long targetStudyId, String name, String plannedDate, int position) {
        return jdbc.queryForObject("INSERT INTO planned_visits "
                + "(study_id, name, planned_date, position) VALUES (?, ?, ?, ?) RETURNING id",
                Long.class, targetStudyId, name, LocalDate.parse(plannedDate), position);
    }

    private Long activity(Long plannedVisitId, String name, int position) {
        return jdbc.queryForObject("INSERT INTO planned_activities "
                + "(planned_visit_id, name, name_key, description, position) "
                + "VALUES (?, ?, ?, 'Descrição', ?) RETURNING id",
                Long.class, plannedVisitId, name, name.toLowerCase(Locale.ROOT), position);
    }

    private Long includedParticipant(Long targetStudyId, User account) {
        Long candidateId = jdbc.queryForObject("INSERT INTO candidates "
                + "(study_id, name, name_key, age, email, phone, user_id) "
                + "VALUES (?, ?, ?, 35, ?, '(83) 99999-0000', ?) RETURNING id",
                Long.class, targetStudyId, account.getName(), account.getName().toLowerCase(Locale.ROOT),
                account.getEmail(), account.getId());
        return jdbc.queryForObject("INSERT INTO participants "
                + "(study_id, candidate_id, included_by, included_at) "
                + "VALUES (?, ?, ?, NOW()) RETURNING id",
                Long.class, targetStudyId, candidateId, coordinator.getId());
    }

    private Long scheduledVisit(Long targetStudyId, Long targetParticipantId, Long targetPlannedVisitId,
                                String scheduledAtIso, String status) {
        return jdbc.queryForObject("INSERT INTO scheduled_visits "
                + "(study_id, participant_id, planned_visit_id, scheduled_at, status, "
                + "created_by_user_id, created_at, version) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, 0) RETURNING id",
                Long.class, targetStudyId, targetParticipantId, targetPlannedVisitId,
                Timestamp.from(Instant.parse(scheduledAtIso)), status, coordinator.getId(),
                Timestamp.from(NOW.minusSeconds(3600)));
    }
}
