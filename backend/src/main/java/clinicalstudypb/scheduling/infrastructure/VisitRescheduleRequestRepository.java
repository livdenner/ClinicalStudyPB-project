package clinicalstudypb.scheduling.infrastructure;

import clinicalstudypb.scheduling.domain.RescheduleRequestStatus;
import clinicalstudypb.scheduling.domain.VisitRescheduleRequest;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Repositório JPA para persistência e consulta de solicitações de reagendamento de visitas (RF19).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-27
 * @version 0.0.1
 */
public interface VisitRescheduleRequestRepository extends Repository<VisitRescheduleRequest, Long> {

    /**
     * Persiste e força descarga imediata para validar o índice único de pedido pendente.
     *
     * @param request solicitação a persistir
     * @return solicitação persistida com identificador e versão
     */
    VisitRescheduleRequest saveAndFlush(VisitRescheduleRequest request);

    /**
     * Verifica se já existe uma solicitação no estado informado para a visita agendada.
     *
     * @param scheduledVisitId identificador da visita agendada
     * @param status estado pesquisado
     * @return {@code true} quando há registro compatível
     */
    boolean existsByScheduledVisitIdAndStatus(Long scheduledVisitId, RescheduleRequestStatus status);

    /**
     * Consulta participante e visita de uma solicitação do estudo sem pré-carregar a entidade no contexto JPA.
     *
     * @param id identificador da solicitação
     * @param studyId identificador do estudo
     * @return escopo da solicitação ou vazio
     */
    @Query("SELECT new clinicalstudypb.scheduling.infrastructure.RescheduleRequestScope("
            + "r.participantId, r.scheduledVisitId) FROM VisitRescheduleRequest r "
            + "WHERE r.id = :id AND r.studyId = :studyId")
    Optional<RescheduleRequestScope> findScopeByIdAndStudyId(
            @Param("id") Long id,
            @Param("studyId") Long studyId);

    /**
     * Bloqueia a solicitação pertencente ao estudo para decisão concorrente.
     *
     * @param id identificador da solicitação
     * @param studyId identificador do estudo
     * @return solicitação bloqueada ou vazio
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM VisitRescheduleRequest r WHERE r.id = :id AND r.studyId = :studyId")
    Optional<VisitRescheduleRequest> findByIdAndStudyIdForUpdate(
            @Param("id") Long id,
            @Param("studyId") Long studyId);

    /**
     * Lista todas as solicitações de reagendamento do estudo.
     *
     * @param studyId identificador do estudo
     * @return solicitações do estudo
     */
    List<VisitRescheduleRequest> findByStudyId(Long studyId);

    /**
     * Lista as solicitações de reagendamento do estudo filtradas por situação.
     *
     * @param studyId identificador do estudo
     * @param status situação desejada
     * @return solicitações compatíveis
     */
    List<VisitRescheduleRequest> findByStudyIdAndStatus(Long studyId, RescheduleRequestStatus status);

    /**
     * Lista as solicitações de reagendamento de um participante no estudo.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @return solicitações do participante
     */
    List<VisitRescheduleRequest> findByStudyIdAndParticipantId(Long studyId, Long participantId);

    /**
     * Lista as solicitações de reagendamento de um participante filtradas por situação.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @param status situação desejada
     * @return solicitações compatíveis
     */
    List<VisitRescheduleRequest> findByStudyIdAndParticipantIdAndStatus(
            Long studyId,
            Long participantId,
            RescheduleRequestStatus status);

    /**
     * Busca a solicitação mais recente vinculada a uma visita agendada.
     *
     * @param scheduledVisitId identificador da visita
     * @return solicitação mais recente ou vazio
     */
    Optional<VisitRescheduleRequest> findFirstByScheduledVisitIdOrderByCreatedAtDescIdDesc(Long scheduledVisitId);

    /**
     * Carrega em lote todas as solicitações das visitas informadas, das mais recentes para as mais antigas.
     *
     * @param scheduledVisitIds identificadores das visitas consultadas
     * @return solicitações ordenadas por criação decrescente e identificador decrescente
     */
    List<VisitRescheduleRequest> findByScheduledVisitIdInOrderByCreatedAtDescIdDesc(
            Collection<Long> scheduledVisitIds);

    /**
     * Cancela automaticamente pedidos pendentes vinculados a uma visita que recebeu desfecho (RF13).
     *
     * @param scheduledVisitId identificador da visita
     * @param occurredAt instante do desfecho
     * @param pending estado pendente a cancelar
     * @param cancelled estado final de cancelamento automático
     * @return quantidade de solicitações atualizadas
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE VisitRescheduleRequest r SET r.status = :cancelled, r.decidedAt = :occurredAt, "
            + "r.version = r.version + 1 "
            + "WHERE r.scheduledVisitId = :scheduledVisitId AND r.status = :pending")
    int cancelPendingByVisit(@Param("scheduledVisitId") Long scheduledVisitId,
                             @Param("occurredAt") Instant occurredAt,
                             @Param("pending") RescheduleRequestStatus pending,
                             @Param("cancelled") RescheduleRequestStatus cancelled);

    /**
     * Cancela automaticamente todos os pedidos pendentes do participante retirado no estudo (RF16).
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante retirado
     * @param occurredAt instante da retirada
     * @param pending estado pendente a cancelar
     * @param cancelled estado final de cancelamento automático
     * @return quantidade de solicitações atualizadas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE VisitRescheduleRequest r SET r.status = :cancelled, r.decidedAt = :occurredAt, "
            + "r.version = r.version + 1 "
            + "WHERE r.studyId = :studyId AND r.participantId = :participantId AND r.status = :pending")
    int cancelPendingByParticipant(@Param("studyId") Long studyId,
                                   @Param("participantId") Long participantId,
                                   @Param("occurredAt") Instant occurredAt,
                                   @Param("pending") RescheduleRequestStatus pending,
                                   @Param("cancelled") RescheduleRequestStatus cancelled);

    /**
     * Cancela automaticamente todos os pedidos pendentes do estudo cancelado (RF07).
     *
     * @param studyId identificador do estudo
     * @param occurredAt instante do cancelamento do estudo
     * @param pending estado pendente a cancelar
     * @param cancelled estado final de cancelamento automático
     * @return quantidade de solicitações atualizadas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE VisitRescheduleRequest r SET r.status = :cancelled, r.decidedAt = :occurredAt, "
            + "r.version = r.version + 1 "
            + "WHERE r.studyId = :studyId AND r.status = :pending")
    int cancelPendingByStudy(@Param("studyId") Long studyId,
                             @Param("occurredAt") Instant occurredAt,
                             @Param("pending") RescheduleRequestStatus pending,
                             @Param("cancelled") RescheduleRequestStatus cancelled);
}
