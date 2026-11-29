package clinicalstudypb.participants;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import clinicalstudypb.participants.api.WithdrawalRequestController;
import clinicalstudypb.participants.application.WithdrawalRequestResult;
import clinicalstudypb.participants.application.WithdrawalRequestService;
import clinicalstudypb.participants.domain.InvalidWithdrawalException;
import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import clinicalstudypb.shared.ResourceNotFoundException;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Verifica a camada HTTP, serialização JSON e mapeamento de erros da listagem de solicitações
 * de retirada voluntária pela equipe (RF20, T29.3).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@WebMvcTest(WithdrawalRequestController.class)
@AutoConfigureMockMvc(addFilters = false)
class WithdrawalRequestControllerTest {

    private static final String PATH = "/api/studies/{studyId}/withdrawal-requests";
    private static final Instant REQUESTED_AT = Instant.parse("2026-11-26T12:30:00Z");
    private static final Instant RESOLVED_AT = Instant.parse("2026-11-27T15:20:00Z");

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WithdrawalRequestService service;

    @Test
    void listSerializesPendingWithoutNullFieldsAndResolvedWithResolutionMetadata() throws Exception {
        WithdrawalRequest pending = request(3L, 2L, 5L, WithdrawalRequestStatus.PENDING,
                null, REQUESTED_AT, null, null);
        WithdrawalRequest completed = request(2L, 2L, 4L, WithdrawalRequestStatus.COMPLETED,
                "Indisponibilidade", REQUESTED_AT, 7L, RESOLVED_AT);
        when(service.listByStudy(2L, null, null)).thenReturn(List.of(
                new WithdrawalRequestResult(pending, "Carlos Lima"),
                new WithdrawalRequestResult(completed, "Ana Souza")));

        mockMvc.perform(get(PATH, 2L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(3))
                .andExpect(jsonPath("$[0].studyId").value(2))
                .andExpect(jsonPath("$[0].participantId").value(5))
                .andExpect(jsonPath("$[0].participantName").value("Carlos Lima"))
                .andExpect(jsonPath("$[0].status").value("PENDING"))
                .andExpect(jsonPath("$[0].requestedAt").value("2026-11-26T12:30:00Z"))
                .andExpect(jsonPath("$[0].reason").doesNotExist())
                .andExpect(jsonPath("$[0].resolvedByUserId").doesNotExist())
                .andExpect(jsonPath("$[0].resolvedAt").doesNotExist())
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].participantName").value("Ana Souza"))
                .andExpect(jsonPath("$[1].status").value("COMPLETED"))
                .andExpect(jsonPath("$[1].reason").value("Indisponibilidade"))
                .andExpect(jsonPath("$[1].resolvedByUserId").value(7))
                .andExpect(jsonPath("$[1].resolvedAt").value("2026-11-27T15:20:00Z"));

        verify(service).listByStudy(2L, null, null);
    }

    @Test
    void listForwardsOptionalStatusAndParticipantIdFilters() throws Exception {
        when(service.listByStudy(2L, WithdrawalRequestStatus.CANCELLED, 9L)).thenReturn(List.of());

        mockMvc.perform(get(PATH, 2L)
                        .param("status", "CANCELLED")
                        .param("participantId", "9"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));

        verify(service).listByStudy(2L, WithdrawalRequestStatus.CANCELLED, 9L);
    }

    @Test
    void listRejectsInvalidStatusEnumBeforeCallingService() throws Exception {
        mockMvc.perform(get(PATH, 2L).param("status", "DECLINED"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    void listMapsInvalidParticipantIdAndNotFoundToProblemDetail() throws Exception {
        when(service.listByStudy(2L, null, 0L))
                .thenThrow(new InvalidWithdrawalException("O identificador do participante deve ser positivo."));
        when(service.listByStudy(99L, null, null))
                .thenThrow(new ResourceNotFoundException("Estudo não encontrado: 99"));

        mockMvc.perform(get(PATH, 2L).param("participantId", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("O identificador do participante deve ser positivo."));

        mockMvc.perform(get(PATH, 99L))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Estudo não encontrado: 99"));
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
