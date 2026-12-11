package clinicalstudypb.monitoring.domain;

import clinicalstudypb.studies.domain.StudyStatus;
import java.time.LocalDate;

/**
 * Fotografia resumida dos metadados de um estudo usada no monitoramento (RF21/RF22).
 *
 * @param studyId identificador do estudo
 * @param studyTitle título do estudo
 * @param studyStatus estado atual do estudo
 * @param startDate data de início do estudo
 * @param endDate data de término do estudo
 * @param participantLimit limite máximo de participantes
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record StudySnapshot(
        Long studyId,
        String studyTitle,
        StudyStatus studyStatus,
        LocalDate startDate,
        LocalDate endDate,
        Integer participantLimit) {
}
