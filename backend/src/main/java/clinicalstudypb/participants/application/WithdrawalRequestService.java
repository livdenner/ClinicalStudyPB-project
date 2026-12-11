package clinicalstudypb.participants.application;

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
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Coordena a abertura e consulta das solicitações de retirada voluntária (RF20).
 * A efetivação definitiva permanece centralizada em {@link ParticipantService#withdraw}.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@Service
public class WithdrawalRequestService {

    private static final int MAX_REASON_LENGTH = 500;
    private static final String PENDING_REQUEST_INDEX = "ux_withdrawal_request_pending";

    private static final Comparator<WithdrawalRequest> STUDY_LIST_ORDER = (first, second) -> {
        boolean firstPending = first.getStatus() == WithdrawalRequestStatus.PENDING;
        boolean secondPending = second.getStatus() == WithdrawalRequestStatus.PENDING;
        if (firstPending != secondPending) {
            return firstPending ? -1 : 1;
        }
        if (firstPending) {
            int requestedCompare = first.getRequestedAt().compareTo(second.getRequestedAt());
            return requestedCompare != 0 ? requestedCompare : first.getId().compareTo(second.getId());
        }
        int requestedCompare = second.getRequestedAt().compareTo(first.getRequestedAt());
        return requestedCompare != 0 ? requestedCompare : second.getId().compareTo(first.getId());
    };

    private final WithdrawalRequestRepository withdrawalRequestRepository;
    private final ParticipantRepository participantRepository;
    private final ParticipantService participantService;
    private final StudyService studyService;
    private final CurrentActor currentActor;
    private final Clock clock;

    /**
     * Recebe os repositórios e serviços públicos necessários para solicitações de retirada voluntária.
     *
     * @param withdrawalRequestRepository persistência das solicitações
     * @param participantRepository consulta e bloqueio de participações
     * @param participantService consulta pública de participantes e nomes no estudo
     * @param studyService consulta e bloqueio público de estudos
     * @param currentActor conta autenticada na requisição
     * @param clock relógio UTC compartilhado com o módulo de participantes
     */
    public WithdrawalRequestService(WithdrawalRequestRepository withdrawalRequestRepository,
                                    ParticipantRepository participantRepository,
                                    ParticipantService participantService,
                                    StudyService studyService,
                                    CurrentActor currentActor,
                                    @Qualifier("participantClock") Clock clock) {
        this.withdrawalRequestRepository = withdrawalRequestRepository;
        this.participantRepository = participantRepository;
        this.participantService = participantService;
        this.studyService = studyService;
        this.currentActor = currentActor;
        this.clock = clock;
    }

    /**
     * Registra uma solicitação {@code PENDING} de retirada voluntária para a participação da conta
     * autenticada, sob bloqueio pessimista na ordem {@code study -> participant}.
     *
     * @param participantId identificador da participação da conta autenticada
     * @param reason motivo opcional; espaços nas extremidades são removidos e vazio equivale a ausente
     * @return solicitação persistida em estado {@code PENDING}
     */
    @Transactional
    public WithdrawalRequest requestVoluntaryWithdrawal(Long participantId, String reason) {
        String normalizedReason = normalizeOptionalReason(reason);
        Long studyId = participantRepository.findStudyIdByIdAndAccount(participantId, currentActor.userId())
                .orElseThrow(() -> new ResourceNotFoundException("Participação não encontrada: " + participantId));
        Study study = studyService.lockForParticipantWithdrawal(studyId);
        Participant participant = participantRepository.findByIdAndStudyIdForUpdate(participantId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException("Participação não encontrada: " + participantId));
        if (study.getStatus() == StudyStatus.CLOSED || study.getStatus() == StudyStatus.CANCELLED) {
            throw new WithdrawalConflictException(WithdrawalConflictException.STUDY_READ_ONLY,
                    "O estudo está encerrado ou cancelado e não aceita solicitações de retirada.");
        }
        if (participant.isWithdrawn()) {
            throw new WithdrawalConflictException(WithdrawalConflictException.PARTICIPANT_ALREADY_WITHDRAWN,
                    "O participante já foi retirado do estudo.");
        }
        if (withdrawalRequestRepository.existsByParticipantIdAndStatus(
                participantId, WithdrawalRequestStatus.PENDING)) {
            throw new WithdrawalConflictException(WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING,
                    "Já existe uma solicitação de retirada voluntária pendente para esta participação.");
        }
        Instant requestedAt = clock.instant().truncatedTo(ChronoUnit.MICROS);
        WithdrawalRequest request = new WithdrawalRequest(studyId, participantId, normalizedReason, requestedAt);
        return persistWithConflictTranslation(request);
    }

    /**
     * Lista as solicitações de retirada voluntária do estudo com filtros opcionais de situação e
     * participante. Ordena {@code PENDING} primeiro em FIFO e demais por {@code requestedAt} decrescente.
     *
     * @param studyId identificador do estudo
     * @param status filtro opcional por situação
     * @param participantId filtro opcional por participante do estudo
     * @return solicitações enriquecidas com o nome do participante
     */
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public List<WithdrawalRequestResult> listByStudy(Long studyId,
                                                     WithdrawalRequestStatus status,
                                                     Long participantId) {
        if (participantId != null && participantId < 1L) {
            throw new InvalidWithdrawalException("O identificador do participante deve ser positivo.");
        }
        if (participantId != null) {
            participantService.get(studyId, participantId);
        } else {
            studyService.getStudy(studyId);
        }
        List<WithdrawalRequest> requests = findStudyRequests(studyId, status, participantId);
        if (requests.isEmpty()) {
            return List.of();
        }
        Map<Long, String> participantNames = participantService.findNamesByStudy(studyId);
        return requests.stream()
                .sorted(STUDY_LIST_ORDER)
                .map(request -> new WithdrawalRequestResult(
                        request,
                        participantNames.getOrDefault(request.getParticipantId(), "")))
                .toList();
    }

    /**
     * Busca em lote a solicitação de retirada voluntária mais recente de cada participação informada.
     *
     * @param participantIds participações da conta autenticada
     * @return mapa {@code participantId -> solicitação mais recente}
     */
    @Transactional(readOnly = true)
    public Map<Long, WithdrawalRequest> findLatestByParticipantIds(Collection<Long> participantIds) {
        if (participantIds.isEmpty()) {
            return Map.of();
        }
        Map<Long, WithdrawalRequest> latest = new LinkedHashMap<>();
        for (WithdrawalRequest request : withdrawalRequestRepository
                .findByParticipantIdInOrderByRequestedAtDescIdDesc(participantIds)) {
            latest.putIfAbsent(request.getParticipantId(), request);
        }
        return latest;
    }

    private static String normalizeOptionalReason(String reason) {
        if (reason == null) {
            return null;
        }
        String trimmed = reason.strip();
        if (trimmed.isEmpty()) {
            return null;
        }
        if (trimmed.length() > MAX_REASON_LENGTH) {
            throw new InvalidWithdrawalException("O motivo da solicitação deve ter até 500 caracteres.");
        }
        return trimmed;
    }

    private List<WithdrawalRequest> findStudyRequests(Long studyId,
                                                      WithdrawalRequestStatus status,
                                                      Long participantId) {
        if (participantId != null && status != null) {
            return withdrawalRequestRepository.findByStudyIdAndParticipantIdAndStatus(
                    studyId, participantId, status);
        }
        if (participantId != null) {
            return withdrawalRequestRepository.findByStudyIdAndParticipantId(studyId, participantId);
        }
        if (status != null) {
            return withdrawalRequestRepository.findByStudyIdAndStatus(studyId, status);
        }
        return withdrawalRequestRepository.findByStudyId(studyId);
    }

    private WithdrawalRequest persistWithConflictTranslation(WithdrawalRequest request) {
        try {
            return withdrawalRequestRepository.saveAndFlush(request);
        } catch (DataIntegrityViolationException exception) {
            if (matchesPendingConstraint(exception)) {
                throw new WithdrawalConflictException(
                        WithdrawalConflictException.WITHDRAWAL_REQUEST_ALREADY_PENDING,
                        "Já existe uma solicitação de retirada voluntária pendente para esta participação.");
            }
            throw exception;
        }
    }

    private boolean matchesPendingConstraint(DataIntegrityViolationException exception) {
        Throwable cause = exception;
        while (cause != null) {
            if (cause instanceof ConstraintViolationException constraintViolation
                    && PENDING_REQUEST_INDEX.equalsIgnoreCase(constraintViolation.getConstraintName())) {
                return true;
            }
            String message = cause.getMessage();
            if (message != null && message.toLowerCase(Locale.ROOT).contains(PENDING_REQUEST_INDEX)) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }
}
