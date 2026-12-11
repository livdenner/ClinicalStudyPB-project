package clinicalstudypb.participants.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Solicitação de retirada voluntária registrada pelo participante autenticado (RF20).
 * A saída efetiva e o cancelamento das visitas futuras permanecem centralizados no RF16.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
@Entity
@Table(name = "withdrawal_requests")
public class WithdrawalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "study_id", nullable = false)
    private Long studyId;

    @Column(name = "participant_id", nullable = false)
    private Long participantId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private WithdrawalRequestStatus status;

    @Column(length = 500)
    private String reason;

    @Column(name = "requested_at", nullable = false)
    private Instant requestedAt;

    @Column(name = "resolved_by_user_id")
    private Long resolvedByUserId;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    /** Construtor exigido pela JPA. */
    protected WithdrawalRequest() {
    }

    /**
     * Cria uma solicitação voluntária inicial no estado {@link WithdrawalRequestStatus#PENDING}.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador da participação ativa
     * @param reason motivo opcional já normalizado ou {@code null}
     * @param requestedAt instante de abertura atribuído pelo servidor
     */
    public WithdrawalRequest(Long studyId, Long participantId, String reason, Instant requestedAt) {
        this.studyId = studyId;
        this.participantId = participantId;
        this.status = WithdrawalRequestStatus.PENDING;
        this.reason = reason;
        this.requestedAt = requestedAt;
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
     * @return identificador da participação
     */
    public Long getParticipantId() {
        return participantId;
    }

    /**
     * Retorna a situação atual da solicitação.
     *
     * @return situação persistida
     */
    public WithdrawalRequestStatus getStatus() {
        return status;
    }

    /**
     * Retorna o motivo opcional informado pelo participante.
     *
     * @return motivo normalizado ou {@code null}
     */
    public String getReason() {
        return reason;
    }

    /**
     * Retorna o instante de criação da solicitação.
     *
     * @return instante de abertura
     */
    public Instant getRequestedAt() {
        return requestedAt;
    }

    /**
     * Retorna o autor da resolução ({@code COMPLETED} ou {@code CANCELLED}), quando houver.
     *
     * @return usuário responsável pela resolução ou {@code null} enquanto {@code PENDING}
     */
    public Long getResolvedByUserId() {
        return resolvedByUserId;
    }

    /**
     * Retorna o instante da conclusão ou do cancelamento automático, quando houver.
     *
     * @return instante da resolução ou {@code null} enquanto {@code PENDING}
     */
    public Instant getResolvedAt() {
        return resolvedAt;
    }
}
