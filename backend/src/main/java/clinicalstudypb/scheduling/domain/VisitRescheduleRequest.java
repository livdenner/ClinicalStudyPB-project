package clinicalstudypb.scheduling.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;

/**
 * Solicitação de reagendamento de uma visita agendada aberta pelo participante (RF19).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
@Entity
@Table(name = "visit_reschedule_requests")
public class VisitRescheduleRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "study_id", nullable = false)
    private Long studyId;

    @Column(name = "participant_id", nullable = false)
    private Long participantId;

    @Column(name = "scheduled_visit_id", nullable = false)
    private Long scheduledVisitId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RescheduleRequestStatus status;

    @Column(nullable = false, length = 500)
    private String reason;

    @Column(name = "suggested_scheduled_at")
    private Instant suggestedScheduledAt;

    @Column(name = "requested_by_user_id", nullable = false)
    private Long requestedByUserId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "decided_by_user_id")
    private Long decidedByUserId;

    @Column(name = "decided_at")
    private Instant decidedAt;

    @Column(name = "decision_note", length = 500)
    private String decisionNote;

    @Column(name = "new_scheduled_visit_id")
    private Long newScheduledVisitId;

    @Column(name = "new_scheduled_at")
    private Instant newScheduledAt;

    @Version
    @Column(nullable = false)
    private Long version;

    /** Construtor exigido pela JPA. */
    protected VisitRescheduleRequest() {
    }

    /**
     * Cria uma solicitação inicial em {@link RescheduleRequestStatus#PENDING}.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador da participação
     * @param scheduledVisitId identificador da visita agendada original
     * @param reason motivo normalizado informado pelo participante
     * @param suggestedScheduledAt data e hora sugeridas, quando informadas
     * @param requestedByUserId usuário participante que abriu o pedido
     * @param createdAt instante da abertura atribuído pelo servidor
     */
    public VisitRescheduleRequest(Long studyId,
                                  Long participantId,
                                  Long scheduledVisitId,
                                  String reason,
                                  Instant suggestedScheduledAt,
                                  Long requestedByUserId,
                                  Instant createdAt) {
        this.studyId = studyId;
        this.participantId = participantId;
        this.scheduledVisitId = scheduledVisitId;
        this.status = RescheduleRequestStatus.PENDING;
        this.reason = reason;
        this.suggestedScheduledAt = suggestedScheduledAt;
        this.requestedByUserId = requestedByUserId;
        this.createdAt = createdAt;
    }

    /**
     * Retorna o identificador da solicitação.
     *
     * @return identificador gerado pelo banco
     */
    public Long getId() {
        return id;
    }

    /**
     * Retorna o identificador do estudo.
     *
     * @return identificador do estudo
     */
    public Long getStudyId() {
        return studyId;
    }

    /**
     * Retorna o identificador do participante.
     *
     * @return identificador do participante
     */
    public Long getParticipantId() {
        return participantId;
    }

    /**
     * Retorna o identificador da visita agendada original.
     *
     * @return identificador da visita vinculada
     */
    public Long getScheduledVisitId() {
        return scheduledVisitId;
    }

    /**
     * Retorna a situação atual da solicitação.
     *
     * @return situação persistida
     */
    public RescheduleRequestStatus getStatus() {
        return status;
    }

    /**
     * Retorna o motivo informado pelo participante.
     *
     * @return motivo do pedido
     */
    public String getReason() {
        return reason;
    }

    /**
     * Retorna a data sugerida pelo participante, quando houver.
     *
     * @return instante sugerido ou {@code null}
     */
    public Instant getSuggestedScheduledAt() {
        return suggestedScheduledAt;
    }

    /**
     * Retorna o identificador do usuário participante que abriu o pedido.
     *
     * @return autor do pedido
     */
    public Long getRequestedByUserId() {
        return requestedByUserId;
    }

    /**
     * Retorna o instante de criação do pedido.
     *
     * @return instante de criação
     */
    public Instant getCreatedAt() {
        return createdAt;
    }

    /**
     * Retorna o identificador do coordenador que decidiu o pedido, quando houver.
     *
     * @return autor da decisão ou {@code null}
     */
    public Long getDecidedByUserId() {
        return decidedByUserId;
    }

    /**
     * Retorna o instante da decisão ou do cancelamento automático, quando houver.
     *
     * @return instante da decisão ou {@code null}
     */
    public Instant getDecidedAt() {
        return decidedAt;
    }

    /**
     * Retorna a observação do aceite ou justificativa da recusa, quando houver.
     *
     * @return observação/justificativa ou {@code null}
     */
    public String getDecisionNote() {
        return decisionNote;
    }

    /**
     * Retorna o identificador da nova visita agendada criada no aceite, quando houver.
     *
     * @return identificador da nova visita ou {@code null}
     */
    public Long getNewScheduledVisitId() {
        return newScheduledVisitId;
    }

    /**
     * Retorna a data e hora da nova visita criada no aceite, quando houver.
     *
     * @return instante da nova visita ou {@code null}
     */
    public Instant getNewScheduledAt() {
        return newScheduledAt;
    }

    /**
     * Retorna a versão da solicitação para controle otimista e ETag.
     *
     * @return versão persistida
     */
    public Long getVersion() {
        return version;
    }

    /**
     * Registra o aceite da solicitação vinculando a nova visita criada na mesma transação.
     *
     * @param actorUserId coordenador que aceitou
     * @param occurredAt instante da decisão
     * @param note observação opcional normalizada
     * @param newVisitId identificador da nova visita criada
     * @param newVisitScheduledAt instante agendado da nova visita
     */
    public void accept(Long actorUserId,
                       Instant occurredAt,
                       String note,
                       Long newVisitId,
                       Instant newVisitScheduledAt) {
        requirePending();
        this.status = RescheduleRequestStatus.ACCEPTED;
        this.decidedByUserId = actorUserId;
        this.decidedAt = occurredAt;
        this.decisionNote = note;
        this.newScheduledVisitId = newVisitId;
        this.newScheduledAt = newVisitScheduledAt;
    }

    /**
     * Registra a recusa da solicitação com justificativa obrigatória.
     *
     * @param actorUserId coordenador que recusou
     * @param occurredAt instante da decisão
     * @param note justificativa normalizada obrigatória
     */
    public void decline(Long actorUserId, Instant occurredAt, String note) {
        requirePending();
        if (note == null || note.isBlank()) {
            throw new InvalidScheduledVisitException(
                    "RESCHEDULE_DECISION_NOTE_REQUIRED",
                    "A recusa da solicitação exige uma justificativa.");
        }
        this.status = RescheduleRequestStatus.DECLINED;
        this.decidedByUserId = actorUserId;
        this.decidedAt = occurredAt;
        this.decisionNote = note;
    }

    private void requirePending() {
        if (status != RescheduleRequestStatus.PENDING) {
            throw new SchedulingConflictException(
                    "RESCHEDULE_REQUEST_NOT_PENDING",
                    "A solicitação de reagendamento não está mais pendente.");
        }
    }
}
