package clinicalstudypb.participants.infrastructure;

import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.participants.domain.WithdrawalRequestStatus;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Persistência e consultas das solicitações de retirada voluntária (RF20).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-28
 * @version 0.0.1
 */
public interface WithdrawalRequestRepository extends Repository<WithdrawalRequest, Long> {

    /**
     * Persiste e força descarga imediata para validar o índice único de pedido pendente.
     *
     * @param request solicitação a persistir
     * @return solicitação persistida com identificador
     */
    WithdrawalRequest saveAndFlush(WithdrawalRequest request);

    /**
     * Verifica se a participação já possui uma solicitação no estado informado.
     *
     * @param participantId identificador da participação
     * @param status estado pesquisado
     * @return {@code true} quando há registro compatível
     */
    boolean existsByParticipantIdAndStatus(Long participantId, WithdrawalRequestStatus status);

    /**
     * Lista todas as solicitações de retirada voluntária do estudo.
     *
     * @param studyId identificador do estudo
     * @return solicitações do estudo
     */
    List<WithdrawalRequest> findByStudyId(Long studyId);

    /**
     * Lista as solicitações de retirada voluntária do estudo filtradas por situação.
     *
     * @param studyId identificador do estudo
     * @param status situação desejada
     * @return solicitações compatíveis
     */
    List<WithdrawalRequest> findByStudyIdAndStatus(Long studyId, WithdrawalRequestStatus status);

    /**
     * Lista as solicitações de retirada voluntária de um participante no estudo.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador da participação
     * @return solicitações do participante
     */
    List<WithdrawalRequest> findByStudyIdAndParticipantId(Long studyId, Long participantId);

    /**
     * Lista as solicitações de um participante filtradas por situação.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador da participação
     * @param status situação desejada
     * @return solicitações compatíveis
     */
    List<WithdrawalRequest> findByStudyIdAndParticipantIdAndStatus(
            Long studyId,
            Long participantId,
            WithdrawalRequestStatus status);

    /**
     * Carrega em lote as solicitações das participações informadas, da mais recente para a mais antiga.
     *
     * @param participantIds participações da conta autenticada
     * @return solicitações ordenadas por criação decrescente e identificador decrescente
     */
    List<WithdrawalRequest> findByParticipantIdInOrderByRequestedAtDescIdDesc(Collection<Long> participantIds);

    /**
     * Marca como {@code COMPLETED} qualquer solicitação {@code PENDING} do participante na mesma
     * transação em que a retirada definitiva (RF16) é registrada.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante retirado
     * @param actorUserId coordenador que efetivou a retirada
     * @param occurredAt instante da retirada
     * @param pending estado pendente a concluir
     * @param completed estado final de conclusão
     * @return quantidade de solicitações atualizadas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE WithdrawalRequest r SET r.status = :completed, r.resolvedByUserId = :actorUserId, "
            + "r.resolvedAt = :occurredAt "
            + "WHERE r.studyId = :studyId AND r.participantId = :participantId AND r.status = :pending")
    int completePendingByParticipant(@Param("studyId") Long studyId,
                                     @Param("participantId") Long participantId,
                                     @Param("actorUserId") Long actorUserId,
                                     @Param("occurredAt") Instant occurredAt,
                                     @Param("pending") WithdrawalRequestStatus pending,
                                     @Param("completed") WithdrawalRequestStatus completed);

    /**
     * Cancela automaticamente solicitações {@code PENDING} do estudo ao encerrar ({@code CLOSED})
     * ou cancelar ({@code CANCELLED}) o estudo.
     *
     * @param studyId identificador do estudo
     * @param actorUserId pesquisador responsável que alterou o estado do estudo
     * @param occurredAt instante da transição
     * @param pending estado pendente a cancelar
     * @param cancelled estado final de cancelamento automático
     * @return quantidade de solicitações atualizadas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE WithdrawalRequest r SET r.status = :cancelled, r.resolvedByUserId = :actorUserId, "
            + "r.resolvedAt = :occurredAt "
            + "WHERE r.studyId = :studyId AND r.status = :pending")
    int cancelPendingByStudy(@Param("studyId") Long studyId,
                             @Param("actorUserId") Long actorUserId,
                             @Param("occurredAt") Instant occurredAt,
                             @Param("pending") WithdrawalRequestStatus pending,
                             @Param("cancelled") WithdrawalRequestStatus cancelled);
}
