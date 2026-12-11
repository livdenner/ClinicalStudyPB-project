package clinicalstudypb.me.application;

import clinicalstudypb.participants.domain.Participant;
import clinicalstudypb.participants.domain.WithdrawalRequest;
import clinicalstudypb.studies.domain.Study;
import clinicalstudypb.visits.api.PlannedVisitResponse;
import java.util.List;

/**
 * Participação da conta autenticada com os dados públicos do estudo e a solicitação de retirada
 * voluntária mais recente, quando houver (RF17 e RF20).
 *
 * @param participant participação ativa ou retirada
 * @param study estudo da participação
 * @param responsibleName nome do pesquisador responsável pelo estudo
 * @param plannedVisits visitas previstas na ordem do protocolo com suas atividades
 * @param latestWithdrawalRequest solicitação de retirada voluntária mais recente, ou {@code null}
 * @author Allan Guilherme
 * @author Lucas N. de Araújo
 * @since 2026-11-17
 * @version 0.0.2
 */
public record ParticipantStudyView(
        Participant participant,
        Study study,
        String responsibleName,
        List<PlannedVisitResponse> plannedVisits,
        WithdrawalRequest latestWithdrawalRequest) {

    /**
     * Garante lista imutável e não nula de visitas previstas.
     */
    public ParticipantStudyView {
        plannedVisits = plannedVisits == null ? List.of() : List.copyOf(plannedVisits);
    }

    /**
     * Construtor de conveniência para participações sem solicitação de retirada voluntária.
     *
     * @param participant participação ativa ou retirada
     * @param study estudo da participação
     * @param responsibleName nome do pesquisador responsável pelo estudo
     * @param plannedVisits visitas previstas na ordem do protocolo
     */
    public ParticipantStudyView(Participant participant,
                                Study study,
                                String responsibleName,
                                List<PlannedVisitResponse> plannedVisits) {
        this(participant, study, responsibleName, plannedVisits, null);
    }
}
