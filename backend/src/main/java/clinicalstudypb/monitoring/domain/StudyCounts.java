package clinicalstudypb.monitoring.domain;

import clinicalstudypb.studies.domain.StudyStatus;
import java.util.List;

/**
 * Quantitativo consolidado de estudos por situação (RF21).
 *
 * @param total total de estudos cadastrados
 * @param planning estudos em planejamento
 * @param recruitment estudos em recrutamento
 * @param execution estudos em execução
 * @param closed estudos encerrados
 * @param cancelled estudos cancelados
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record StudyCounts(
        long total,
        long planning,
        long recruitment,
        long execution,
        long closed,
        long cancelled) {

    /**
     * Retorna contadores zerados para base vazia.
     *
     * @return contagem zerada de estudos
     */
    public static StudyCounts zero() {
        return new StudyCounts(0L, 0L, 0L, 0L, 0L, 0L);
    }

    /**
     * Consolida os quantitativos de estudos a partir da lista carregada do banco.
     *
     * @param studies estudos encontrados no escopo consultado
     * @return totais agregados por situação
     */
    public static StudyCounts from(List<StudySnapshot> studies) {
        if (studies == null || studies.isEmpty()) {
            return zero();
        }
        long planning = 0L;
        long recruitment = 0L;
        long execution = 0L;
        long closed = 0L;
        long cancelled = 0L;
        for (StudySnapshot study : studies) {
            StudyStatus status = study.studyStatus();
            if (status == null) {
                continue;
            }
            switch (status) {
                case PLANNING -> planning++;
                case RECRUITMENT -> recruitment++;
                case EXECUTION -> execution++;
                case CLOSED -> closed++;
                case CANCELLED -> cancelled++;
                default -> { }
            }
        }
        return new StudyCounts(studies.size(), planning, recruitment, execution, closed, cancelled);
    }
}
