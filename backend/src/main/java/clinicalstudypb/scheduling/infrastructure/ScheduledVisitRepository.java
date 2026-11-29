package clinicalstudypb.scheduling.infrastructure;

import clinicalstudypb.scheduling.domain.ScheduledVisit;
import clinicalstudypb.scheduling.domain.ScheduledVisitStatus;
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
 * Repositório JPA para persistência e consulta de visitas agendadas.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-13
 * @version 0.0.1
 */
public interface ScheduledVisitRepository extends Repository<ScheduledVisit, Long> {

    /**
     * Verifica se há agendamentos pendentes no estudo.
     *
     * @param studyId estudo consultado
     * @param status estado procurado
     * @return verdadeiro quando existe ao menos um registro
     */
    boolean existsByStudyIdAndStatus(Long studyId, ScheduledVisitStatus status);

    /**
     * Cancela apenas visitas pendentes e incrementa a versão para invalidar ETags anteriores.
     *
     * @param studyId estudo cancelado
     * @param actorUserId autor da mudança
     * @param occurredAt instante da mudança
     * @param note motivo registrado nas visitas
     * @param scheduled estado pendente que será cancelado
     * @param cancelled estado final aplicado após o cancelamento
     * @return quantidade de visitas canceladas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE ScheduledVisit v SET v.status = :cancelled, v.outcomeByUserId = :actorUserId, "
            + "v.outcomeAt = :occurredAt, v.outcomeNote = :note, v.version = v.version + 1 "
            + "WHERE v.studyId = :studyId AND v.status = :scheduled")
    int cancelPendingByStudy(@Param("studyId") Long studyId,
                             @Param("actorUserId") Long actorUserId,
                             @Param("occurredAt") Instant occurredAt,
                             @Param("note") String note,
                             @Param("scheduled") ScheduledVisitStatus scheduled,
                             @Param("cancelled") ScheduledVisitStatus cancelled);

    /**
     * Cancela as visitas pendentes do participante com data posterior ao corte informado,
     * incrementando a versão para invalidar ETags anteriores (RF16).
     *
     * @param studyId estudo do participante
     * @param participantId participante retirado
     * @param actorUserId autor da retirada
     * @param occurredAt instante da retirada; também é o corte de "visita futura"
     * @param note motivo registrado nas visitas
     * @param scheduled estado pendente que será cancelado
     * @param cancelled estado final aplicado
     * @return quantidade de visitas canceladas
     */
    @Modifying(flushAutomatically = true)
    @Query("UPDATE ScheduledVisit v SET v.status = :cancelled, v.outcomeByUserId = :actorUserId, "
            + "v.outcomeAt = :occurredAt, v.outcomeNote = :note, v.version = v.version + 1 "
            + "WHERE v.studyId = :studyId AND v.participantId = :participantId "
            + "AND v.status = :scheduled AND v.scheduledAt > :occurredAt")
    int cancelFutureByParticipant(@Param("studyId") Long studyId,
                                  @Param("participantId") Long participantId,
                                  @Param("actorUserId") Long actorUserId,
                                  @Param("occurredAt") Instant occurredAt,
                                  @Param("note") String note,
                                  @Param("scheduled") ScheduledVisitStatus scheduled,
                                  @Param("cancelled") ScheduledVisitStatus cancelled);

    /**
     * Persiste e força descarga imediata para validar o índice de duplicidade ativa.
     *
     * @param scheduledVisit agendamento a persistir
     * @return agendamento persistido com identificador e versão
     */
    ScheduledVisit saveAndFlush(ScheduledVisit scheduledVisit);

    /**
     * Verifica se o participante já possui agendamento nos estados informados para a visita prevista.
     *
     * @param participantId identificador do participante
     * @param plannedVisitId identificador da visita prevista
     * @param statuses estados que impedem novo agendamento
     * @return {@code true} quando há agendamento bloqueante
     */
    boolean existsByParticipantIdAndPlannedVisitIdAndStatusIn(
            Long participantId,
            Long plannedVisitId,
            Collection<ScheduledVisitStatus> statuses);

    /**
     * Verifica se há outro agendamento bloqueante do participante para a mesma visita prevista,
     * desconsiderando uma visita específica (usado no aceite atômico de reagendamento).
     *
     * @param participantId identificador do participante
     * @param plannedVisitId identificador da visita prevista
     * @param statuses estados que impedem novo agendamento
     * @param excludedId identificador da visita desconsiderada
     * @return {@code true} quando há outro agendamento bloqueante
     */
    boolean existsByParticipantIdAndPlannedVisitIdAndStatusInAndIdNot(
            Long participantId,
            Long plannedVisitId,
            Collection<ScheduledVisitStatus> statuses,
            Long excludedId);

    /**
     * Consulta somente estudo e participação de uma visita se ela pertencer à conta informada,
     * sem carregar a entidade no contexto JPA antes do bloqueio pessimista.
     *
     * @param id identificador do agendamento
     * @param participantIds participações da conta autenticada
     * @return escopo da visita ou vazio
     */
    @Query("SELECT new clinicalstudypb.scheduling.infrastructure.ScheduledVisitScope(v.studyId, v.participantId) "
            + "FROM ScheduledVisit v WHERE v.id = :id AND v.participantId IN :participantIds")
    Optional<ScheduledVisitScope> findScopeByIdAndParticipantIdIn(
            @Param("id") Long id,
            @Param("participantIds") Collection<Long> participantIds);

    /**
     * Carrega um conjunto de agendamentos pelos seus identificadores.
     *
     * @param ids identificadores desejados
     * @return visitas encontradas
     */
    List<ScheduledVisit> findByIdIn(Collection<Long> ids);

    /**
     * Busca um agendamento garantindo que pertença ao estudo e ao participante da rota.
     *
     * @param id identificador do agendamento
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @return agendamento correspondente ou vazio
     */
    Optional<ScheduledVisit> findByIdAndStudyIdAndParticipantId(Long id, Long studyId, Long participantId);

    /**
     * Bloqueia o agendamento que pertence ao estudo e ao participante da rota.
     *
     * @param id identificador do agendamento
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @return visita bloqueada ou vazio
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM ScheduledVisit v WHERE v.id = :id AND v.studyId = :studyId "
            + "AND v.participantId = :participantId")
    Optional<ScheduledVisit> findByIdAndStudyIdAndParticipantIdForUpdate(
            @Param("id") Long id,
            @Param("studyId") Long studyId,
            @Param("participantId") Long participantId);

    /**
     * Lista todos os agendamentos do estudo ordenados cronologicamente.
     *
     * @param studyId identificador do estudo
     * @return lista ordenada por instante agendado e identificador
     */
    List<ScheduledVisit> findByStudyIdOrderByScheduledAtAscIdAsc(Long studyId);

    /**
     * Lista os agendamentos do estudo filtrados por estado.
     *
     * @param studyId identificador do estudo
     * @param status estado desejado
     * @return lista ordenada por instante agendado e identificador
     */
    List<ScheduledVisit> findByStudyIdAndStatusOrderByScheduledAtAscIdAsc(
            Long studyId,
            ScheduledVisitStatus status);

    /**
     * Lista os agendamentos de um participante dentro do estudo.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @return lista ordenada por instante agendado e identificador
     */
    List<ScheduledVisit> findByStudyIdAndParticipantIdOrderByScheduledAtAscIdAsc(
            Long studyId,
            Long participantId);

    /**
     * Lista os agendamentos de um participante dentro do estudo filtrados por estado.
     *
     * @param studyId identificador do estudo
     * @param participantId identificador do participante
     * @param status estado desejado
     * @return lista ordenada por instante agendado e identificador
     */
    List<ScheduledVisit> findByStudyIdAndParticipantIdAndStatusOrderByScheduledAtAscIdAsc(
            Long studyId,
            Long participantId,
            ScheduledVisitStatus status);

    /**
     * Lista os agendamentos de um conjunto de participações, em qualquer estudo (RF18, T23.1).
     *
     * @param participantIds participações da conta autenticada
     * @return lista ordenada por instante agendado e identificador
     */
    List<ScheduledVisit> findByParticipantIdInOrderByScheduledAtAscIdAsc(Collection<Long> participantIds);
}
