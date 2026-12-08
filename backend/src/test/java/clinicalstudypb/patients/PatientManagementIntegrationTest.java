package clinicalstudypb.patients;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.candidates.infrastructure.CandidateActivationInviteRepository;
import clinicalstudypb.patients.domain.PatientAccountStatus;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.support.IntegrationTestSupport;
import clinicalstudypb.users.domain.User;
import clinicalstudypb.users.domain.UserRole;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumMap;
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
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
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
 * {@code archivedAt}, concorrência, isolamento frente a {@code /api/users} e Swagger UI. Ampliado na
 * T32.3 com cada filtro de situação isolado, busca textual (parcial, sem curingas e sem equipe),
 * invalidação de convites na desativação, bloqueio por participação ativa em qualquer estudo,
 * limites do arquivamento e ausência de efeitos colaterais em chamadas proibidas.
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

    @ParameterizedTest
    @EnumSource(PatientAccountStatus.class)
    void statusFilterReturnsOnlyTheAccountInTheRequestedDerivedStatus(PatientAccountStatus status) throws Exception {
        Map<PatientAccountStatus, User> accountsByStatus = createOneAccountPerStatus();

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", status.name())
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(accountsByStatus.get(status).getId()))
                .andExpect(jsonPath("$[0].accountStatus").value(status.name()));

        User other = accountsByStatus.get(status == PatientAccountStatus.ACTIVE
                ? PatientAccountStatus.DEACTIVATED
                : PatientAccountStatus.ACTIVE);
        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", status.name())
                        .param("search", other.getEmail())
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", status.name())
                        .param("search", accountsByStatus.get(status).getName().toUpperCase(Locale.ROOT))
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(accountsByStatus.get(status).getId()));
    }

    @Test
    void searchMatchesPartialNameOrEmailCaseInsensitivelyTreatsWildcardsLiterallyAndIgnoresStaff()
            throws Exception {
        User ana = saveUser("Ana Souza", "ana.souza@patients.test", UserRole.PARTICIPANT);
        User joao = saveUser("Joao Pedro", "joao_pedro@patients.test", UserRole.PARTICIPANT);
        User rodrigo = saveUser("Rodrigo Pires", "rodrigo.pires@patients.test", UserRole.PARTICIPANT);

        assertSearchReturns("sOuZa", ana);
        assertSearchReturns("RODRIGO.PI", rodrigo);
        assertSearchReturns("o_p", joao);
        assertSearchReturns("PATIENTS.TEST", ana, joao, rodrigo);
        assertSearchReturns("   ", ana, joao, rodrigo);
        assertSearchReturns("%");
        assertSearchReturns("Coordenadora");
        assertSearchReturns("patients.res@test.local");
        assertSearchReturns("inexistente");
        assertSearchReturns("x".repeat(120));
    }

    @Test
    void deactivatePendingAccountInvalidatesValidInviteBlocksActivationAndLoginAndKeepsHistory() throws Exception {
        String registerBody = mockMvc.perform(post("/api/studies/{studyId}/candidates", studyId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Paula Pendente",
                                "age", 41,
                                "email", "paula.pendente@patients.test",
                                "phone", "(83) 99999-3333"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long candidateId = objectMapper.readTree(registerBody).path("id").asLong();
        String activationCode = objectMapper.readTree(registerBody).path("activation").path("activationCode").asText();
        Long userId = jdbc.queryForObject("SELECT user_id FROM candidates WHERE id = ?", Long.class, candidateId);
        assertTrue(inviteRepository.existsById(userId));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "PENDING_ACTIVATION")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(jsonPath("$[*].userId").value(contains(userId.intValue())));

        deactivate(userId, coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("DEACTIVATED"))
                .andExpect(jsonPath("$.activationExpiresAt").doesNotExist())
                .andExpect(jsonPath("$.studies[0].candidateId").value(candidateId));

        assertFalse(inviteRepository.existsById(userId));
        mockMvc.perform(post("/api/auth/activation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "paula.pendente@patients.test",
                                "activationCode", activationCode))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ACTIVATION_INVALID"));
        login("paula.pendente@patients.test", PASSWORD).andExpect(status().isUnauthorized());

        archiveExpired(userId, coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PATIENT_NOT_EXPIRED"));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "DEACTIVATED")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(userId))
                .andExpect(jsonPath("$[0].studies", hasSize(1)))
                .andExpect(jsonPath("$[0].studies[0].candidateId").value(candidateId))
                .andExpect(jsonPath("$[0].studies[0].studyId").value(studyId));
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM candidates WHERE id = ? AND user_id = ?", Integer.class, candidateId, userId));
    }

    @Test
    void deactivateIsBlockedByActiveParticipationInAnyStudyWithoutChangingAccountOrHistory() throws Exception {
        User ana = saveUser("Ana Dois Estudos", "ana.dois@patients.test", UserRole.PARTICIPANT);
        Long secondStudyId = studyRepository.save(new Study("Estudo Encerrado", "Participação retirada",
                researcher.getId(), LocalDate.of(2027, 2, 1), LocalDate.of(2027, 11, 30), 10)).getId();
        jdbc.update("UPDATE studies SET status = 'EXECUTION' WHERE id = ?", secondStudyId);
        Long withdrawnCand = insertCandidate(secondStudyId, ana, "ELIGIBLE", false);
        insertConsent(withdrawnCand, "GRANTED", true);
        Long withdrawnPart = insertParticipant(secondStudyId, withdrawnCand, "WITHDRAWN");
        Long activeCand = insertCandidate(studyId, ana, "ELIGIBLE", false);
        insertConsent(activeCand, "GRANTED", true);
        Long activePart = insertParticipant(studyId, activeCand, "ACTIVE");

        deactivate(ana.getId(), coordinatorToken)
                .andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("PATIENT_HAS_ACTIVE_PARTICIPATION"));

        assertTrue(jdbc.queryForObject("SELECT active FROM users WHERE id = ?", Boolean.class, ana.getId()));
        login(ana.getEmail(), PASSWORD).andExpect(status().isOk());
        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "ACTIVE")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].hasActiveParticipation").value(true))
                .andExpect(jsonPath("$[0].studies", hasSize(2)))
                .andExpect(jsonPath("$[*].studies[*].participantId").value(contains(
                        activePart.intValue(), withdrawnPart.intValue())));
        assertEquals(2, jdbc.queryForObject(
                "SELECT COUNT(*) FROM participants WHERE id IN (?, ?)", Integer.class, activePart, withdrawnPart));
        assertEquals(2, jdbc.queryForObject(
                "SELECT COUNT(*) FROM simulated_consents WHERE candidate_id IN (?, ?)",
                Integer.class, activeCand, withdrawnCand));
    }

    @Test
    void archiveExpiredAcceptsOnlyNeverActivatedAccountsWhoseInviteExpiredOrIsMissing() throws Exception {
        User activated = saveUser("Alice Ativada", "alice.ativada@patients.test", UserRole.PARTICIPANT);
        User deactivatedAccount = saveUser("Beto Desativado", "beto.desativado@patients.test", UserRole.PARTICIPANT);
        jdbc.update("UPDATE users SET active = false WHERE id = ?", deactivatedAccount.getId());
        User validInvite = createInvitedUser("Caio Convite", "caio.convite@patients.test", NOW.plusSeconds(1));
        User expiresNow = createInvitedUser("Dani Limite", "dani.limite@patients.test", NOW);
        User withoutInvite = createInvitedUser("Enzo Sem Convite", "enzo.semconvite@patients.test", null);

        for (User notExpired : List.of(activated, deactivatedAccount, validInvite)) {
            archiveExpired(notExpired.getId(), coordinatorToken)
                    .andExpect(status().isConflict())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.code").value("PATIENT_NOT_EXPIRED"));
            assertNull(jdbc.queryForObject(
                    "SELECT archived_at FROM users WHERE id = ?", Timestamp.class, notExpired.getId()));
        }
        assertTrue(inviteRepository.existsById(validInvite.getId()));
        login(activated.getEmail(), PASSWORD).andExpect(status().isOk());

        archiveExpired(expiresNow.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("ARCHIVED"))
                .andExpect(jsonPath("$.archivedAt").value(NOW.toString()));
        archiveExpired(withoutInvite.getId(), coordinatorToken)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("ARCHIVED"));
        assertFalse(inviteRepository.existsById(expiresNow.getId()));

        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "ARCHIVED")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].userId").value(contains(
                        expiresNow.getId().intValue(), withoutInvite.getId().intValue())));
        mockMvc.perform(get(PATIENTS_URL)
                        .param("status", "PENDING_ACTIVATION")
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].userId").value(contains(validInvite.getId().intValue())));
    }

    @Test
    void forbiddenRolesCannotListDeactivateOrArchiveAndLeaveAccountsUnchanged() throws Exception {
        User active = saveUser("Fabio Ativo", "fabio.ativo@patients.test", UserRole.PARTICIPANT);
        User expired = createInvitedUser("Gabi Expirada", "gabi.expirada@patients.test", NOW.minusSeconds(60));
        String participantToken = tokenFor(active.getEmail());

        for (String forbiddenToken : new String[] {adminToken, researcherToken, participantToken}) {
            mockMvc.perform(get(PATIENTS_URL)
                            .param("status", "ACTIVE")
                            .header(HttpHeaders.AUTHORIZATION, bearer(forbiddenToken)))
                    .andExpect(status().isForbidden());
            deactivate(active.getId(), forbiddenToken).andExpect(status().isForbidden());
            deactivate(expired.getId(), forbiddenToken).andExpect(status().isForbidden());
            archiveExpired(expired.getId(), forbiddenToken).andExpect(status().isForbidden());
        }

        assertTrue(jdbc.queryForObject("SELECT active FROM users WHERE id = ?", Boolean.class, active.getId()));
        assertNull(jdbc.queryForObject("SELECT archived_at FROM users WHERE id = ?", Timestamp.class, expired.getId()));
        assertTrue(inviteRepository.existsById(expired.getId()));
        mockMvc.perform(get(PATIENTS_URL).header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].accountStatus").value(contains("ACTIVE", "EXPIRED")));
    }

    private Map<PatientAccountStatus, User> createOneAccountPerStatus() {
        User active = saveUser("Ana Ativa", "ana.ativa@patients.test", UserRole.PARTICIPANT);
        User pending = createInvitedUser("Bruno Pendente", "bruno.pendente@patients.test", NOW.plusSeconds(3600));
        User expired = createInvitedUser("Carla Expirada", "carla.expirada@patients.test", NOW.minusSeconds(60));
        User archived = createInvitedUser("Davi Arquivado", "davi.arquivado@patients.test", null);
        jdbc.update("UPDATE users SET archived_at = ? WHERE id = ?", Timestamp.from(NOW.minusSeconds(300)),
                archived.getId());
        User deactivated = saveUser("Eva Desativada", "eva.desativada@patients.test", UserRole.PARTICIPANT);
        jdbc.update("UPDATE users SET active = false WHERE id = ?", deactivated.getId());
        Map<PatientAccountStatus, User> accounts = new EnumMap<>(PatientAccountStatus.class);
        accounts.put(PatientAccountStatus.ACTIVE, active);
        accounts.put(PatientAccountStatus.PENDING_ACTIVATION, pending);
        accounts.put(PatientAccountStatus.EXPIRED, expired);
        accounts.put(PatientAccountStatus.ARCHIVED, archived);
        accounts.put(PatientAccountStatus.DEACTIVATED, deactivated);
        return accounts;
    }

    private void assertSearchReturns(String search, User... expected) throws Exception {
        ResultActions result = mockMvc.perform(get(PATIENTS_URL)
                        .param("search", search)
                        .header(HttpHeaders.AUTHORIZATION, bearer(coordinatorToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(expected.length)));
        if (expected.length > 0) {
            Integer[] expectedIds = Arrays.stream(expected).map(user -> user.getId().intValue())
                    .toArray(Integer[]::new);
            result.andExpect(jsonPath("$[*].userId").value(contains(expectedIds)));
        }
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
        if ("WITHDRAWN".equals(status)) {
            // ck_participants_withdrawal_fields (V13) exige os dados da retirada do RF16.
            return jdbc.queryForObject(
                    "INSERT INTO participants (study_id, candidate_id, included_by, included_at, status, "
                            + "withdrawal_reason, withdrawn_at, withdrawn_by_user_id, "
                            + "withdrawal_cancelled_visit_count) "
                            + "VALUES (?, ?, ?, ?, 'WITHDRAWN', ?, ?, ?, 0) RETURNING id",
                    Long.class, targetStudyId, candidateId, coordinator.getId(),
                    Timestamp.from(NOW.minusSeconds(500)), "Retirada voluntária",
                    Timestamp.from(NOW.minusSeconds(100)), coordinator.getId());
        }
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
