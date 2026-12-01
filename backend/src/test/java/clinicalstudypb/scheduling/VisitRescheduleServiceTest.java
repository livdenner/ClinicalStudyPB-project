package clinicalstudypb.scheduling;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import clinicalstudypb.participants.application.ParticipantSchedulingLookup;
import clinicalstudypb.participants.application.ParticipantSchedulingView;
import clinicalstudypb.scheduling.application.RescheduleDecisionResult;
import clinicalstudypb.scheduling.application.VisitRescheduleRequestResult;
import clinicalstudypb.scheduling.application.VisitRescheduleService;
import clinicalstudypb.scheduling.application.VisitRescheduleService.ConfirmedVisit;
import clinicalstudypb.scheduling.domain.InvalidScheduledVisitException;
import clinicalstudypb.scheduling.domain.RescheduleRequestDecision;
import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.ScheduledVisitStatus;
import clinicalstudypb.scheduling.domain.SchedulingConflictException;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import clinicalstudypb.scheduling.infrastructure.RescheduleRequestScope;
import clinicalstudypb.scheduling.infrastructure.ScheduledVisitRepository;
import clinicalstudypb.scheduling.infrastructure.VisitRescheduleRequestRepository;
import clinicalstudypb.shared.CurrentActor;
import clinicalstudypb.shared.ResourceNotFoundException;
import clinicalstudypb.studies.application.StudyService;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.studies.domain.StudyStatus;
import clinicalstudypb.visits.application.PlannedVisitLookup;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Verifica regras unitárias, fronteiras de data no fuso America/Fortaleza, ordem global de locks,
 * tradução de índices únicos, ordenação e decisões de {@link VisitRescheduleService} (RF19, T28.3).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@ExtendWith(MockitoExtension.class)
class VisitRescheduleServiceTest {

    private static final Instant NOW = Instant.parse("2027-03-01T12:00:00.123456789Z");
    private static final Instant STORED_NOW = Instant.parse("2027-03-01T12:00:00.123456Z");
    private static final Instant FUTURE_VISIT = Instant.parse("2027-03-10T15:00:00Z");
    private static final Instant NEW_VISIT_TIME = Instant.parse("2027-03-18T17:00:00.987654321Z");
    private static final Instant STORED_NEW_VISIT = Instant.parse("2027-03-18T17:00:00.987654Z");

    @Mock
    private ScheduledVisitRepository scheduledVisitRepository;
    @Mock
    private VisitRescheduleRequestRepository rescheduleRequestRepository;
    @Mock
    private StudyService studyService;
    @Mock
    private ParticipantSchedulingLookup participantSchedulingLookup;
    @Mock
    private PlannedVisitLookup plannedVisitLookup;
    @Mock
    private CurrentActor currentActor;

    private VisitRescheduleService service;

    @BeforeEach
    void setUp() {
        service = new VisitRescheduleService(
                scheduledVisitRepository,
                rescheduleRequestRepository,
                studyService,
                participantSchedulingLookup,
                plannedVisitLookup,
                currentActor,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void confirmPresenceLocksInOrderPersistsOnceAndIsIdempotentOnRepeat() {
        ScheduledVisit visit = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        VisitRescheduleRequest latest = rescheduleRequest(70L, 40L, RescheduleRequestStatus.PENDING, STORED_NOW, 0L);
        prepareParticipantVisitLocks(StudyStatus.EXECUTION, false, visit);
        when(scheduledVisitRepository.saveAndFlush(visit)).thenReturn(visit);
        when(rescheduleRequestRepository.findFirstByScheduledVisitIdOrderByCreatedAtDescIdDesc(40L))
                .thenReturn(Optional.of(latest));

        ConfirmedVisit first = service.confirmPresence(10L, 20L, 40L);

        InOrder order = inOrder(studyService, participantSchedulingLookup, scheduledVisitRepository);
        order.verify(studyService).lockForScheduling(10L);
        order.verify(participantSchedulingLookup).lockForScheduling(10L, 20L);
        order.verify(scheduledVisitRepository).findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L);
        order.verify(scheduledVisitRepository).saveAndFlush(visit);
        assertEquals(STORED_NOW, first.visit().getPresenceConfirmedAt());
        assertSame(latest, first.latestRescheduleRequest());

        ConfirmedVisit second = service.confirmPresence(10L, 20L, 40L);
        assertEquals(STORED_NOW, second.visit().getPresenceConfirmedAt());
        verify(scheduledVisitRepository, org.mockito.Mockito.times(1)).saveAndFlush(visit);
    }

    @Test
    void confirmPresenceThrowsNotFoundWhenLockedVisitDisappears() {
        when(studyService.lockForScheduling(10L)).thenReturn(studyInStatus(StudyStatus.EXECUTION));
        when(participantSchedulingLookup.lockForScheduling(10L, 20L)).thenReturn(activeParticipant());
        when(scheduledVisitRepository.findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.confirmPresence(10L, 20L, 40L));
    }

    @ParameterizedTest
    @EnumSource(value = StudyStatus.class, names = {"CLOSED", "CANCELLED"})
    void confirmPresenceRejectsReadOnlyStudies(StudyStatus readOnlyStatus) {
        prepareParticipantVisitLocks(readOnlyStatus, false,
                scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED));

        SchedulingConflictException conflict = assertThrows(SchedulingConflictException.class,
                () -> service.confirmPresence(10L, 20L, 40L));
        assertEquals("STUDY_READ_ONLY", conflict.getCode());
        verify(scheduledVisitRepository, never()).saveAndFlush(any());
    }

    @Test
    void confirmPresenceRejectsWithdrawnParticipantFinalVisitAndNonFutureVisit() {
        prepareParticipantVisitLocks(StudyStatus.EXECUTION, true,
                scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED));
        SchedulingConflictException withdrawn = assertThrows(SchedulingConflictException.class,
                () -> service.confirmPresence(10L, 20L, 40L));
        assertEquals("PARTICIPANT_WITHDRAWN", withdrawn.getCode());

        prepareParticipantVisitLocks(StudyStatus.EXECUTION, false,
                scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.DONE));
        SchedulingConflictException finalized = assertThrows(SchedulingConflictException.class,
                () -> service.confirmPresence(10L, 20L, 40L));
        assertEquals("VISIT_OUTCOME_FINAL", finalized.getCode());

        prepareParticipantVisitLocks(StudyStatus.EXECUTION, false,
                scheduledVisit(40L, STORED_NOW, ScheduledVisitStatus.SCHEDULED));
        SchedulingConflictException exactNow = assertThrows(SchedulingConflictException.class,
                () -> service.confirmPresence(10L, 20L, 40L));
        assertEquals("VISIT_NOT_FUTURE", exactNow.getCode());
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   ", "\t\n"})
    void validateReasonRejectsBlankBeforeAnyLock(String invalidReason) {
        InvalidScheduledVisitException error = assertThrows(InvalidScheduledVisitException.class,
                () -> service.createRequest(10L, 20L, 40L, invalidReason, null));
        assertEquals("RESCHEDULE_REASON_REQUIRED", error.getCode());
        verifyNoInteractions(studyService, participantSchedulingLookup, scheduledVisitRepository,
                rescheduleRequestRepository);
    }

    @Test
    void validateReasonAcceptsExactFiveHundredAndRejectsLonger() {
        String exact500 = "r".repeat(500);
        assertEquals(exact500, service.validateReason("  " + exact500 + "  "));

        InvalidScheduledVisitException tooLong = assertThrows(InvalidScheduledVisitException.class,
                () -> service.validateReason("r".repeat(501)));
        assertEquals("INVALID_RESCHEDULE_REASON", tooLong.getCode());
    }

    @Test
    void createRequestEnforcesFortalezaTimezonePeriodBoundariesAndExactFutureCheck() {
        ScheduledVisit visit = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        prepareParticipantVisitLocks(StudyStatus.EXECUTION, false, visit);

        InvalidScheduledVisitException atNow = assertThrows(InvalidScheduledVisitException.class,
                () -> service.createRequest(10L, 20L, 40L, "Motivo", STORED_NOW));
        assertEquals("VISIT_DATE_NOT_FUTURE", atNow.getCode());

        // 2027-01-01T02:59:59Z equivale a 2026-12-31 23:59:59 em America/Fortaleza (antes de startDate=2027-01-01)
        Study year2028Study = new Study("Estudo 2028", "Obj", 1L,
                LocalDate.of(2028, 1, 1), LocalDate.of(2028, 12, 31), 5);
        ReflectionTestUtils.setField(year2028Study, "id", 10L);
        ReflectionTestUtils.setField(year2028Study, "status", StudyStatus.EXECUTION);
        when(studyService.lockForScheduling(10L)).thenReturn(year2028Study);
        InvalidScheduledVisitException beforeFortalezaStart = assertThrows(InvalidScheduledVisitException.class,
                () -> service.createRequest(10L, 20L, 40L, "Motivo", Instant.parse("2028-01-01T02:59:59Z")));
        assertEquals("VISIT_DATE_OUTSIDE_STUDY_PERIOD", beforeFortalezaStart.getCode());

        // 2028-01-01T02:59:59Z equivale a 2027-12-31 23:59:59 em America/Fortaleza (dentro de 2027)
        when(studyService.lockForScheduling(10L)).thenReturn(studyInStatus(StudyStatus.EXECUTION));
        when(rescheduleRequestRepository.existsByScheduledVisitIdAndStatus(40L, RescheduleRequestStatus.PENDING))
                .thenReturn(false);
        when(currentActor.userId()).thenReturn(99L);
        when(rescheduleRequestRepository.saveAndFlush(any(VisitRescheduleRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        VisitRescheduleRequest acceptedEdge = service.createRequest(
                10L, 20L, 40L, "  Motivo  ", Instant.parse("2028-01-01T02:59:59Z"));
        assertEquals("Motivo", acceptedEdge.getReason());
        assertEquals(Instant.parse("2028-01-01T02:59:59Z"), acceptedEdge.getSuggestedScheduledAt());
    }

    @Test
    void createRequestTranslatesUniqueIndexViolationAndRethrowsUnrelatedIntegrityError() {
        ScheduledVisit visit = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        prepareParticipantVisitLocks(StudyStatus.EXECUTION, false, visit);
        when(rescheduleRequestRepository.existsByScheduledVisitIdAndStatus(40L, RescheduleRequestStatus.PENDING))
                .thenReturn(false);
        when(currentActor.userId()).thenReturn(99L);

        ConstraintViolationException constraintViolation = new ConstraintViolationException(
                "dup", new SQLException("dup"), "ux_visit_reschedule_request_pending");
        when(rescheduleRequestRepository.saveAndFlush(any(VisitRescheduleRequest.class)))
                .thenThrow(new DataIntegrityViolationException("dup", constraintViolation));
        SchedulingConflictException byConstraint = assertThrows(SchedulingConflictException.class,
                () -> service.createRequest(10L, 20L, 40L, "Motivo", null));
        assertEquals("RESCHEDULE_REQUEST_ALREADY_PENDING", byConstraint.getCode());

        when(rescheduleRequestRepository.saveAndFlush(any(VisitRescheduleRequest.class)))
                .thenThrow(new DataIntegrityViolationException(
                        "duplicate key violates \"ux_visit_reschedule_request_pending\""));
        SchedulingConflictException byMessage = assertThrows(SchedulingConflictException.class,
                () -> service.createRequest(10L, 20L, 40L, "Motivo", null));
        assertEquals("RESCHEDULE_REQUEST_ALREADY_PENDING", byMessage.getCode());

        DataIntegrityViolationException unrelated = new DataIntegrityViolationException("fk_other");
        when(rescheduleRequestRepository.saveAndFlush(any(VisitRescheduleRequest.class))).thenThrow(unrelated);
        assertSame(unrelated, assertThrows(DataIntegrityViolationException.class,
                () -> service.createRequest(10L, 20L, 40L, "Motivo", null)));
    }

    @ParameterizedTest
    @ValueSource(longs = {0L, -1L})
    void listByStudyRejectsNonPositiveParticipantId(long invalidParticipantId) {
        InvalidScheduledVisitException error = assertThrows(InvalidScheduledVisitException.class,
                () -> service.listByStudy(10L, null, invalidParticipantId));
        assertEquals("INVALID_PARTICIPANT_ID", error.getCode());
        verifyNoInteractions(studyService, participantSchedulingLookup, rescheduleRequestRepository);
    }

    @Test
    void listByStudySupportsAllFilterCombinationsTieBreaksByIdAndHandlesMissingMetadata() {
        when(rescheduleRequestRepository.findByStudyId(10L)).thenReturn(List.of());
        assertTrue(service.listByStudy(10L, null, null).isEmpty());
        verify(studyService).getStudy(10L);
        verify(participantSchedulingLookup, never()).findNamesByStudy(10L);

        VisitRescheduleRequest pendingHigh = rescheduleRequest(12L, 40L, RescheduleRequestStatus.PENDING,
                STORED_NOW, 0L);
        VisitRescheduleRequest pendingLow = rescheduleRequest(11L, 40L, RescheduleRequestStatus.PENDING,
                STORED_NOW, 0L);
        VisitRescheduleRequest doneLow = rescheduleRequest(21L, 41L, RescheduleRequestStatus.ACCEPTED,
                STORED_NOW, 1L);
        VisitRescheduleRequest doneHigh = rescheduleRequest(22L, 99L, RescheduleRequestStatus.DECLINED,
                STORED_NOW, 1L);
        ScheduledVisit visit40 = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        when(rescheduleRequestRepository.findByStudyId(10L))
                .thenReturn(List.of(doneLow, pendingHigh, doneHigh, pendingLow));
        when(participantSchedulingLookup.findNamesByStudy(10L)).thenReturn(Map.of(20L, "Ana"));
        when(plannedVisitLookup.findNamesByStudy(10L)).thenReturn(Map.of(30L, "Inicial"));
        when(scheduledVisitRepository.findByIdIn(Set.of(40L, 41L, 99L))).thenReturn(List.of(visit40));

        List<VisitRescheduleRequestResult> results = service.listByStudy(10L, null, null);
        assertEquals(List.of(11L, 12L, 22L, 21L),
                results.stream().map(r -> r.request().getId()).toList());
        assertEquals("Inicial", results.get(0).plannedVisitName());
        assertNull(results.get(2).plannedVisitId());
        assertEquals("", results.get(2).plannedVisitName());
        assertNull(results.get(2).originalScheduledAt());

        when(rescheduleRequestRepository.findByStudyIdAndStatus(10L, RescheduleRequestStatus.PENDING))
                .thenReturn(List.of());
        assertTrue(service.listByStudy(10L, RescheduleRequestStatus.PENDING, null).isEmpty());

        when(rescheduleRequestRepository.findByStudyIdAndParticipantId(10L, 20L)).thenReturn(List.of());
        assertTrue(service.listByStudy(10L, null, 20L).isEmpty());
        verify(participantSchedulingLookup).getForScheduling(10L, 20L);

        when(rescheduleRequestRepository.findByStudyIdAndParticipantIdAndStatus(
                10L, 20L, RescheduleRequestStatus.DECLINED)).thenReturn(List.of());
        assertTrue(service.listByStudy(10L, RescheduleRequestStatus.DECLINED, 20L).isEmpty());
    }

    @Test
    void decideValidatesInputPayloadBeforeAcquiringAnyLock() {
        InvalidScheduledVisitException nullDecision = assertThrows(InvalidScheduledVisitException.class,
                () -> service.decide(10L, 70L, 0L, null, NEW_VISIT_TIME, null));
        assertEquals("INVALID_RESCHEDULE_DECISION", nullDecision.getCode());

        InvalidScheduledVisitException longNote = assertThrows(InvalidScheduledVisitException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED,
                        NEW_VISIT_TIME, "n".repeat(501)));
        assertEquals("INVALID_RESCHEDULE_DECISION_NOTE", longNote.getCode());

        InvalidScheduledVisitException acceptWithoutDate = assertThrows(InvalidScheduledVisitException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED, null, null));
        assertEquals("RESCHEDULE_NEW_DATE_REQUIRED", acceptWithoutDate.getCode());

        InvalidScheduledVisitException declineWithDate = assertThrows(InvalidScheduledVisitException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.DECLINED,
                        NEW_VISIT_TIME, "Motivo"));
        assertEquals("RESCHEDULE_NEW_DATE_NOT_ALLOWED", declineWithDate.getCode());

        InvalidScheduledVisitException declineWithoutNote = assertThrows(InvalidScheduledVisitException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.DECLINED, null, "   "));
        assertEquals("RESCHEDULE_DECISION_NOTE_REQUIRED", declineWithoutNote.getCode());

        verifyNoInteractions(studyService, participantSchedulingLookup, scheduledVisitRepository,
                rescheduleRequestRepository);
    }

    @Test
    void decideThrowsNotFoundWhenScopeVisitOrRequestMissing() {
        when(studyService.lockForScheduling(10L)).thenReturn(studyInStatus(StudyStatus.EXECUTION));
        when(rescheduleRequestRepository.findScopeByIdAndStudyId(70L, 10L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.decide(
                10L, 70L, 0L, RescheduleRequestDecision.DECLINED, null, "Motivo"));

        when(rescheduleRequestRepository.findScopeByIdAndStudyId(70L, 10L))
                .thenReturn(Optional.of(new RescheduleRequestScope(20L, 40L)));
        when(participantSchedulingLookup.lockForScheduling(10L, 20L)).thenReturn(activeParticipant());
        when(scheduledVisitRepository.findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L))
                .thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.decide(
                10L, 70L, 0L, RescheduleRequestDecision.DECLINED, null, "Motivo"));

        when(scheduledVisitRepository.findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L))
                .thenReturn(Optional.of(scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED)));
        when(rescheduleRequestRepository.findByIdAndStudyIdForUpdate(70L, 10L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.decide(
                10L, 70L, 0L, RescheduleRequestDecision.DECLINED, null, "Motivo"));
    }

    @Test
    void decideRejectsVersionMismatchReadOnlyPlanningAcceptWithdrawnNonPendingAndFinalVisit() {
        ScheduledVisit visit = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        VisitRescheduleRequest pending = rescheduleRequest(70L, 40L, RescheduleRequestStatus.PENDING, STORED_NOW, 2L);
        prepareDecideLocks(StudyStatus.EXECUTION, false, visit, pending);

        SchedulingConflictException stale = assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 1L, RescheduleRequestDecision.DECLINED, null, "Motivo"));
        assertEquals("VERSION_MISMATCH", stale.getCode());

        SchedulingConflictException nullVersion = assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, null, RescheduleRequestDecision.DECLINED, null, "Motivo"));
        assertEquals("VERSION_MISMATCH", nullVersion.getCode());

        prepareDecideLocks(StudyStatus.CLOSED, false, visit, pending);
        assertEquals("STUDY_READ_ONLY", assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 2L, RescheduleRequestDecision.DECLINED, null, "Motivo")).getCode());

        prepareDecideLocks(StudyStatus.PLANNING, false, visit, pending);
        assertEquals("STUDY_STATUS_DOES_NOT_ALLOW_SCHEDULING", assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 2L, RescheduleRequestDecision.ACCEPTED,
                        NEW_VISIT_TIME, null)).getCode());

        prepareDecideLocks(StudyStatus.EXECUTION, true, visit, pending);
        assertEquals("PARTICIPANT_WITHDRAWN", assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 2L, RescheduleRequestDecision.DECLINED, null, "Motivo")).getCode());

        VisitRescheduleRequest alreadyDeclined = rescheduleRequest(
                70L, 40L, RescheduleRequestStatus.DECLINED, STORED_NOW, 2L);
        prepareDecideLocks(StudyStatus.EXECUTION, false, visit, alreadyDeclined);
        assertEquals("RESCHEDULE_REQUEST_NOT_PENDING", assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 2L, RescheduleRequestDecision.DECLINED, null, "Motivo")).getCode());

        ScheduledVisit doneVisit = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.DONE);
        prepareDecideLocks(StudyStatus.EXECUTION, false, doneVisit, pending);
        assertEquals("VISIT_OUTCOME_FINAL", assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 2L, RescheduleRequestDecision.DECLINED, null, "Motivo")).getCode());
    }

    @Test
    void decideAcceptedLocksInOrderCreatesNewVisitAndHandlesActiveVisitConflicts() {
        ScheduledVisit original = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        VisitRescheduleRequest pending = rescheduleRequest(70L, 40L, RescheduleRequestStatus.PENDING, STORED_NOW, 0L);
        prepareDecideLocks(StudyStatus.RECRUITMENT, false, original, pending);
        when(plannedVisitLookup.findNameByStudyAndId(10L, 30L)).thenReturn(Optional.of("Inicial"));
        when(currentActor.userId()).thenReturn(8L);
        when(scheduledVisitRepository.existsByParticipantIdAndPlannedVisitIdAndStatusInAndIdNot(
                eq(20L), eq(30L), any(), eq(40L))).thenReturn(true);

        SchedulingConflictException existingActive = assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED, NEW_VISIT_TIME, null));
        assertEquals("VISIT_ALREADY_SCHEDULED", existingActive.getCode());

        when(scheduledVisitRepository.existsByParticipantIdAndPlannedVisitIdAndStatusInAndIdNot(
                eq(20L), eq(30L), any(), eq(40L))).thenReturn(false);
        when(scheduledVisitRepository.saveAndFlush(any(ScheduledVisit.class))).thenAnswer(invocation -> {
            ScheduledVisit arg = invocation.getArgument(0);
            if (arg == original) {
                return original;
            }
            ReflectionTestUtils.setField(arg, "id", 99L);
            return arg;
        });
        when(rescheduleRequestRepository.saveAndFlush(pending)).thenReturn(pending);

        RescheduleDecisionResult accepted = service.decide(
                10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED, NEW_VISIT_TIME, "  Aprovado  ");

        InOrder order = inOrder(studyService, participantSchedulingLookup,
                scheduledVisitRepository, rescheduleRequestRepository);
        order.verify(studyService).lockForScheduling(10L);
        order.verify(rescheduleRequestRepository).findScopeByIdAndStudyId(70L, 10L);
        order.verify(participantSchedulingLookup).lockForScheduling(10L, 20L);
        order.verify(scheduledVisitRepository).findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L);
        order.verify(rescheduleRequestRepository).findByIdAndStudyIdForUpdate(70L, 10L);
        assertEquals(RescheduleRequestStatus.ACCEPTED, accepted.request().request().getStatus());
        assertEquals("Aprovado", accepted.request().request().getDecisionNote());
        assertEquals(99L, accepted.newVisit().visit().getId());
        assertEquals(STORED_NEW_VISIT, accepted.newVisit().visit().getScheduledAt());
        assertNull(accepted.newVisit().visit().getPresenceConfirmedAt());
        assertEquals(ScheduledVisitStatus.CANCELLED, accepted.originalVisit().visit().getStatus());
        assertEquals(VisitRescheduleService.ACCEPTED_RESCHEDULE_OUTCOME_NOTE,
                accepted.originalVisit().visit().getOutcomeNote());
    }

    @Test
    void decideAcceptedTranslatesActiveVisitUniqueConstraintAndRethrowsUnrelated() {
        ScheduledVisit original = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        VisitRescheduleRequest pending = rescheduleRequest(70L, 40L, RescheduleRequestStatus.PENDING, STORED_NOW, 0L);
        prepareDecideLocks(StudyStatus.EXECUTION, false, original, pending);
        when(plannedVisitLookup.findNameByStudyAndId(10L, 30L)).thenReturn(Optional.of("Inicial"));
        when(currentActor.userId()).thenReturn(8L);
        when(scheduledVisitRepository.existsByParticipantIdAndPlannedVisitIdAndStatusInAndIdNot(
                eq(20L), eq(30L), any(), eq(40L))).thenReturn(false);

        ConstraintViolationException activeIndex = new ConstraintViolationException(
                "dup", new SQLException("dup"), "ux_scheduled_visit_active");
        when(scheduledVisitRepository.saveAndFlush(any(ScheduledVisit.class))).thenAnswer(invocation -> {
            ScheduledVisit arg = invocation.getArgument(0);
            if (arg == original) {
                return original;
            }
            throw new DataIntegrityViolationException("dup", activeIndex);
        });
        SchedulingConflictException translated = assertThrows(SchedulingConflictException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED, NEW_VISIT_TIME, null));
        assertEquals("VISIT_ALREADY_SCHEDULED", translated.getCode());

        ScheduledVisit original2 = scheduledVisit(40L, FUTURE_VISIT, ScheduledVisitStatus.SCHEDULED);
        VisitRescheduleRequest pending2 = rescheduleRequest(70L, 40L, RescheduleRequestStatus.PENDING, STORED_NOW, 0L);
        prepareDecideLocks(StudyStatus.EXECUTION, false, original2, pending2);
        DataIntegrityViolationException unrelated = new DataIntegrityViolationException("other_constraint");
        when(scheduledVisitRepository.saveAndFlush(any(ScheduledVisit.class))).thenAnswer(invocation -> {
            ScheduledVisit arg = invocation.getArgument(0);
            if (arg == original2) {
                return original2;
            }
            throw unrelated;
        });
        assertSame(unrelated, assertThrows(DataIntegrityViolationException.class,
                () -> service.decide(10L, 70L, 0L, RescheduleRequestDecision.ACCEPTED, NEW_VISIT_TIME, null)));
    }

    @Test
    void findLatestByVisitIdsSkipsEmptyAndKeepsMostRecentPerVisit() {
        assertTrue(service.findLatestByVisitIds(List.of()).isEmpty());
        verifyNoInteractions(rescheduleRequestRepository);

        VisitRescheduleRequest newer = rescheduleRequest(8L, 40L, RescheduleRequestStatus.PENDING,
                STORED_NOW.plusSeconds(60), 0L);
        VisitRescheduleRequest older = rescheduleRequest(7L, 40L, RescheduleRequestStatus.DECLINED,
                STORED_NOW, 1L);
        when(rescheduleRequestRepository.findByScheduledVisitIdInOrderByCreatedAtDescIdDesc(List.of(40L)))
                .thenReturn(List.of(newer, older));

        Map<Long, VisitRescheduleRequest> latest = service.findLatestByVisitIds(List.of(40L));
        assertEquals(1, latest.size());
        assertSame(newer, latest.get(40L));
    }

    private void prepareParticipantVisitLocks(StudyStatus status, boolean withdrawn, ScheduledVisit visit) {
        when(studyService.lockForScheduling(10L)).thenReturn(studyInStatus(status));
        when(participantSchedulingLookup.lockForScheduling(10L, 20L))
                .thenReturn(new ParticipantSchedulingView(20L, 10L, "Ana", withdrawn));
        when(scheduledVisitRepository.findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L))
                .thenReturn(Optional.of(visit));
    }

    private void prepareDecideLocks(StudyStatus status, boolean withdrawn,
                                    ScheduledVisit visit, VisitRescheduleRequest request) {
        when(studyService.lockForScheduling(10L)).thenReturn(studyInStatus(status));
        when(rescheduleRequestRepository.findScopeByIdAndStudyId(70L, 10L))
                .thenReturn(Optional.of(new RescheduleRequestScope(20L, 40L)));
        when(participantSchedulingLookup.lockForScheduling(10L, 20L))
                .thenReturn(new ParticipantSchedulingView(20L, 10L, "Ana", withdrawn));
        when(scheduledVisitRepository.findByIdAndStudyIdAndParticipantIdForUpdate(40L, 10L, 20L))
                .thenReturn(Optional.of(visit));
        when(rescheduleRequestRepository.findByIdAndStudyIdForUpdate(70L, 10L))
                .thenReturn(Optional.of(request));
    }

    private static ParticipantSchedulingView activeParticipant() {
        return new ParticipantSchedulingView(20L, 10L, "Ana", false);
    }

    private static Study studyInStatus(StudyStatus status) {
        Study study = new Study("Estudo", "Objetivo", 1L,
                LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 5);
        ReflectionTestUtils.setField(study, "id", 10L);
        ReflectionTestUtils.setField(study, "status", status);
        return study;
    }

    private static ScheduledVisit scheduledVisit(Long id, Instant scheduledAt, ScheduledVisitStatus status) {
        ScheduledVisit visit = new ScheduledVisit(10L, 20L, 30L, scheduledAt, 8L, STORED_NOW.minusSeconds(3600));
        ReflectionTestUtils.setField(visit, "id", id);
        ReflectionTestUtils.setField(visit, "version", 0L);
        if (status != ScheduledVisitStatus.SCHEDULED) {
            visit.registerOutcome(status, 8L, STORED_NOW, "Final");
        }
        return visit;
    }

    private static VisitRescheduleRequest rescheduleRequest(Long id, Long visitId, RescheduleRequestStatus status,
                                                            Instant createdAt, Long version) {
        VisitRescheduleRequest request = new VisitRescheduleRequest(
                10L, 20L, visitId, "Motivo", null, 99L, createdAt);
        ReflectionTestUtils.setField(request, "id", id);
        ReflectionTestUtils.setField(request, "status", status);
        ReflectionTestUtils.setField(request, "version", version);
        return request;
    }
}
