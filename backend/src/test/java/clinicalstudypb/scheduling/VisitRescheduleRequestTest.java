package clinicalstudypb.scheduling;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import clinicalstudypb.scheduling.domain.InvalidScheduledVisitException;
import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.SchedulingConflictException;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Comprova as transições de estado e invariantes de domínio da entidade {@link VisitRescheduleRequest}.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
class VisitRescheduleRequestTest {

    private static final Instant CREATED_AT = Instant.parse("2027-03-01T12:00:00Z");
    private static final Instant SUGGESTED_AT = Instant.parse("2027-03-17T17:00:00Z");
    private static final Instant DECIDED_AT = Instant.parse("2027-03-02T14:00:00Z");
    private static final Instant NEW_VISIT_AT = Instant.parse("2027-03-18T17:00:00Z");

    @Test
    void acceptTransitionsPendingRequestAndBlocksSecondDecision() {
        VisitRescheduleRequest request = pendingRequest();

        assertEquals(RescheduleRequestStatus.PENDING, request.getStatus());
        assertEquals(2L, request.getStudyId());
        assertEquals(3L, request.getParticipantId());
        assertEquals(4L, request.getScheduledVisitId());
        assertEquals("Exame fora da cidade", request.getReason());
        assertEquals(SUGGESTED_AT, request.getSuggestedScheduledAt());
        assertEquals(50L, request.getRequestedByUserId());
        assertEquals(CREATED_AT, request.getCreatedAt());
        assertNull(request.getDecidedByUserId());
        assertNull(request.getDecidedAt());

        request.accept(9L, DECIDED_AT, "Nova data alinhada", 77L, NEW_VISIT_AT);

        assertEquals(RescheduleRequestStatus.ACCEPTED, request.getStatus());
        assertEquals(9L, request.getDecidedByUserId());
        assertEquals(DECIDED_AT, request.getDecidedAt());
        assertEquals("Nova data alinhada", request.getDecisionNote());
        assertEquals(77L, request.getNewScheduledVisitId());
        assertEquals(NEW_VISIT_AT, request.getNewScheduledAt());

        SchedulingConflictException secondAccept = assertThrows(SchedulingConflictException.class,
                () -> request.accept(10L, DECIDED_AT.plusSeconds(60), null, 88L, NEW_VISIT_AT));
        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", secondAccept.getCode());

        SchedulingConflictException declineAfterAccept = assertThrows(SchedulingConflictException.class,
                () -> request.decline(10L, DECIDED_AT.plusSeconds(60), "Recusa tardia"));
        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", declineAfterAccept.getCode());
    }

    @Test
    void declineRequiresNonBlankNoteTransitionsPendingRequestAndBlocksRepeatedDecision() {
        VisitRescheduleRequest request = pendingRequest();

        request.decline(9L, DECIDED_AT, "Protocolo fechado");

        assertEquals(RescheduleRequestStatus.DECLINED, request.getStatus());
        assertEquals(9L, request.getDecidedByUserId());
        assertEquals(DECIDED_AT, request.getDecidedAt());
        assertEquals("Protocolo fechado", request.getDecisionNote());
        assertNull(request.getNewScheduledVisitId());
        assertNull(request.getNewScheduledAt());

        SchedulingConflictException secondDecision = assertThrows(SchedulingConflictException.class,
                () -> request.decline(10L, DECIDED_AT.plusSeconds(60), "Outra recusa"));
        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", secondDecision.getCode());
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   ", "\t\n"})
    void declineRejectsMissingOrBlankJustification(String invalidNote) {
        VisitRescheduleRequest request = pendingRequest();

        InvalidScheduledVisitException error = assertThrows(InvalidScheduledVisitException.class,
                () -> request.decline(9L, DECIDED_AT, invalidNote));

        assertEquals("RESCHEDULE_DECISION_NOTE_REQUIRED", error.getCode());
        assertEquals(RescheduleRequestStatus.PENDING, request.getStatus());
        assertNull(request.getDecidedByUserId());
    }

    @Test
    void cancelledRequestRejectsAcceptAndDecline() {
        VisitRescheduleRequest request = pendingRequest();
        ReflectionTestUtils.setField(request, "status", RescheduleRequestStatus.CANCELLED);

        SchedulingConflictException onAccept = assertThrows(SchedulingConflictException.class,
                () -> request.accept(9L, DECIDED_AT, null, 77L, NEW_VISIT_AT));
        SchedulingConflictException onDecline = assertThrows(SchedulingConflictException.class,
                () -> request.decline(9L, DECIDED_AT, "Justificativa"));

        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", onAccept.getCode());
        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", onDecline.getCode());
    }

    private static VisitRescheduleRequest pendingRequest() {
        return new VisitRescheduleRequest(2L, 3L, 4L, "Exame fora da cidade", SUGGESTED_AT, 50L, CREATED_AT);
    }
}
