package clinicalstudypb.patients;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.candidates.infrastructure.CandidateActivationInviteRepository;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.support.IntegrationTestSupport;
import clinicalstudypb.users.domain.User;
import clinicalstudypb.users.domain.UserRole;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Verifica ponta a ponta sobre PostgreSQL real a gestão dedicada de pacientes pelo coordenador
 * (Backlog 2.2, 2.3 e 2.4 — T32.2): listagem com estados derivados e busca, desativação segura
 * integrada ao RF16, arquivamento lógico de contas expiradas, reemissão/recadastro limpando
 * {@code archivedAt}, concorrência, isolamento frente a {@code /api/users} e Swagger UI.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
class PatientManagementIntegrationTest extends IntegrationTestSupport {

    private static final String PATIENTS_URL = "/api/patients";
    private static final String DEACTIVATE_URL = "/api/patients/{userId}/deactivate";
    private static final String ARCHIVE_EXPIRED_URL = "/api/patients/{userId}/archive-expired";
    private static final Instant NOW = Instant.parse("2026-11-30T18:00:00Z");

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private CandidateActivationInviteRepository inviteRepository;

    @MockitoBean(name = "patientClock")
    private Clock patientClock;

    private User coordinator;
    private User researcher;
    private User admin;
    private String coordinatorToken;
    private String researcherToken;
    private String adminToken;
    private Long studyId;

    @BeforeEach
    void prepare() throws Exception {
        when(patientClock.instant()).thenReturn(NOW);
        coordinator = saveUser("Carla Coordenadora", "patients.coord@test.local", UserRole.COORDINATOR);
        researcher = saveUser("Helena Pesquisadora", "patients.res@test.local", UserRole.RESEARCHER);
        admin = saveUser("Admin Sistema", "patients.admin@test.local", UserRole.ADMINISTRATOR);
        coordinatorToken = tokenFor(coordinator.getEmail());
        researcherToken = tokenFor(researcher.getEmail());
        adminToken = tokenFor(admin.getEmail());

        studyId = studyRepository.save(new Study("Estudo Pacientes", "Gestão dedicada",
                researcher.getId(), LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 20)).getId();
        jdbc.update("UPDATE studies SET status = 'RECRUITMENT' WHERE id = ?", studyId);
    }

    @Test
    void listPatientsIsolatesStaffDerivesAllStatusesFiltersByStatusAndSearchAndOrdersDeterministically()
            throws Exception {
        User anaActive = saveUser("Ana Souza", "ana.souza@patients.test", UserRole.PARTICIPANT);
        User brunoPending = createInvitedUser("Bruno Lima", "bruno.lima@patients.test", NOW.plusSeconds(3600));
        User carlaExpired = createInvitedUser("Carla Dias", "carla.dias@patients.test", NOW.minusSeconds(60));
        User daviArchived = createInvitedUser("Davi Melo", "davi.melo@patients.test", null);
        jdbc.update("UPDATE users SET archived_at = ? WHERE id = ?", Timestamp.from(NOW.minusSeconds(300)),
                daviArchived.getId());
        User evaDeactivated = saveUser("Eva Costa", "eva.costa@patients.test", UserRole.PARTICIPANT);
        jdbc.update("UPDATE users SET active = false WHERE id = ?", evaDeactivated.getId());

        Long secondStudyId = studyRepository.save(new Study("Segundo Estudo", "Outro estudo",
                researcher.getId(), LocalDate.of(2027, 2, 1), LocalDate.of(2027, 11, 30), 10)).getId();
        jdbc.update("UPDATE studies SET status = 'EXECUTION' WHERE id = ?", secondStudyId);

        Long anaCand1 = insertCandidate(studyId, anaActive, "ELIGIBLE", false);
        insertConsent(anaCand1, "GRANTED", true);
        Long anaPart1 = insertParticipant(studyId, anaCand1, "ACTIVE");
        Long anaCandCancelled = insertCandidate(secondStudyId, anaActive, "PENDING", true);
        insertCandidate(studyId, carlaExpired, "PENDING", false);

        mockMvc.perform(get(PATIENTS_URL).header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[*].name").value(contains(
                        "Ana Souza", "Bruno Lima", "Carla Dias", "Davi Melo", "Eva Costa")))
                .andExpect(jsonPath("$[0].accountStatus").value("ACTIVE"))
                .andExpect(jsonPath("$[0].hasActiveParticipation").value(true))
                .andExpect(jsonPath("$[0].activationExpiresAt").doesNotExist())
                .andExpect(jsonPath("$[0].archivedAt").doesNotExist())
                .andExpect(jsonPath("$[0].studies", hasSize(2)))
                .andExpect(jsonPath("$[0].studies[0].studyId").value(studyId))
                .andExpect(jsonPath("$[0].studies[0].candidateId").value(anaCand1))
                .andExpect(jsonPath("$[0].studies[0].candidateStatus").value("INCLUDED"))
                .andExpect(jsonPath("$[0].studies[0].participantId").value(anaPart1))
                .andExpect(jsonPath("$[0].studies[0].participationStatus").value("ACTIVE"))
                .andExpect(jsonPath("$[0].studies[1].studyId").value(secondStudyId))
                .andExpect(jsonPath("$[0].studies[1].candidateId").value(anaCandCancelled))
                .andExpect(jsonPath("$[0].studies[1].candidateStatus").value("CANCELLED"))
                .andExpect(jsonPath("$[0].studies[1].participantId").doesNotExist())
                .andExpect(jsonPath("$[1].accountStatus").value("PENDING_ACTIVATION"))
                .andExpect(jsonPath("$[1].activationExpiresAt").value(NOW.plusSeconds(3600).toString()))
                .andExpect(jsonPath("$[2].accountStatus").value("EXPIRED"))
                .andExpect(jsonPath("$[2].activationExpiresAt").value(NOW.minusSeconds(60).toString()))
                .andExpect(jsonPath("$[2].studies[0].candidateStatus").value("INVITED"))
                .andExpect(jsonPath("$[3].accountStatus").value("ARCHIVED"))
                .andExpect(jsonPath("$[3].archivedAt").value(NOW.minusSeconds(300).toString()))
                .andExpect(jsonPath("$[3].activationExpiresAt").doesNotExist())
                .andExpect(jsonPath("$[4].accountStatus").value("DEACTIVATED"))
                .andExpect(jsonPath("$[4].archivedAt").doesNotExist());

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "EXPIRED")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(carlaExpired.getId()));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("search", "BRUNO.LIMA@")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(brunoPending.getId()));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("search", "x".repeat(121))
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_PATIENT_SEARCH"));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "UNKNOWN")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/users").header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.role == 'PARTICIPANT')]").isEmpty());
    }

    @Test
    void deactivateBlocksActiveParticipationSucceedsAfterRf16WithdrawalBlocksLoginAndPreservesHistory()
            throws Exception {
        User ana = saveUser("Ana Retirada", "ana.retirada@patients.test", UserRole.PARTICIPANT);
        Long candId = insertCandidate(studyId, ana, "ELIGIBLE", false);
        insertConsent(candId, "GRANTED", true);
        Long partId = insertParticipant(studyId, candId, "ACTIVE");

        deactivate(ana.getId(), coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("PATIENT_HAS_ACTIVE_PARTICIPATION"));

        mockMvc.perform(post("/api/studies/{studyId}/participants/{participantId}/withdrawal", studyId, partId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Retirada prévia via RF16\"}"))
                .andExpect(status().isOk());

        deactivate(ana.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(ana.getId()))
                .andExpect(jsonPath("$.accountStatus").value("DEACTIVATED"))
                .andExpect(jsonPath("$.hasActiveParticipation").value(false))
                .andExpect(jsonPath("$.archivedAt").doesNotExist())
                .andExpect(jsonPath("$.studies[0].candidateId").value(candId))
                .andExpect(jsonPath("$.studies[0].participantId").value(partId))
                .andExpect(jsonPath("$.studies[0].participationStatus").value("WITHDRAWN"));

        deactivate(ana.getId(), coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PATIENT_ALREADY_DEACTIVATED"));

        login(ana.getEmail(), PASSWORD)
                .andExpect(status().isUnauthorized());

        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE id = ?", Integer.class, ana.getId()));
        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM candidates WHERE id = ?", Integer.class, candId));
        assertEquals(1, jdbc.queryForObject("SELECT COUNT(*) FROM participants WHERE id = ?", Integer.class, partId));
    }

    @Test
    void archiveExpiredBlocksOldCodeAllowsReissueAndReregistrationAndSupportsTransitionToDeactivated()
            throws Exception {
        String registerBody = mockMvc.perform(post("/api/studies/{studyId}/candidates", studyId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Bruno Expirado",
                                "age", 34,
                                "email", "bruno.expirado@patients.test",
                                "phone", "(83) 99999-1111"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long candidateId = objectMapper.readTree(registerBody).path("id").asLong();
        String firstCode = objectMapper.readTree(registerBody).path("activation").path("activationCode").asText();
        Long userId = jdbc.queryForObject("SELECT user_id FROM candidates WHERE id = ?", Long.class, candidateId);

        when(patientClock.instant()).thenReturn(NOW);
        archiveExpired(userId, coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PATIENT_NOT_EXPIRED"));

        jdbc.update("UPDATE candidate_activation_invites SET created_at = ?, expires_at = ? WHERE user_id = ?",
                Timestamp.from(NOW.minusSeconds(7200)), Timestamp.from(NOW.minusSeconds(10)), userId);

        archiveExpired(userId, coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(userId))
                .andExpect(jsonPath("$.accountStatus").value("ARCHIVED"))
                .andExpect(jsonPath("$.archivedAt").value(NOW.toString()))
                .andExpect(jsonPath("$.activationExpiresAt").doesNotExist())
                .andExpect(jsonPath("$.studies[0].candidateId").value(candidateId));

        assertFalse(inviteRepository.existsById(userId));

        archiveExpired(userId, coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PATIENT_NOT_EXPIRED"));

        mockMvc.perform(post("/api/auth/activation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "bruno.expirado@patients.test",
                                "activationCode", firstCode))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ACTIVATION_INVALID"));

        String reissueBody = mockMvc.perform(post("/api/studies/{studyId}/candidates/{candidateId}/activation-code",
                        studyId, candidateId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String newCode = objectMapper.readTree(reissueBody).path("activationCode").asText();

        assertNull(jdbc.queryForObject("SELECT archived_at FROM users WHERE id = ?", Timestamp.class, userId));
        mockMvc.perform(get(PATIENTS_URL)
                        .param("search", "bruno.expirado")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].accountStatus").value("PENDING_ACTIVATION"))
                .andExpect(jsonPath("$[0].archivedAt").doesNotExist())
                .andExpect(jsonPath("$[0].activationExpiresAt").isString());

        mockMvc.perform(post("/api/auth/activation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "bruno.expirado@patients.test",
                                "activationCode", newCode))))
                .andExpect(status().isOk());

        User secondExpired = createInvitedUser("Ciro Arquivado", "ciro.arq@patients.test", NOW.minusSeconds(30));
        archiveExpired(secondExpired.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("ARCHIVED"));
        deactivate(secondExpired.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("DEACTIVATED"))
                .andExpect(jsonPath("$.archivedAt").doesNotExist());
        assertNull(jdbc.queryForObject(
                "SELECT archived_at FROM users WHERE id = ?", Timestamp.class, secondExpired.getId()));

        User thirdArchived = createInvitedUser("Dora Recadastro", "dora.recad@patients.test", NOW.minusSeconds(30));
        archiveExpired(thirdArchived.getId(), coordinatorToken).andExpect(status().isOk());
        String reregisterBody = mockMvc.perform(post("/api/studies/{studyId}/candidates", studyId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Dora Recadastro",
                                "age", 29,
                                "email", "dora.recad@patients.test",
                                "phone", "(83) 99999-2222"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.activation.activationCode").isString())
                .andReturn().getResponse().getContentAsString();
        String reregisterCode = objectMapper.readTree(reregisterBody)
                .path("activation").path("activationCode").asText();
        assertNull(jdbc.queryForObject(
                "SELECT archived_at FROM users WHERE id = ?", Timestamp.class, thirdArchived.getId()));

        deactivate(thirdArchived.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("DEACTIVATED"));
        assertFalse(inviteRepository.existsById(thirdArchived.getId()));
        mockMvc.perform(post("/api/auth/activation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "dora.recad@patients.test",
                                "activationCode", reregisterCode))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ACTIVATION_INVALID"));
    }

    @Test
    void enforcesPermissionsNotFoundForStaffConcurrencyAndSwaggerExposure() throws Exception {
        User participant = saveUser("Paciente Acesso", "pac.acesso@patients.test", UserRole.PARTICIPANT);
        String participantToken = tokenFor(participant.getEmail());

        mockMvc.perform(get(PATIENTS_URL)).andExpect(status().isUnauthorized());
        mockMvc.perform(post(DEACTIVATE_URL, participant.getId())).andExpect(status().isUnauthorized());
        mockMvc.perform(post(ARCHIVE_EXPIRED_URL, participant.getId())).andExpect(status().isUnauthorized());

        for (String forbiddenToken : new String[] {adminToken, researcherToken, participantToken}) {
            mockMvc.perform(get(PATIENTS_URL).header(HttpHeaders.AUTHORIZATION, bearer(forbiddenToken)))
                    .andExpect(status().isForbidden());
            deactivate(participant.getId(), forbiddenToken).andExpect(status().isForbidden());
            archiveExpired(participant.getId(), forbiddenToken).andExpect(status().isForbidden());
        }

        deactivate(researcher.getId(), coordinatorToken).andExpect(status().isNotFound());
        archiveExpired(admin.getId(), coordinatorToken).andExpect(status().isNotFound());
        deactivate(participant.getId() + 9999L, coordinatorToken).andExpect(status().isNotFound());
        archiveExpired(participant.getId() + 9999L, coordinatorToken).andExpect(status().isNotFound());

        List<Integer> deactivateStatuses = runTwoConcurrentCalls(
                () -> deactivate(participant.getId(), coordinatorToken).andReturn().getResponse().getStatus(),
                () -> deactivate(participant.getId(), coordinatorToken).andReturn().getResponse().getStatus());
        assertEquals(1L, deactivateStatuses.stream().filter(code -> code == 200).count());
        assertEquals(1L, deactivateStatuses.stream().filter(code -> code == 409).count());

        User expired = createInvitedUser("Concorrente Exp", "conc.exp@patients.test", NOW.minusSeconds(60));
        List<Integer> archiveStatuses = runTwoConcurrentCalls(
                () -> archiveExpired(expired.getId(), coordinatorToken).andReturn().getResponse().getStatus(),
                () -> archiveExpired(expired.getId(), coordinatorToken).andReturn().getResponse().getStatus());
        assertEquals(1L, archiveStatuses.stream().filter(code -> code == 200).count());
        assertEquals(1L, archiveStatuses.stream().filter(code -> code == 409).count());

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/patients'].get").exists())
                .andExpect(jsonPath("$.paths['/api/patients/{userId}/deactivate'].post").exists())
                .andExpect(jsonPath("$.paths['/api/patients/{userId}/archive-expired'].post").exists());
    }

    private ResultActions deactivate(Long userId, String token) throws Exception {
        return mockMvc.perform(post(DEACTIVATE_URL, userId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private ResultActions archiveExpired(Long userId, String token) throws Exception {
        return mockMvc.perform(post(ARCHIVE_EXPIRED_URL, userId)
                .header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private User createInvitedUser(String name, String email, Instant inviteExpiresAt) {
        User user = userRepository.saveAndFlush(
                User.invitedParticipant(name, email.toLowerCase(Locale.ROOT), "{bcrypt}$2a$10$inutilizavel"));
        if (inviteExpiresAt != null) {
            String uniqueHash = String.format("%064x", user.getId());
            jdbc.update("INSERT INTO candidate_activation_invites (user_id, code_hash, created_at, expires_at) "
                    + "VALUES (?, ?, ?, ?)",
                    user.getId(), uniqueHash, Timestamp.from(inviteExpiresAt.minusSeconds(7200)),
                    Timestamp.from(inviteExpiresAt));
        }
        return user;
    }

    private Long insertCandidate(Long targetStudyId, User account, String eligibilityStatus, boolean cancelled) {
        return jdbc.queryForObject(
                "INSERT INTO candidates (study_id, name, name_key, age, eligibility_status, email, phone, user_id, "
                        + "cancellation_reason, cancelled_at, cancelled_by_user_id) "
                        + "VALUES (?, ?, ?, 30, ?, ?, '(83) 99999-0000', ?, ?, ?, ?) RETURNING id",
                Long.class,
                targetStudyId,
                account.getName(),
                account.getName().toLowerCase(Locale.ROOT),
                eligibilityStatus,
                account.getEmail(),
                account.getId(),
                cancelled ? "Cancelada no teste" : null,
                cancelled ? Timestamp.from(NOW.minusSeconds(1000)) : null,
                cancelled ? coordinator.getId() : null);
    }

    private void insertConsent(Long candidateId, String status, boolean locked) {
        jdbc.update("INSERT INTO simulated_consents (candidate_id, status, recorded_at, locked_after_inclusion) "
                + "VALUES (?, ?, ?, ?)",
                candidateId, status, Timestamp.from(NOW.minusSeconds(1000)), locked);
    }

    private Long insertParticipant(Long targetStudyId, Long candidateId, String status) {
        return jdbc.queryForObject(
                "INSERT INTO participants (study_id, candidate_id, included_by, included_at, status) "
                        + "VALUES (?, ?, ?, ?, ?) RETURNING id",
                Long.class, targetStudyId, candidateId, coordinator.getId(),
                Timestamp.from(NOW.minusSeconds(500)), status);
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
}
