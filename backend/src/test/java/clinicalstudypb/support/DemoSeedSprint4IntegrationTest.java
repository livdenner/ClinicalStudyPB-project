package clinicalstudypb.support;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/**
 * Executa as cinco cargas de demonstração em PostgreSQL real e confere os cenários da Sprint 4
 * (T34.1): visita pronta para confirmar ou reagendar, visita já confirmada, pedido de
 * reagendamento pendente (RF19), retirada voluntária pendente (RF20), conta nunca ativada com
 * convite expirado (gestão de pacientes) e o reflexo no painel (RF21). Confere também a repetição
 * sem duplicar dados, que as ações da aplicação aceitam o estado criado e que rodar de novo não as
 * desfaz.
 *
 * @author Júlia Pamplona
 * @since 2026-12-08
 * @version 0.0.1
 */
class DemoSeedSprint4IntegrationTest extends IntegrationTestSupport {

    private static final Path[] PREVIOUS_SEEDS = {
        Path.of("dev", "seed_demo_users.sql"),
        Path.of("dev", "seed_demo_studies.sql"),
        Path.of("dev", "seed_demo_recruitment.sql"),
        Path.of("dev", "seed_demo_followup.sql"),
    };
    private static final Path SPRINT4_SEED = Path.of("dev", "seed_demo_sprint4.sql");
    private static final String DEMO_PASSWORD = "Demo@Clinical2026";
    private static final String COORDINATOR_EMAIL = "coordenador@clinicalstudypb.test";
    private static final String PARTICIPANT_EMAIL = "participante@clinicalstudypb.test";
    private static final String RESCHEDULE_EMAIL = "reagendamento@clinicalstudypb.test";
    private static final String WITHDRAWAL_EMAIL = "retirada@clinicalstudypb.test";
    private static final String EXPIRED_EMAIL = "expirado@clinicalstudypb.test";
    private static final String FOLLOWUP_STUDY = "Controle glicêmico no diabetes tipo 2";

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void rodarDuasVezesNaoDuplicaEAcrescentaSoOsCenariosDaSprint4() throws IOException {
        runPreviousSeeds();
        Map<String, Object> before = counts();

        run(SPRINT4_SEED);
        Map<String, Object> first = counts();
        runPreviousSeeds();
        run(SPRINT4_SEED);

        assertEquals(first, counts());
        assertEquals(3L, delta(before, first, "users"));
        assertEquals(3L, delta(before, first, "candidates"));
        assertEquals(2L, delta(before, first, "participants"));
        assertEquals(3L, delta(before, first, "scheduledVisits"));
        assertEquals(1L, delta(before, first, "confirmedVisits"));
        assertEquals(1L, delta(before, first, "rescheduleRequests"));
        assertEquals(1L, delta(before, first, "withdrawalRequests"));
        assertEquals(1L, delta(before, first, "invites"));
        assertEquals(0L, delta(before, first, "withdrawn"));
    }

    @Test
    void participanteDemoVeUmaVisitaProntaParaConfirmarEOutraJaConfirmada() throws Exception {
        runAllSeeds();

        JsonNode upcoming = meVisits(PARTICIPANT_EMAIL).get("upcoming");

        assertEquals(2, upcoming.size());
        JsonNode ready = upcoming.get(0);
        JsonNode confirmed = upcoming.get(1);
        assertEquals("Acompanhamento de 3 meses", ready.get("plannedVisitName").asText());
        // Campos nulos podem ser omitidos na resposta: path() trata ausente e null igualmente.
        assertTrue(ready.path("presenceConfirmedAt").isMissingNode() || ready.path("presenceConfirmedAt").isNull());
        assertTrue(ready.path("rescheduleRequest").isMissingNode() || ready.path("rescheduleRequest").isNull());
        assertEquals("Acompanhamento de 6 meses", confirmed.get("plannedVisitName").asText());
        assertFalse(confirmed.path("presenceConfirmedAt").asText().isEmpty());

        // A visita pronta aceita a confirmação pelo aplicativo.
        mockMvc.perform(authorized(post("/api/me/visits/" + ready.get("id").asLong() + "/confirmation"),
                        PARTICIPANT_EMAIL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.presenceConfirmedAt").isNotEmpty());
    }

    @Test
    void pedidoDeReagendamentoPendenteApareceNoAppENaWebEPodeSerAceito() throws Exception {
        runAllSeeds();
        long studyId = studyId();

        JsonNode upcoming = meVisits(RESCHEDULE_EMAIL).get("upcoming");
        assertEquals(1, upcoming.size());
        JsonNode request = upcoming.get(0).get("rescheduleRequest");
        assertEquals("PENDING", request.get("status").asText());
        assertEquals("2027-01-12T18:00:00Z", request.get("suggestedScheduledAt").asText());

        JsonNode pending = read(mockMvc.perform(authorized(
                        get("/api/studies/" + studyId + "/reschedule-requests").param("status", "PENDING"),
                        COORDINATOR_EMAIL))
                .andExpect(status().isOk()));
        assertEquals(1, pending.size());
        long requestId = pending.get(0).get("id").asLong();

        mockMvc.perform(authorized(post("/api/studies/" + studyId + "/reschedule-requests/" + requestId
                        + "/decision"), COORDINATOR_EMAIL)
                        .header(HttpHeaders.IF_MATCH, "\"0\"")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"ACCEPTED\",\"newScheduledAt\":\"2027-01-12T15:00:00-03:00\"}"))
                .andExpect(status().isOk());

        // Rodar a carga de novo não recria o pedido já decidido.
        run(SPRINT4_SEED);
        assertEquals(0, jdbc.queryForObject(
                "SELECT COUNT(*) FROM visit_reschedule_requests WHERE status = 'PENDING'", Integer.class));
    }

    @Test
    void retiradaPendenteApareceNoAppENaWebEEfetivadaCancelaAVisitaFutura() throws Exception {
        runAllSeeds();
        long studyId = studyId();

        JsonNode studies = read(mockMvc.perform(authorized(get("/api/me/studies"), WITHDRAWAL_EMAIL))
                .andExpect(status().isOk()));
        assertEquals(1, studies.size());
        assertEquals("PENDING", studies.get(0).get("withdrawalRequest").get("status").asText());
        long participantId = studies.get(0).get("participantId").asLong();

        JsonNode requests = read(mockMvc.perform(authorized(
                        get("/api/studies/" + studyId + "/withdrawal-requests"), COORDINATOR_EMAIL))
                .andExpect(status().isOk()));
        assertEquals(1, requests.size());
        assertEquals("PENDING", requests.get(0).get("status").asText());
        assertEquals(participantId, requests.get(0).get("participantId").asLong());

        mockMvc.perform(authorized(post("/api/studies/" + studyId + "/participants/" + participantId
                        + "/withdrawal"), COORDINATOR_EMAIL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Retirada voluntária solicitada pelo participante\"}"))
                .andExpect(status().isOk());

        assertEquals("COMPLETED", jdbc.queryForObject(
                "SELECT status FROM withdrawal_requests WHERE participant_id = ?", String.class, participantId));
        assertEquals(0, jdbc.queryForObject(
                "SELECT COUNT(*) FROM scheduled_visits WHERE participant_id = ? AND status = 'SCHEDULED'",
                Integer.class, participantId));

        // Rodar a carga de novo não reabre a solicitação nem reativa a participação.
        run(SPRINT4_SEED);
        assertEquals(1, jdbc.queryForObject(
                "SELECT COUNT(*) FROM withdrawal_requests WHERE participant_id = ?", Integer.class, participantId));
        assertEquals("WITHDRAWN", jdbc.queryForObject(
                "SELECT status FROM participants WHERE id = ?", String.class, participantId));
    }

    @Test
    void contaNuncaAtivadaComConviteExpiradoPodeSerArquivadaENaoVolta() throws Exception {
        runAllSeeds();

        JsonNode expired = read(mockMvc.perform(authorized(
                        get("/api/patients").param("status", "EXPIRED").param("search", "Sebastião"),
                        COORDINATOR_EMAIL))
                .andExpect(status().isOk()));
        assertEquals(1, expired.size());
        assertEquals(EXPIRED_EMAIL, expired.get(0).get("email").asText());
        long userId = expired.get(0).get("userId").asLong();
        login(EXPIRED_EMAIL, DEMO_PASSWORD).andExpect(status().isUnauthorized());

        mockMvc.perform(authorized(post("/api/patients/" + userId + "/archive-expired"), COORDINATOR_EMAIL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("ARCHIVED"));

        run(SPRINT4_SEED);
        assertNotNull(jdbc.queryForObject("SELECT archived_at FROM users WHERE id = ?", Object.class, userId));
        mockMvc.perform(authorized(get("/api/patients").param("status", "EXPIRED").param("search", "Sebastião"),
                        COORDINATOR_EMAIL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void painelDoEstudoReflete2ParticipantesE3VisitasPendentesAMais() throws Exception {
        runPreviousSeeds();
        long studyId = studyId();
        JsonNode before = studyMetrics(studyId);

        run(SPRINT4_SEED);
        JsonNode after = studyMetrics(studyId);

        assertEquals(2, after.at("/participants/active").asInt() - before.at("/participants/active").asInt());
        assertEquals(3, after.at("/visits/pending").asInt() - before.at("/visits/pending").asInt());
        assertEquals(before.at("/visits/overduePending").asInt(), after.at("/visits/overduePending").asInt());
    }

    @Test
    void semOAcompanhamentoFalhaSemGravarCenarios() throws IOException {
        for (int i = 0; i < 3; i++) {
            run(PREVIOUS_SEEDS[i]);
        }

        DataAccessException error = assertThrows(DataAccessException.class, () -> run(SPRINT4_SEED));

        String message = error.getMostSpecificCause().getMessage();
        assertTrue(message.contains("seed_demo_followup.sql"), message);
        assertNull(jdbc.queryForObject("SELECT MAX(id) FROM users WHERE email = ?", Long.class, RESCHEDULE_EMAIL));
    }

    private JsonNode meVisits(String email) throws Exception {
        return read(mockMvc.perform(authorized(get("/api/me/visits"), email)).andExpect(status().isOk()));
    }

    private JsonNode studyMetrics(long studyId) throws Exception {
        JsonNode dashboard = read(mockMvc.perform(authorized(
                        get("/api/monitoring/dashboard").param("studyId", String.valueOf(studyId)), COORDINATOR_EMAIL))
                .andExpect(status().isOk()));
        return dashboard.get("studies").get(0);
    }

    private MockHttpServletRequestBuilder authorized(MockHttpServletRequestBuilder request, String email)
            throws Exception {
        return request.header(HttpHeaders.AUTHORIZATION, bearer(token(email)));
    }

    private String token(String email) throws Exception {
        return read(login(email, DEMO_PASSWORD).andExpect(status().isOk())).get("accessToken").asText();
    }

    private JsonNode read(ResultActions result) throws Exception {
        return objectMapper.readTree(result.andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }

    private long studyId() {
        return jdbc.queryForObject("SELECT id FROM studies WHERE title = ?", Long.class, FOLLOWUP_STUDY);
    }

    private void runAllSeeds() throws IOException {
        runPreviousSeeds();
        run(SPRINT4_SEED);
    }

    private void runPreviousSeeds() throws IOException {
        for (Path seed : PREVIOUS_SEEDS) {
            run(seed);
        }
    }

    /** Executa o arquivo inteiro de uma vez, como o {@code psql -f} da stack de demonstração. */
    private void run(Path script) throws IOException {
        jdbc.execute(Files.readString(script, StandardCharsets.UTF_8));
    }

    private static long delta(Map<String, Object> before, Map<String, Object> after, String key) {
        return ((Number) after.get(key)).longValue() - ((Number) before.get(key)).longValue();
    }

    private Map<String, Object> counts() {
        return jdbc.queryForMap("""
                SELECT (SELECT COUNT(*) FROM users) AS users,
                       (SELECT COUNT(*) FROM candidates) AS candidates,
                       (SELECT COUNT(*) FROM candidate_activation_invites) AS invites,
                       (SELECT COUNT(*) FROM eligibility_answers) AS answers,
                       (SELECT COUNT(*) FROM simulated_consents) AS consents,
                       (SELECT COUNT(*) FROM participants) AS participants,
                       (SELECT COUNT(*) FROM participants WHERE status = 'WITHDRAWN') AS withdrawn,
                       (SELECT COUNT(*) FROM scheduled_visits) AS "scheduledVisits",
                       (SELECT COUNT(*) FROM scheduled_visits WHERE presence_confirmed_at IS NOT NULL)
                           AS "confirmedVisits",
                       (SELECT COUNT(*) FROM visit_reschedule_requests) AS "rescheduleRequests",
                       (SELECT COUNT(*) FROM withdrawal_requests) AS "withdrawalRequests"
                """);
    }
}
