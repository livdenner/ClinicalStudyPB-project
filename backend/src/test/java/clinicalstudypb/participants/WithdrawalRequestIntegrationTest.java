package clinicalstudypb.participants;

import static org.hamcrest.Matchers.contains;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.candidates.domain.Candidate;
import clinicalstudypb.candidates.domain.EligibilityStatus;
import clinicalstudypb.consent.domain.ConsentDecision;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.studies.domain.StudyStatus;
import clinicalstudypb.users.domain.User;
import clinicalstudypb.users.domain.UserRole;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Verifica ponta a ponta sobre PostgreSQL real as regras do RF20 (T29.2): abertura de solicitação
 * de retirada voluntária com e sem motivo, unicidade de pedido PENDING, exposição em /api/me/studies
 * e /api/studies/{studyId}/withdrawal-requests, conclusão automática na efetivação RF16,
 * cancelamento automático ao encerrar ou cancelar o estudo e publicação no Swagger UI.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
class WithdrawalRequestIntegrationTest extends ParticipantIntegrationSupport {

    private static final String ME_WITHDRAWAL_REQUEST = "/api/me/studies/{participantId}/withdrawal-request";
    private static final String STUDY_WITHDRAWAL_REQUESTS = "/api/studies/{studyId}/withdrawal-requests";

    @Test
    void participantRequestsWithdrawalWithAndWithoutReasonBlocksDuplicateAndSeesPendingInMeStudies()
            throws Exception {
        Study largeStudy = openStudy("Estudo RF20", 5);
        Long cand1 = candidate(largeStudy, "Ana Souza", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long cand2 = candidate(largeStudy, "Bruno Lima", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long cand3 = candidate(largeStudy, "Carla Dias", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long part1 = includeSuccessfully(largeStudy.getId(), cand1).get("id").asLong();
        Long part2 = includeSuccessfully(largeStudy.getId(), cand2).get("id").asLong();
        Long part3 = includeSuccessfully(largeStudy.getId(), cand3).get("id").asLong();
        String token1 = participantTokenFor(cand1);
        String token2 = participantTokenFor(cand2);
        String token3 = participantTokenFor(cand3);

        Instant requestedAt = NOW.plusSeconds(60);
        when(clock.instant()).thenReturn(requestedAt);

        requestWithdrawal(part1, token1, "{\"reason\":\"  Mudança de cidade  \"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.participantId").value(part1))
                .andExpect(jsonPath("$.studyId").value(largeStudy.getId()))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.reason").value("Mudança de cidade"))
                .andExpect(jsonPath("$.requestedAt").value(requestedAt.toString()))
                .andExpect(jsonPath("$.resolvedAt").doesNotExist())
                .andExpect(jsonPath("$.resolvedByUserId").doesNotExist());

        requestWithdrawal(part1, token1, "{\"reason\":\"Segundo pedido\"}")
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("WITHDRAWAL_REQUEST_ALREADY_PENDING"));

        mockMvc.perform(get("/api/me/studies").header(HttpHeaders.AUTHORIZATION, bearer(token1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].participantId").value(part1))
                .andExpect(jsonPath("$[0].participationStatus").value("ACTIVE"))
                .andExpect(jsonPath("$[0].withdrawnAt").doesNotExist())
                .andExpect(jsonPath("$[0].withdrawalRequest.status").value("PENDING"))
                .andExpect(jsonPath("$[0].withdrawalRequest.reason").value("Mudança de cidade"))
                .andExpect(jsonPath("$[0].withdrawalRequest.requestedAt").value(requestedAt.toString()))
                .andExpect(jsonPath("$[0].withdrawalRequest.resolvedAt").doesNotExist());

        mockMvc.perform(post(ME_WITHDRAWAL_REQUEST, part2)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.reason").doesNotExist());

        requestWithdrawal(part3, token3, "{\"reason\":\"   \"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.reason").doesNotExist());

        requestWithdrawal(part1, token1, "{\"reason\":\"" + "a".repeat(501) + "\"}")
                .andExpect(status().isBadRequest());

        requestWithdrawal(part1, token1, "{\"reason\":")
                .andExpect(status().isBadRequest());
    }

    @Test
    void withdrawalRequestValidatesOwnershipPermissionsPlanningAndReadOnlyOrWithdrawnConflicts() throws Exception {
        Long secondCandidate = candidate(study, "Bruno Lima", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long anaParticipant = includeSuccessfully(study.getId(), candidateId).get("id").asLong();
        Long brunoParticipant = includeSuccessfully(study.getId(), secondCandidate).get("id").asLong();
        String anaToken = participantTokenFor(candidateId);
        String brunoToken = participantTokenFor(secondCandidate);
        User admin = saveUser("Admin RF20", "rf20.admin@test.local", UserRole.ADMINISTRATOR);
        String adminToken = tokenFor(admin.getEmail());

        mockMvc.perform(post(ME_WITHDRAWAL_REQUEST, anaParticipant)).andExpect(status().isUnauthorized());
        for (String token : new String[] {coordinatorToken, researcherToken, adminToken}) {
            requestWithdrawal(anaParticipant, token, "{}").andExpect(status().isForbidden());
        }
        requestWithdrawal(anaParticipant, brunoToken, "{}").andExpect(status().isNotFound());
        requestWithdrawal(anaParticipant + 9999L, anaToken, "{}").andExpect(status().isNotFound());

        transition(study.getId(), StudyStatus.PLANNING, StudyStatus.RECRUITMENT).andExpect(status().isOk());
        requestWithdrawal(anaParticipant, anaToken, "{\"reason\":\"Em planejamento\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));

        transition(study.getId(), StudyStatus.RECRUITMENT, StudyStatus.PLANNING).andExpect(status().isOk());
        mockMvc.perform(post(studyPath(study.getId()) + "/participants/" + brunoParticipant + "/withdrawal")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Já retirado\"}"))
                .andExpect(status().isOk());

        requestWithdrawal(brunoParticipant, brunoToken, "{}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PARTICIPANT_ALREADY_WITHDRAWN"));

        transition(study.getId(), StudyStatus.EXECUTION, StudyStatus.RECRUITMENT).andExpect(status().isOk());
        transition(study.getId(), StudyStatus.CLOSED, StudyStatus.EXECUTION).andExpect(status().isOk());

        requestWithdrawal(anaParticipant, anaToken, "{}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STUDY_READ_ONLY"));
    }

    @Test
    void executingRf16WithdrawalAtomicallyCompletesPendingRequestAndCancelsFutureVisits() throws Exception {
        Long participantId = includeSuccessfully(study.getId(), candidateId).get("id").asLong();
        String participantToken = participantTokenFor(candidateId);
        transition(study.getId(), StudyStatus.EXECUTION, StudyStatus.RECRUITMENT).andExpect(status().isOk());

        Long plannedVisitId = jdbc.queryForObject(
                "SELECT id FROM planned_visits WHERE study_id = ? LIMIT 1", Long.class, study.getId());
        mockMvc.perform(post(studyPath(study.getId()) + "/participants/" + participantId + "/visits")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "plannedVisitId", plannedVisitId,
                                "scheduledAt", "2027-06-01T09:00:00-03:00"))))
                .andExpect(status().isCreated());

        Instant requestedAt = Instant.parse("2027-02-01T10:00:00Z");
        when(clock.instant()).thenReturn(requestedAt);
        long requestId = objectMapper.readTree(
                requestWithdrawal(participantId, participantToken, "{\"reason\":\"Indisponibilidade\"}")
                        .andExpect(status().isCreated())
                        .andReturn().getResponse().getContentAsString()).path("id").asLong();

        Instant withdrawnAt = Instant.parse("2027-03-01T12:00:00Z");
        when(clock.instant()).thenReturn(withdrawnAt);
        mockMvc.perform(post(studyPath(study.getId()) + "/participants/" + participantId + "/withdrawal")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Indisponibilidade\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"))
                .andExpect(jsonPath("$.withdrawal.cancelledVisitCount").value(1));

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, study.getId())
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(requestId))
                .andExpect(jsonPath("$[0].participantName").value("Ana Silva"))
                .andExpect(jsonPath("$[0].status").value("COMPLETED"))
                .andExpect(jsonPath("$[0].reason").value("Indisponibilidade"))
                .andExpect(jsonPath("$[0].requestedAt").value(requestedAt.toString()))
                .andExpect(jsonPath("$[0].resolvedByUserId").value(coordinator.getId()))
                .andExpect(jsonPath("$[0].resolvedAt").value(withdrawnAt.toString()));

        mockMvc.perform(get("/api/me/studies").header(HttpHeaders.AUTHORIZATION, bearer(participantToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].participationStatus").value("WITHDRAWN"))
                .andExpect(jsonPath("$[0].withdrawnAt").value(withdrawnAt.toString()))
                .andExpect(jsonPath("$[0].withdrawalRequest.status").value("COMPLETED"))
                .andExpect(jsonPath("$[0].withdrawalRequest.resolvedAt").value(withdrawnAt.toString()))
                .andExpect(jsonPath("$[0].withdrawalRequest.resolvedByUserId").doesNotExist());

        assertEquals(1L, participantRepository.countByStudyId(study.getId()));
    }

    @Test
    void listStudyWithdrawalRequestsOrdersPendingFifoThenResolvedDescendingAndFilters() throws Exception {
        Study largeStudy = openStudy("Estudo Fila RF20", 5);
        Long c1 = candidate(largeStudy, "Ana", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long c2 = candidate(largeStudy, "Bruno", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long c3 = candidate(largeStudy, "Carla", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long c4 = candidate(largeStudy, "Davi", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long p1 = includeSuccessfully(largeStudy.getId(), c1).get("id").asLong();
        Long p2 = includeSuccessfully(largeStudy.getId(), c2).get("id").asLong();
        Long p3 = includeSuccessfully(largeStudy.getId(), c3).get("id").asLong();
        Long p4 = includeSuccessfully(largeStudy.getId(), c4).get("id").asLong();

        when(clock.instant()).thenReturn(NOW.plusSeconds(10));
        long completedOld = createRequestId(p1, participantTokenFor(c1), "Pedido 1");
        when(clock.instant()).thenReturn(NOW.plusSeconds(20));
        long pendingOld = createRequestId(p2, participantTokenFor(c2), "Pedido 2");
        when(clock.instant()).thenReturn(NOW.plusSeconds(30));
        long completedNew = createRequestId(p3, participantTokenFor(c3), "Pedido 3");
        when(clock.instant()).thenReturn(NOW.plusSeconds(40));
        long pendingNew = createRequestId(p4, participantTokenFor(c4), "Pedido 4");

        for (Long pid : new Long[] {p1, p3}) {
            mockMvc.perform(post(studyPath(largeStudy.getId()) + "/participants/" + pid + "/withdrawal")
                            .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reason\":\"Efetivada\"}"))
                    .andExpect(status().isOk());
        }

        for (String token : new String[] {researcherToken, coordinatorToken}) {
            mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                            .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[*].id").value(contains(
                            (int) pendingOld, (int) pendingNew, (int) completedNew, (int) completedOld)));
        }

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("status", "PENDING")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains((int) pendingOld, (int) pendingNew)));

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("participantId", String.valueOf(p3))
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains((int) completedNew)));

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("participantId", String.valueOf(p3))
                        .param("status", "COMPLETED")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains((int) completedNew)));

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("participantId", String.valueOf(p3))
                        .param("status", "PENDING")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        Long otherParticipant = includeSuccessfully(study.getId(), candidateId).get("id").asLong();
        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("participantId", String.valueOf(otherParticipant))
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isNotFound());

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                        .param("participantId", "0")
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId() + 9999L)
                        .header(HttpHeaders.AUTHORIZATION, bearer(researcherToken)))
                .andExpect(status().isNotFound());

        User admin = saveUser("Admin List", "rf20.admin.list@test.local", UserRole.ADMINISTRATOR);
        for (String token : new String[] {participantTokenFor(c1), tokenFor(admin.getEmail())}) {
            mockMvc.perform(get(STUDY_WITHDRAWAL_REQUESTS, largeStudy.getId())
                            .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                    .andExpect(status().isForbidden());
        }
    }

    @Test
    void closingOrCancellingStudyAutomaticallyCancelsPendingWithdrawalRequests() throws Exception {
        Long pClose = includeSuccessfully(study.getId(), candidateId).get("id").asLong();
        transition(study.getId(), StudyStatus.EXECUTION, StudyStatus.RECRUITMENT).andExpect(status().isOk());
        long closeReqId = createRequestId(pClose, participantTokenFor(candidateId), "Antes de encerrar");

        transition(study.getId(), StudyStatus.CLOSED, StudyStatus.EXECUTION).andExpect(status().isOk());
        assertCancelledByResearcher(closeReqId);

        Study cancelStudy = openStudy("Estudo Cancelado RF20", 2);
        Long cancelCand = candidate(cancelStudy, "Eva Melo", EligibilityStatus.ELIGIBLE, ConsentDecision.GRANTED);
        Long pCancel = includeSuccessfully(cancelStudy.getId(), cancelCand).get("id").asLong();
        String evaToken = participantTokenFor(cancelCand);
        long cancelReqId = createRequestId(pCancel, evaToken, "Antes de cancelar");

        transition(cancelStudy.getId(), StudyStatus.CANCELLED, StudyStatus.RECRUITMENT).andExpect(status().isOk());
        assertCancelledByResearcher(cancelReqId);

        requestWithdrawal(pCancel, evaToken, "{}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STUDY_READ_ONLY"));

        transition(cancelStudy.getId(), StudyStatus.RECRUITMENT, StudyStatus.CANCELLED).andExpect(status().isOk());
        assertCancelledByResearcher(cancelReqId);

        requestWithdrawal(pCancel, evaToken, "{\"reason\":\"Novo pedido após restauração\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void concurrentWithdrawalRequestsAllowOnlyOnePendingRecord() throws Exception {
        Long participantId = includeSuccessfully(study.getId(), candidateId).get("id").asLong();
        String participantToken = participantTokenFor(candidateId);
        CyclicBarrier barrier = new CyclicBarrier(2);
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Callable<Integer>> calls = List.of(
                    () -> {
                        barrier.await(5, TimeUnit.SECONDS);
                        return requestWithdrawal(participantId, participantToken, "{\"reason\":\"A\"}")
                                .andReturn().getResponse().getStatus();
                    },
                    () -> {
                        barrier.await(5, TimeUnit.SECONDS);
                        return requestWithdrawal(participantId, participantToken, "{\"reason\":\"B\"}")
                                .andReturn().getResponse().getStatus();
                    });
            List<Future<Integer>> futures = pool.invokeAll(calls);
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> future : futures) {
                statuses.add(future.get(15, TimeUnit.SECONDS));
            }
            assertEquals(1L, statuses.stream().filter(code -> code == 201).count());
            assertEquals(1L, statuses.stream().filter(code -> code == 409).count());
            Integer pendingRows = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM withdrawal_requests WHERE participant_id = ? AND status = 'PENDING'",
                    Integer.class, participantId);
            assertEquals(1, pendingRows);
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void swaggerOpenApiExposesAllRf20Endpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/me/studies/{participantId}/withdrawal-request'].post").exists())
                .andExpect(jsonPath("$.paths['/api/studies/{studyId}/withdrawal-requests'].get").exists());
    }

    private void assertCancelledByResearcher(long requestId) {
        var row = jdbc.queryForMap(
                "SELECT status, resolved_by_user_id, resolved_at FROM withdrawal_requests WHERE id = ?",
                requestId);
        assertEquals("CANCELLED", row.get("status"));
        assertEquals(researcher.getId(), ((Number) row.get("resolved_by_user_id")).longValue());
        assertNotNull(row.get("resolved_at"));
    }

    private long createRequestId(Long participantId, String token, String reason) throws Exception {
        String body = requestWithdrawal(participantId, token, "{\"reason\":\"" + reason + "\"}")
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).path("id").asLong();
    }

    private ResultActions requestWithdrawal(Long participantId, String token, String body) throws Exception {
        return mockMvc.perform(post(ME_WITHDRAWAL_REQUEST, participantId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private String participantTokenFor(Long targetCandidateId) throws Exception {
        Candidate candidate = candidateRepository.findById(targetCandidateId).orElseThrow();
        User account = userRepository.findById(candidate.getUserId()).orElseThrow();
        return tokenFor(account.getEmail());
    }
}
