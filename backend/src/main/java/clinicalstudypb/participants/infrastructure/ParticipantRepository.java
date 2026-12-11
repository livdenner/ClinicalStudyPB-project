package clinicalstudypb.participants.infrastructure;

import clinicalstudypb.participants.domain.Participant;
import clinicalstudypb.participants.domain.ParticipantStatus;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Persistência dos vínculos de inclusão de candidatos como participantes.
 *
 * @author Lívia
 * @since 2026-11-08
 * @version 0.0.1
 */
public interface ParticipantRepository extends JpaRepository<Participant, Long> {

    /**
     * Confere a existência do vínculo dentro do estudo indicado.
     *
     * @param studyId estudo do candidato
     * @param candidateId candidato consultado
     * @return verdadeiro se o candidato já foi incluído
     */
    boolean existsByStudyIdAndCandidateId(Long studyId, Long candidateId);

    /**
     * Conta as inclusões persistidas de um estudo.
     *
     * @param studyId estudo consultado
     * @return quantidade de participantes incluídos
     */
    long countByStudyId(Long studyId);

    /**
     * Conta as inclusões persistidas de um estudo com a situação informada.
     *
     * @param studyId estudo consultado
     * @param status situação desejada do participante
     * @return quantidade de participantes na situação informada
     */
    long countByStudyIdAndStatus(Long studyId, ParticipantStatus status);

    /**
     * Lista os vínculos persistidos somente no estudo solicitado.
     *
     * @param studyId estudo consultado
     * @return participantes em ordem estável de inclusão
     */
    List<Participant> findAllByStudyIdOrderByIdAsc(Long studyId);

    /**
     * Busca um vínculo pelo identificador e pelo estudo.
     *
     * @param id participante consultado
     * @param studyId estudo da rota
     * @return vínculo do estudo
     */
    Optional<Participant> findByIdAndStudyId(Long id, Long studyId);

    /**
     * Bloqueia um vínculo participante-estudo para escrita concorrente.
     *
     * @param id participante consultado
     * @param studyId estudo da rota
     * @return vínculo bloqueado no estudo
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Participant p WHERE p.id = :id AND p.studyId = :studyId")
    Optional<Participant> findByIdAndStudyIdForUpdate(@Param("id") Long id, @Param("studyId") Long studyId);

    /**
     * Lista as participações (ativas ou retiradas) das candidaturas de uma conta, da inclusão
     * mais recente para a mais antiga (RF17, T23.1).
     *
     * @param userId conta autenticada dona das candidaturas
     * @return participações da conta; vazio quando nenhuma candidatura foi incluída
     */
    @Query("SELECT p FROM Participant p, Candidate c WHERE c.id = p.candidateId AND c.userId = :userId "
            + "ORDER BY p.includedAt DESC, p.id DESC")
    List<Participant> findAllByAccountOrderByIncludedAtDesc(@Param("userId") Long userId);

    /**
     * Consulta somente o estudo de uma participação caso ela pertença à conta informada,
     * sem pré-carregar a entidade antes do bloqueio pessimista (RF20).
     *
     * @param participantId identificador da participação
     * @param userId conta autenticada dona da candidatura
     * @return identificador do estudo ou vazio
     */
    @Query("SELECT p.studyId FROM Participant p, Candidate c "
            + "WHERE p.id = :participantId AND c.id = p.candidateId AND c.userId = :userId")
    Optional<Long> findStudyIdByIdAndAccount(@Param("participantId") Long participantId,
                                             @Param("userId") Long userId);

    /**
     * Lista apenas os identificadores de participação da conta autenticada sem pré-carregar entidades.
     *
     * @param userId conta autenticada dona das candidaturas
     * @return identificadores das participações da conta
     */
    @Query("SELECT p.id FROM Participant p, Candidate c WHERE c.id = p.candidateId AND c.userId = :userId")
    List<Long> findIdsByAccount(@Param("userId") Long userId);
}
