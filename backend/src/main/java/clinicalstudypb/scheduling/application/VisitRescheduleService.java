package clinicalstudypb.scheduling.application;

import clinicalstudypb.participants.application.ParticipantSchedulingLookup;
import clinicalstudypb.participants.application.ParticipantSchedulingView;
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
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras transacionais de confirmação de presença prevista e reagendamento de visitas (RF19).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@Service
public class VisitRescheduleService {

    /** Justificativa gravada na visita original quando um pedido de reagendamento é aceito. */
    public static final String ACCEPTED_RESCHEDULE_OUTCOME_NOTE = "Cancelada por reagendamento aceito";

    private static final ZoneId FORTALEZA_ZONE = ZoneId.of("America/Fortaleza");
    private static final int MAX_TEXT_LENGTH = 500;
    private static final EnumSet<ScheduledVisitStatus> BLOCKING_STATUSES =
            EnumSet.of(ScheduledVisitStatus.SCHEDULED, ScheduledVisitStatus.DONE);
    private static final String ACTIVE_VISIT_INDEX = "ux_scheduled_visit_active";
    private static final String PENDING_REQUEST_INDEX = "ux_visit_reschedule_request_pending";

    private static final Comparator<VisitRescheduleRequest> STUDY_LIST_ORDER = (first, second) -> {
        boolean firstPending = first.getStatus() == RescheduleRequestStatus.PENDING;
        boolean secondPending = second.getStatus() == RescheduleRequestStatus.PENDING;
        if (firstPending != secondPending) {
            return firstPending ? -1 : 1;
        }
        if (firstPending) {
            int createdCompare = first.getCreatedAt().compareTo(second.getCreatedAt());
            return createdCompare != 0 ? createdCompare : first.getId().compareTo(second.getId());
        }
        int createdCompare = second.getCreatedAt().compareTo(first.getCreatedAt());
        return createdCompare != 0 ? createdCompare : second.getId().compareTo(first.getId());
    };

    private final ScheduledVisitRepository scheduledVisitRepository;
    private final VisitRescheduleRequestRepository rescheduleRequestRepository;
    private final StudyService studyService;
    private final ParticipantSchedulingLookup participantSchedulingLookup;
    private final PlannedVisitLookup plannedVisitLookup;
    private final CurrentActor currentActor;
    private final Clock clock;

    /**
     * Constrói o serviço de confirmação de presença e reagendamento com suas dependências.
     *
     * @param scheduledVisitRepository repositório de visitas agendadas
     * @param rescheduleRequestRepository repositório de solicitações de reagendamento
     * @param studyService serviço público de estudos
     * @param participantSchedulingLookup consulta pública de participantes
     * @param plannedVisitLookup consulta pública de visitas previstas
     * @param currentActor resolvedor do usuário autenticado
     * @param clock relógio UTC de referência temporal
     */
    public VisitRescheduleService(ScheduledVisitRepository scheduledVisitRepository,
                                  VisitRescheduleRequestRepository rescheduleRequestRepository,
                                  StudyService studyService,
                                  ParticipantSchedulingLookup participantSchedulingLookup,
                                  PlannedVisitLookup plannedVisitLookup,
                                  CurrentActor currentActor,
                                  @Qualifier("schedulingClock") Clock clock) {
        this.scheduledVisitRepository = scheduledVisitRepository;
        this.rescheduleRequestRepository = rescheduleRequestRepository;
        this.studyService = studyService;
        this.participantSchedulingLookup = participantSchedulingLookup;
        this.plannedVisitLookup = plannedVisitLookup;
        this.currentActor = currentActor;
        this.clock = clock;
    }

    /**
     * Registra de forma idempotente a confirmação de presença prevista na visita do participante.
     * Mantém bloqueio na ordem estável {@code study -> participant -> visit} e preserva {@code version}.
     *
     * @param studyId estudo da visita
     * @param participantId participação do participante autenticado
     * @param visitId identificador da visita agendada
     * @return visita atualizada e solicitação de reagendamento mais recente, quando houver
     */
    @Transactional
    public ConfirmedVisit confirmPresence(Long studyId, Long participantId, Long visitId) {
        Study study = studyService.lockForScheduling(studyId);
        ParticipantSchedulingView participant =
                participantSchedulingLookup.lockForScheduling(studyId, participantId);
        ScheduledVisit visit = scheduledVisitRepository
                .findByIdAndStudyIdAndParticipantIdForUpdate(visitId, studyId, participantId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita não encontrada: " + visitId));
        Instant now = clock.instant().truncatedTo(ChronoUnit.MICROS);
        validateParticipantVisitActionable(study, participant, visit, now);
        if (visit.confirmPresence(now)) {
            visit = scheduledVisitRepository.saveAndFlush(visit);
        }
        VisitRescheduleRequest latestRequest = rescheduleRequestRepository
                .findFirstByScheduledVisitIdOrderByCreatedAtDescIdDesc(visitId)
                .orElse(null);
        return new ConfirmedVisit(visit, latestRequest);
    }

    /**
     * Valida o motivo da solicitação antes da resolução de escopo da visita.
     *
     * @param reason motivo enviado pelo participante
     * @return motivo normalizado sem espaços nas extremidades
     */
    public String validateReason(String reason) {
        String normalized = reason == null ? "" : reason.strip();
        if (normalized.isEmpty()) {
            throw new InvalidScheduledVisitException(
                    "RESCHEDULE_REASON_REQUIRED",
                    "Informe o motivo da solicitação de reagendamento.");
        }
        if (normalized.length() > MAX_TEXT_LENGTH) {
            throw new InvalidScheduledVisitException(
                    "INVALID_RESCHEDULE_REASON",
                    "O motivo da solicitação deve ter até 500 caracteres.");
        }
        return normalized;
    }

    /**
     * Abre uma solicitação {@code PENDING} de reagendamento para visita futura {@code SCHEDULED}.
     * Mantém bloqueio na ordem estável {@code study -> participant -> visit}.
     *
     * @param studyId estudo da visita
     * @param participantId participação do participante autenticado
     * @param visitId identificador da visita agendada
     * @param reason motivo obrigatório do pedido
     * @param suggestedScheduledAt data e hora sugeridas opcionais
     * @return solicitação persistida em estado {@code PENDING}
     */
    @Transactional
    public VisitRescheduleRequest createRequest(Long studyId,
                                                Long participantId,
                                                Long visitId,
                                                String reason,
                                                Instant suggestedScheduledAt) {
        String normalizedReason = validateReason(reason);
        Study study = studyService.lockForScheduling(studyId);
        ParticipantSchedulingView participant =
                participantSchedulingLookup.lockForScheduling(studyId, participantId);
        ScheduledVisit visit = scheduledVisitRepository
                .findByIdAndStudyIdAndParticipantIdForUpdate(visitId, studyId, participantId)
                .orElseThrow(() -> new ResourceNotFoundException("Visita não encontrada: " + visitId));
        Instant now = clock.instant().truncatedTo(ChronoUnit.MICROS);
        Instant normalizedSuggested = suggestedScheduledAt == null
                ? null
                : suggestedScheduledAt.truncatedTo(ChronoUnit.MICROS);
        if (normalizedSuggested != null) {
            validateProposedTiming(study, normalizedSuggested, now);
        }
        validateParticipantVisitActionable(study, participant, visit, now);
        if (rescheduleRequestRepository.existsByScheduledVisitIdAndStatus(
                visitId, RescheduleRequestStatus.PENDING)) {
            throw new SchedulingConflictException(
                    "RESCHEDULE_REQUEST_ALREADY_PENDING",
                    "Já existe uma solicitação de reagendamento pendente para esta visita.");
        }
        VisitRescheduleRequest request = new VisitRescheduleRequest(
                studyId,
                participantId,
                visitId,
                normalizedReason,
                normalizedSuggested,
                currentActor.userId(),
                now);
        return persistRequestWithConflictTranslation(request);
    }

    /**
     * Lista as solicitações de reagendamento do estudo com filtros opcionais de situação e participante.
     * Ordena {@code PENDING} primeiro em ordem FIFO e demais por {@code createdAt} decrescente.
     *
     * @param studyId identificador do estudo
     * @param status filtro opcional por situação
     * @param participantId filtro opcional por participante
     * @return solicitações enriquecidas com nomes e dados da visita original
     */
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public List<VisitRescheduleRequestResult> listByStudy(Long studyId,
                                                          RescheduleRequestStatus status,
                                                          Long participantId) {
        if (participantId != null && participantId < 1L) {
            throw new InvalidScheduledVisitException(
                    "INVALID_PARTICIPANT_ID",
                    "O identificador do participante deve ser positivo.");
        }
        if (participantId != null) {
            participantSchedulingLookup.getForScheduling(studyId, participantId);
        } else {
            studyService.getStudy(studyId);
        }
        List<VisitRescheduleRequest> requests = findStudyRequests(studyId, status, participantId);
        if (requests.isEmpty()) {
            return List.of();
        }
        Map<Long, String> participantNames = participantSchedulingLookup.findNamesByStudy(studyId);
        Map<Long, String> plannedVisitNames = plannedVisitLookup.findNamesByStudy(studyId);
        Set<Long> visitIds = requests.stream()
                .map(VisitRescheduleRequest::getScheduledVisitId)
                .collect(Collectors.toSet());
        Map<Long, ScheduledVisit> visitsById = scheduledVisitRepository.findByIdIn(visitIds).stream()
                .collect(Collectors.toMap(ScheduledVisit::getId, Function.identity()));
        return requests.stream()
                .sorted(STUDY_LIST_ORDER)
                .map(request -> toResult(request, visitsById.get(request.getScheduledVisitId()),
                        participantNames, plannedVisitNames))
                .toList();
    }

    /**
     * Decide uma solicitação {@code PENDING} como {@code ACCEPTED} ou {@code DECLINED} sob bloqueio
     * na ordem {@code study -> participant -> visit -> request} e controle otimista por {@code If-Match}.
     *
     * @param studyId identificador do estudo
     * @param requestId identificador da solicitação
     * @param expectedVersion versão informada no cabeçalho {@code If-Match}
     * @param decision decisão escolhida pelo coordenador
     * @param newScheduledAt nova data e hora (obrigatória em aceite, proibida em recusa)
     * @param note observação opcional em aceite ou justificativa obrigatória em recusa
     * @return solicitação atualizada, visita original e nova visita (quando aceita)
     */
    @Transactional
    public RescheduleDecisionResult decide(Long studyId,
                                           Long requestId,
                                           Long expectedVersion,
                                           RescheduleRequestDecision decision,
                                           Instant newScheduledAt,
                                           String note) {
        if (decision == null) {
            throw new InvalidScheduledVisitException(
                    "INVALID_RESCHEDULE_DECISION",
                    "Informe a decisão sobre a solicitação de reagendamento.");
        }
        String normalizedNote = normalizeOptionalNote(note);
        if (decision == RescheduleRequestDecision.ACCEPTED && newScheduledAt == null) {
            throw new InvalidScheduledVisitException(
                    "RESCHEDULE_NEW_DATE_REQUIRED",
                    "Informe a nova data e hora da visita ao aceitar o reagendamento.");
        }
        if (decision == RescheduleRequestDecision.DECLINED) {
            if (newScheduledAt != null) {
                throw new InvalidScheduledVisitException(
                        "RESCHEDULE_NEW_DATE_NOT_ALLOWED",
                        "Não informe nova data ao recusar a solicitação de reagendamento.");
            }
            if (normalizedNote == null) {
                throw new InvalidScheduledVisitException(
                        "RESCHEDULE_DECISION_NOTE_REQUIRED",
                        "A recusa da solicitação de reagendamento exige uma justificativa.");
            }
        }

        Study study = studyService.lockForScheduling(studyId);
        RescheduleRequestScope scope = rescheduleRequestRepository.findScopeByIdAndStudyId(requestId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Solicitação de reagendamento não encontrada: " + requestId));
        ParticipantSchedulingView participant =
                participantSchedulingLookup.lockForScheduling(studyId, scope.participantId());
        ScheduledVisit originalVisit = scheduledVisitRepository
                .findByIdAndStudyIdAndParticipantIdForUpdate(
                        scope.scheduledVisitId(), studyId, scope.participantId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Agendamento não encontrado: " + scope.scheduledVisitId()));
        VisitRescheduleRequest request = rescheduleRequestRepository
                .findByIdAndStudyIdForUpdate(requestId, studyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Solicitação de reagendamento não encontrada: " + requestId));

        Instant now = clock.instant().truncatedTo(ChronoUnit.MICROS);
        Instant normalizedNewScheduledAt = newScheduledAt == null
                ? null
                : newScheduledAt.truncatedTo(ChronoUnit.MICROS);
        if (decision == RescheduleRequestDecision.ACCEPTED) {
            validateProposedTiming(study, normalizedNewScheduledAt, now);
        }

        if (expectedVersion == null || !expectedVersion.equals(request.getVersion())) {
            throw new SchedulingConflictException(
                    "VERSION_MISMATCH",
                    "A versão da solicitação de reagendamento está desatualizada.");
        }
        if (study.getStatus() == StudyStatus.CLOSED || study.getStatus() == StudyStatus.CANCELLED) {
            throw new SchedulingConflictException(
                    "STUDY_READ_ONLY",
                    "O estudo está encerrado ou cancelado e não aceita decisões de reagendamento.");
        }
        if (decision == RescheduleRequestDecision.ACCEPTED
                && study.getStatus() != StudyStatus.RECRUITMENT
                && study.getStatus() != StudyStatus.EXECUTION) {
            throw new SchedulingConflictException(
                    "STUDY_STATUS_DOES_NOT_ALLOW_SCHEDULING",
                    "O estudo precisa estar em RECRUITMENT ou EXECUTION para criar um novo agendamento.");
        }
        if (participant.withdrawn()) {
            throw new SchedulingConflictException(
                    "PARTICIPANT_WITHDRAWN",
                    "O participante foi retirado do estudo.");
        }
        if (request.getStatus() != RescheduleRequestStatus.PENDING) {
            throw new SchedulingConflictException(
                    "RESCHEDULE_REQUEST_NOT_PENDING",
                    "A solicitação de reagendamento não está mais pendente.");
        }
        if (originalVisit.getStatus() != ScheduledVisitStatus.SCHEDULED) {
            throw new SchedulingConflictException(
                    "VISIT_OUTCOME_FINAL",
                    "A visita original já possui desfecho final.");
        }

        String plannedVisitName = plannedVisitLookup
                .findNameByStudyAndId(studyId, originalVisit.getPlannedVisitId())
                .orElse("");
        Long actorId = currentActor.userId();

        if (decision == RescheduleRequestDecision.ACCEPTED) {
            return acceptAtomically(studyId, participant, originalVisit, request,
                    normalizedNewScheduledAt, normalizedNote, actorId, now, plannedVisitName);
        }
        request.decline(actorId, now, normalizedNote);
        VisitRescheduleRequest savedRequest = rescheduleRequestRepository.saveAndFlush(request);
        VisitRescheduleRequestResult requestResult = new VisitRescheduleRequestResult(
                savedRequest,
                participant.candidateName(),
                originalVisit.getPlannedVisitId(),
                plannedVisitName,
                originalVisit.getScheduledAt());
        ScheduledVisitResult originalResult = new ScheduledVisitResult(
                originalVisit, participant.candidateName(), plannedVisitName, savedRequest);
        return new RescheduleDecisionResult(requestResult, originalResult, null);
    }

    /**
     * Busca em lote a solicitação de reagendamento mais recente de cada visita informada.
     *
     * @param visitIds identificadores das visitas consultadas
     * @return mapa {@code visitId -> solicitação mais recente}
     */
    @Transactional(readOnly = true)
    public Map<Long, VisitRescheduleRequest> findLatestByVisitIds(Collection<Long> visitIds) {
        if (visitIds.isEmpty()) {
            return Map.of();
        }
        Map<Long, VisitRescheduleRequest> latest = new LinkedHashMap<>();
        for (VisitRescheduleRequest request : rescheduleRequestRepository
                .findByScheduledVisitIdInOrderByCreatedAtDescIdDesc(visitIds)) {
            latest.putIfAbsent(request.getScheduledVisitId(), request);
        }
        return latest;
    }

    private RescheduleDecisionResult acceptAtomically(Long studyId,
                                                      ParticipantSchedulingView participant,
                                                      ScheduledVisit originalVisit,
                                                      VisitRescheduleRequest request,
                                                      Instant newScheduledAt,
                                                      String normalizedNote,
                                                      Long actorId,
                                                      Instant now,
                                                      String plannedVisitName) {
        if (scheduledVisitRepository.existsByParticipantIdAndPlannedVisitIdAndStatusInAndIdNot(
                originalVisit.getParticipantId(),
                originalVisit.getPlannedVisitId(),
                BLOCKING_STATUSES,
                originalVisit.getId())) {
            throw new SchedulingConflictException(
                    "VISIT_ALREADY_SCHEDULED",
                    "Já existe um agendamento ativo ou concluído desta visita para o participante.");
        }
        originalVisit.registerOutcome(
                ScheduledVisitStatus.CANCELLED, actorId, now, ACCEPTED_RESCHEDULE_OUTCOME_NOTE);
        ScheduledVisit savedOriginal = scheduledVisitRepository.saveAndFlush(originalVisit);

        ScheduledVisit createdVisit = new ScheduledVisit(
                studyId,
                originalVisit.getParticipantId(),
                originalVisit.getPlannedVisitId(),
                newScheduledAt,
                actorId,
                now);
        ScheduledVisit savedNewVisit = persistVisitWithConflictTranslation(createdVisit);

        request.accept(actorId, now, normalizedNote, savedNewVisit.getId(), savedNewVisit.getScheduledAt());
        VisitRescheduleRequest savedRequest = rescheduleRequestRepository.saveAndFlush(request);

        VisitRescheduleRequestResult requestResult = new VisitRescheduleRequestResult(
                savedRequest,
                participant.candidateName(),
                savedOriginal.getPlannedVisitId(),
                plannedVisitName,
                savedOriginal.getScheduledAt());
        ScheduledVisitResult originalResult = new ScheduledVisitResult(
                savedOriginal, participant.candidateName(), plannedVisitName, savedRequest);
        ScheduledVisitResult newVisitResult = new ScheduledVisitResult(
                savedNewVisit, participant.candidateName(), plannedVisitName, null);
        return new RescheduleDecisionResult(requestResult, originalResult, newVisitResult);
    }

    private void validateParticipantVisitActionable(Study study,
                                                    ParticipantSchedulingView participant,
                                                    ScheduledVisit visit,
                                                    Instant now) {
        if (study.getStatus() == StudyStatus.CLOSED || study.getStatus() == StudyStatus.CANCELLED) {
            throw new SchedulingConflictException(
                    "STUDY_READ_ONLY",
                    "O estudo está encerrado ou cancelado e não aceita esta operação.");
        }
        if (participant.withdrawn()) {
            throw new SchedulingConflictException(
                    "PARTICIPANT_WITHDRAWN",
                    "O participante foi retirado do estudo.");
        }
        if (visit.getStatus() != ScheduledVisitStatus.SCHEDULED) {
            throw new SchedulingConflictException(
                    "VISIT_OUTCOME_FINAL",
                    "A visita já possui desfecho final.");
        }
        if (!visit.getScheduledAt().isAfter(now)) {
            throw new SchedulingConflictException(
                    "VISIT_NOT_FUTURE",
                    "A ação só é permitida para visitas agendadas futuras.");
        }
    }

    private void validateProposedTiming(Study study, Instant proposedAt, Instant now) {
        if (!proposedAt.isAfter(now)) {
            throw new InvalidScheduledVisitException(
                    "VISIT_DATE_NOT_FUTURE",
                    "A data da visita deve ser futura em relação ao instante atual.");
        }
        LocalDate visitDay = proposedAt.atZone(FORTALEZA_ZONE).toLocalDate();
        if (visitDay.isBefore(study.getStartDate()) || visitDay.isAfter(study.getEndDate())) {
            throw new InvalidScheduledVisitException(
                    "VISIT_DATE_OUTSIDE_STUDY_PERIOD",
                    "A data da visita no fuso America/Fortaleza está fora do período do estudo.");
        }
    }

    private String normalizeOptionalNote(String note) {
        if (note == null || note.strip().isEmpty()) {
            return null;
        }
        String trimmed = note.strip();
        if (trimmed.length() > MAX_TEXT_LENGTH) {
            throw new InvalidScheduledVisitException(
                    "INVALID_RESCHEDULE_DECISION_NOTE",
                    "A observação da decisão deve ter até 500 caracteres.");
        }
        return trimmed;
    }

    private List<VisitRescheduleRequest> findStudyRequests(Long studyId,
                                                           RescheduleRequestStatus status,
                                                           Long participantId) {
        if (participantId != null && status != null) {
            return rescheduleRequestRepository.findByStudyIdAndParticipantIdAndStatus(
                    studyId, participantId, status);
        }
        if (participantId != null) {
            return rescheduleRequestRepository.findByStudyIdAndParticipantId(studyId, participantId);
        }
        if (status != null) {
            return rescheduleRequestRepository.findByStudyIdAndStatus(studyId, status);
        }
        return rescheduleRequestRepository.findByStudyId(studyId);
    }

    private VisitRescheduleRequestResult toResult(VisitRescheduleRequest request,
                                                  ScheduledVisit visit,
                                                  Map<Long, String> participantNames,
                                                  Map<Long, String> plannedVisitNames) {
        Long plannedVisitId = visit != null ? visit.getPlannedVisitId() : null;
        String plannedVisitName = plannedVisitId != null
                ? plannedVisitNames.getOrDefault(plannedVisitId, "")
                : "";
        Instant originalScheduledAt = visit != null ? visit.getScheduledAt() : null;
        return new VisitRescheduleRequestResult(
                request,
                participantNames.getOrDefault(request.getParticipantId(), ""),
                plannedVisitId,
                plannedVisitName,
                originalScheduledAt);
    }

    private VisitRescheduleRequest persistRequestWithConflictTranslation(VisitRescheduleRequest request) {
        try {
            return rescheduleRequestRepository.saveAndFlush(request);
        } catch (DataIntegrityViolationException exception) {
            if (matchesConstraint(exception, PENDING_REQUEST_INDEX)) {
                throw new SchedulingConflictException(
                        "RESCHEDULE_REQUEST_ALREADY_PENDING",
                        "Já existe uma solicitação de reagendamento pendente para esta visita.");
            }
            throw exception;
        }
    }

    private ScheduledVisit persistVisitWithConflictTranslation(ScheduledVisit visit) {
        try {
            return scheduledVisitRepository.saveAndFlush(visit);
        } catch (DataIntegrityViolationException exception) {
            if (matchesConstraint(exception, ACTIVE_VISIT_INDEX)) {
                throw new SchedulingConflictException(
                        "VISIT_ALREADY_SCHEDULED",
                        "Já existe um agendamento ativo ou concluído desta visita para o participante.");
            }
            throw exception;
        }
    }

    private boolean matchesConstraint(DataIntegrityViolationException exception, String constraintName) {
        Throwable cause = exception;
        while (cause != null) {
            if (cause instanceof ConstraintViolationException constraintViolation
                    && constraintName.equalsIgnoreCase(constraintViolation.getConstraintName())) {
                return true;
            }
            String message = cause.getMessage();
            if (message != null && message.toLowerCase(Locale.ROOT).contains(constraintName)) {
                return true;
            }
            cause = cause.getCause();
        }
        return false;
    }

    /**
     * Combina a visita confirmada com sua solicitação de reagendamento mais recente, quando houver.
     *
     * @param visit visita agendada atualizada
     * @param latestRescheduleRequest solicitação mais recente vinculada à visita, ou {@code null}
     */
    public record ConfirmedVisit(ScheduledVisit visit, VisitRescheduleRequest latestRescheduleRequest) {
    }
}
