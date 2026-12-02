package clinicalstudypb.patients.domain;

import clinicalstudypb.candidates.domain.CandidateStatus;
import clinicalstudypb.participants.domain.ParticipantStatus;
import clinicalstudypb.studies.domain.StudyStatus;

/**
 * Resumo de candidatura e eventual participação de uma conta de paciente em um estudo clínico.
 *
 * @param studyId identificador do estudo
 * @param studyTitle título do estudo
 * @param studyStatus situação atual do estudo
 * @param candidateId identificador da candidatura
 * @param candidateStatus situação consolidada da candidatura
 * @param participantId identificador da participação quando incluído, ou {@code null}
 * @param participationStatus situação da participação quando incluído, ou {@code null}
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
public record PatientStudySummary(
        Long studyId,
        String studyTitle,
        StudyStatus studyStatus,
        Long candidateId,
        CandidateStatus candidateStatus,
        Long participantId,
        ParticipantStatus participationStatus) {
}
