package clinicalstudypb.participants;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import clinicalstudypb.me.api.ParticipantWithdrawalRequestViewResponse;
import clinicalstudypb.participants.application.ParticipantService;
import clinicalstudypb.participants.application.ParticipantWithdrawalRequestStudyLifecycle;
import clinicalstudypb.participants.application.WithdrawalRequestResult;
import clinicalstudypb.participants.application.WithdrawalRequestService;
import clinicalstudypb.participants.domain.InvalidWithdrawalException;
import clinicalstudypb.participants.domain.Participant;
import clinicalstudypb.participants.domain.WithdrawalConflictException;
import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import clinicalstudypb.participants.infrastructure.ParticipantRepository;
import clinicalstudypb.participants.infrastructure.WithdrawalRequestRepository;
import clinicalstudypb.shared.CurrentActor;
import clinicalstudypb.shared.ResourceNotFoundException;
import clinicalstudypb.studies.application.StudyService;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.studies.domain.StudyStatus;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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
 * Verifica regras unitárias, ordem de bloqueio, tradução de conflito único e desempate de ordenação
 * das solicitações de retirada voluntária (RF20).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@ExtendWith(MockitoExtension.class)
class WithdrawalRequestServiceTest {

    private static final Instant NOW = Instant.parse("2026-11-28T15:00:00.123456789Z");
    private static final Instant STORED = Instant.parse("2026-11-28T15:00:00.123456Z");

    @Mock
    private WithdrawalRequestRepository withdrawalRequestRepository;
    @Mock
    private ParticipantRepository participantRepository;
    @Mock
    private ParticipantService participantService;
    @Mock
    private StudyService studyService;
    @Mock
    private CurrentActor currentActor;

    private WithdrawalRequestService service;

    @BeforeEach
    void setUp() {
        Clock fixedClock = Clock.fixed(NOW, ZoneOffset.UTC);
        service = new WithdrawalRequestService(
                withdrawalRequestRepository,
                participantRepository,
                participantService,
                studyService,
                currentActor,
                fixedClock);
    }

    @Test
    void requestVoluntaryWithdrawalLocksStudyBeforeParticipantAndTruncatesTimestamp() {
        Study study = studyInStatus(10L, StudyStatus.EXECUTION);
        Participant participant = new Participant(10L, 20L, 30L, STORED);
        ReflectionTestUtils.setField(participant, "id", 5L);
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.of(10L));
        when(studyService.lockForParticipantWithdrawal(10L)).thenReturn(study);
        when(participantRepository.findByIdAndStudyIdForUpdate(5L, 10L)).thenReturn(Optional.of(participant));
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(false);
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        WithdrawalRequest saved = service.requestVoluntaryWithdrawal(5L, "  Motivo voluntário  ");

        InOrder order = inOrder(participantRepository, studyService, withdrawalRequestRepository);
        order.verify(participantRepository).findStudyIdByIdAndAccount(5L, 99L);
        order.verify(studyService).lockForParticipantWithdrawal(10L);
        order.verify(participantRepository).findByIdAndStudyIdForUpdate(5L, 10L);
        order.verify(withdrawalRequestRepository)
                .existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING);
        order.verify(withdrawalRequestRepository).saveAndFlush(any(WithdrawalRequest.class));
        assertEquals("Motivo voluntário", saved.getReason());
        assertEquals(STORED, saved.getRequestedAt());
        assertEquals(WithdrawalRequestStatus.PENDING, saved.getStatus());
        assertNull(saved.getResolvedByUserId());
        assertNull(saved.getResolvedAt());
    }

    @Test
    void requestVoluntaryWithdrawalThrowsNotFoundWhenLockedParticipantDisappears() {
        Study study = studyInStatus(10L, StudyStatus.EXECUTION);
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.of(10L));
        when(studyService.lockForParticipantWithdrawal(10L)).thenReturn(study);
        when(participantRepository.findByIdAndStudyIdForUpdate(5L, 10L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.requestVoluntaryWithdrawal(5L, null));
    }

    @Test
    void requestVoluntaryWithdrawalTranslatesPendingUniqueIndexViolationAndRethrowsOtherIntegrityErrors() {
        Study study = studyInStatus(10L, StudyStatus.EXECUTION);
        Participant participant = new Participant(10L, 20L, 30L, STORED);
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.of(10L));
        when(studyService.lockForParticipantWithdrawal(10L)).thenReturn(study);
        when(participantRepository.findByIdAndStudyIdForUpdate(5L, 10L)).thenReturn(Optional.of(participant));
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(false);

        ConstraintViolationException hibernateViolation = new ConstraintViolationException(
                "duplicate", new SQLException("duplicate key"), "ux_withdrawal_request_pending");
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenThrow(new DataIntegrityViolationException("constraint", hibernateViolation));
        WithdrawalConflictException byConstraint = assertThrows(WithdrawalConflictException.class,
                () -> service.requestVoluntaryWithdrawal(5L, null));
        assertEquals(WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING, byConstraint.getCode());

        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenThrow(new DataIntegrityViolationException(
                        "ERROR: duplicate key value violates unique constraint \"ux_withdrawal_request_pending\""));
        WithdrawalConflictException byMessage = assertThrows(WithdrawalConflictException.class,
                () -> service.requestVoluntaryWithdrawal(5L, null));
        assertEquals(WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING, byMessage.getCode());

        DataIntegrityViolationException unrelated = new DataIntegrityViolationException("fk_other_constraint");
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class))).thenThrow(unrelated);
        DataIntegrityViolationException rethrown = assertThrows(DataIntegrityViolationException.class,
                () -> service.requestVoluntaryWithdrawal(5L, null));
        assertSame(unrelated, rethrown);
    }

    @Test
    void listByStudyTieBreaksEqualRequestedAtById() {
        WithdrawalRequest pendingHighId = request(12L, 10L, 2L, WithdrawalRequestStatus.PENDING, STORED);
        WithdrawalRequest pendingLowId = request(11L, 10L, 1L, WithdrawalRequestStatus.PENDING, STORED);
        WithdrawalRequest doneLowId = request(21L, 10L, 3L, WithdrawalRequestStatus.COMPLETED, STORED);
        WithdrawalRequest doneHighId = request(22L, 10L, 4L, WithdrawalRequestStatus.CANCELLED, STORED);
        when(withdrawalRequestRepository.findByStudyId(10L))
                .thenReturn(List.of(doneLowId, pendingHighId, doneHighId, pendingLowId));
        when(participantService.findNamesByStudy(10L))
                .thenReturn(Map.of(1L, "Ana", 2L, "Bruno", 3L, "Carla", 4L, "Davi"));

        List<WithdrawalRequestResult> results = service.listByStudy(10L, null, null);

        assertEquals(List.of(11L, 12L, 22L, 21L),
                results.stream().map(result -> result.request().getId()).toList());
    }

    @Test
    void findLatestByParticipantIdsHandlesEmptyAndKeepsFirstOrderedRowPerParticipant() {
        assertTrue(service.findLatestByParticipantIds(List.of()).isEmpty());
        verifyNoInteractions(withdrawalRequestRepository);

        WithdrawalRequest newer = request(8L, 10L, 5L, WithdrawalRequestStatus.PENDING, STORED.plusSeconds(60));
        WithdrawalRequest older = request(7L, 10L, 5L, WithdrawalRequestStatus.CANCELLED, STORED);
        when(withdrawalRequestRepository.findByParticipantIdInOrderByRequestedAtDescIdDesc(List.of(5L)))
                .thenReturn(List.of(newer, older));

        Map<Long, WithdrawalRequest> latest = service.findLatestByParticipantIds(List.of(5L));
        assertEquals(1, latest.size());
        assertSame(newer, latest.get(5L));
    }

    @Test
    void lifecycleAdapterDelegatesCancelPendingWithdrawalRequests() {
        ParticipantWithdrawalRequestStudyLifecycle adapter =
                new ParticipantWithdrawalRequestStudyLifecycle(withdrawalRequestRepository);
        adapter.cancelPendingWithdrawalRequests(10L, 77L, STORED);
        verify(withdrawalRequestRepository).cancelPendingByStudy(
                10L, 77L, STORED, WithdrawalRequestStatus.PENDING, WithdrawalRequestStatus.CANCELLED);
    }

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {"", "   ", "\t\n"})
    void requestVoluntaryWithdrawalNormalizesNullOrBlankReasonToNull(String rawReason) {
        prepareActiveStudyAndParticipant(StudyStatus.RECRUITMENT);
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(false);
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        WithdrawalRequest saved = service.requestVoluntaryWithdrawal(5L, rawReason);

        assertNull(saved.getReason());
    }

    @Test
    void requestVoluntaryWithdrawalAcceptsExactFiveHundredCharsAndRejectsLongerBeforeLocking() {
        String exactReason = "a".repeat(500);
        prepareActiveStudyAndParticipant(StudyStatus.PLANNING);
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(false);
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        WithdrawalRequest saved = service.requestVoluntaryWithdrawal(5L, "  " + exactReason + "  ");
        assertEquals(exactReason, saved.getReason());

        assertThrows(InvalidWithdrawalException.class,
                () -> service.requestVoluntaryWithdrawal(5L, "a".repeat(501)));
    }

    @Test
    void requestVoluntaryWithdrawalRejectsMissingOwnershipWithoutLockingStudy() {
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.requestVoluntaryWithdrawal(5L, "Motivo"));
        verifyNoInteractions(studyService, withdrawalRequestRepository);
    }

    @ParameterizedTest
    @EnumSource(value = StudyStatus.class, names = {"PLANNING", "RECRUITMENT", "EXECUTION"})
    void requestVoluntaryWithdrawalAllowsAllWritableStudyStatuses(StudyStatus status) {
        prepareActiveStudyAndParticipant(status);
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(false);
        when(withdrawalRequestRepository.saveAndFlush(any(WithdrawalRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        WithdrawalRequest saved = service.requestVoluntaryWithdrawal(5L, "Motivo");
        assertEquals(WithdrawalRequestStatus.PENDING, saved.getStatus());
    }

    @ParameterizedTest
    @EnumSource(value = StudyStatus.class, names = {"CLOSED", "CANCELLED"})
    void requestVoluntaryWithdrawalRejectsReadOnlyStudyStatuses(StudyStatus status) {
        prepareActiveStudyAndParticipant(status);

        WithdrawalConflictException conflict = assertThrows(WithdrawalConflictException.class,
                () -> service.requestVoluntaryWithdrawal(5L, "Motivo"));

        assertEquals(WithdrawalConflictException.STUDY_READ_ONLY, conflict.getCode());
        verifyNoInteractions(withdrawalRequestRepository);
    }

    @Test
    void requestVoluntaryWithdrawalRejectsAlreadyWithdrawnParticipant() {
        Study study = studyInStatus(10L, StudyStatus.EXECUTION);
        Participant withdrawn = new Participant(10L, 20L, 30L, STORED);
        withdrawn.withdraw("Retirado", STORED, 7L, 0);
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.of(10L));
        when(studyService.lockForParticipantWithdrawal(10L)).thenReturn(study);
        when(participantRepository.findByIdAndStudyIdForUpdate(5L, 10L)).thenReturn(Optional.of(withdrawn));

        WithdrawalConflictException conflict = assertThrows(WithdrawalConflictException.class,
                () -> service.requestVoluntaryWithdrawal(5L, "Motivo"));

        assertEquals(WithdrawalConflictException.PARTICIPANT_ALREADY_WITHDRAWN, conflict.getCode());
        verifyNoInteractions(withdrawalRequestRepository);
    }

    @Test
    void requestVoluntaryWithdrawalRejectsExistingPendingRequest() {
        prepareActiveStudyAndParticipant(StudyStatus.EXECUTION);
        when(withdrawalRequestRepository.existsByParticipantIdAndStatus(5L, WithdrawalRequestStatus.PENDING))
                .thenReturn(true);

        WithdrawalConflictException conflict = assertThrows(WithdrawalConflictException.class,
                () -> service.requestVoluntaryWithdrawal(5L, "Motivo"));

        assertEquals(WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING, conflict.getCode());
        verify(withdrawalRequestRepository, never()).saveAndFlush(any(WithdrawalRequest.class));
    }

    @ParameterizedTest
    @ValueSource(longs = {0L, -1L, -99L})
    void listByStudyRejectsNonPositiveParticipantIdBeforeQuerying(long invalidParticipantId) {
        assertThrows(InvalidWithdrawalException.class,
                () -> service.listByStudy(10L, null, invalidParticipantId));
        verifyNoInteractions(studyService, participantService, withdrawalRequestRepository);
    }

    @Test
    void listByStudySupportsAllFilterCombinationsAndSkipsNameLookupWhenEmpty() {
        when(withdrawalRequestRepository.findByStudyId(10L)).thenReturn(List.of());
        assertTrue(service.listByStudy(10L, null, null).isEmpty());
        verify(studyService).getStudy(10L);
        verify(participantService, never()).findNamesByStudy(10L);

        WithdrawalRequest pending = request(1L, 10L, 5L, WithdrawalRequestStatus.PENDING, STORED);
        when(withdrawalRequestRepository.findByStudyIdAndStatus(10L, WithdrawalRequestStatus.PENDING))
                .thenReturn(List.of(pending));
        when(participantService.findNamesByStudy(10L)).thenReturn(Map.of());
        List<WithdrawalRequestResult> byStatus = service.listByStudy(10L, WithdrawalRequestStatus.PENDING, null);
        assertEquals(1, byStatus.size());
        assertEquals("", byStatus.get(0).participantName());

        when(withdrawalRequestRepository.findByStudyIdAndParticipantId(10L, 5L))
                .thenReturn(List.of(pending));
        assertEquals(1, service.listByStudy(10L, null, 5L).size());
        verify(participantService).get(10L, 5L);

        when(withdrawalRequestRepository.findByStudyIdAndParticipantIdAndStatus(
                10L, 5L, WithdrawalRequestStatus.COMPLETED)).thenReturn(List.of());
        assertTrue(service.listByStudy(10L, WithdrawalRequestStatus.COMPLETED, 5L).isEmpty());
    }

    @Test
    void participantViewResponseReturnsNullForMissingRequest() {
        assertNull(ParticipantWithdrawalRequestViewResponse.from(null));
    }

    private void prepareActiveStudyAndParticipant(StudyStatus status) {
        Study study = studyInStatus(10L, status);
        Participant participant = new Participant(10L, 20L, 30L, STORED);
        ReflectionTestUtils.setField(participant, "id", 5L);
        when(currentActor.userId()).thenReturn(99L);
        when(participantRepository.findStudyIdByIdAndAccount(5L, 99L)).thenReturn(Optional.of(10L));
        when(studyService.lockForParticipantWithdrawal(10L)).thenReturn(study);
        when(participantRepository.findByIdAndStudyIdForUpdate(5L, 10L)).thenReturn(Optional.of(participant));
    }

    private static Study studyInStatus(Long id, StudyStatus status) {
        Study study = new Study("Estudo", "Objetivo", 1L,
                LocalDate.of(2027, 1, 1), LocalDate.of(2027, 12, 31), 5);
        ReflectionTestUtils.setField(study, "id", id);
        ReflectionTestUtils.setField(study, "status", status);
        return study;
    }

    private static WithdrawalRequest request(Long id, Long studyId, Long participantId,
                                             WithdrawalRequestStatus status, Instant requestedAt) {
        WithdrawalRequest request = new WithdrawalRequest(studyId, participantId, null, requestedAt);
        ReflectionTestUtils.setField(request, "id", id);
        ReflectionTestUtils.setField(request, "status", status);
        return request;
    }
}
