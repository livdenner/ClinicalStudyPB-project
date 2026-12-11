package clinicalstudypb.patients.api;

import clinicalstudypb.candidates.domain.CandidateStatus;
import clinicalstudypb.participants.domain.ParticipantStatus;
import clinicalstudypb.patients.domain.PatientStudySummary;
import clinicalstudypb.studies.domain.StudyStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Representação JSON do resumo de candidatura e eventual participação de um paciente em um estudo.
 *
 * @param studyId identificador do estudo
 * @param studyTitle título do estudo
 * @param studyStatus situação atual do estudo
 * @param candidateId identificador da candidatura
 * @param candidateStatus situação consolidada da candidatura
 * @param participantId identificador da participação quando já incluído; omitido caso contrário
 * @param participationStatus situação da participação quando já incluído; omitida caso contrário
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(name = "PatientStudySummary", requiredProperties = {
    "studyId", "studyTitle", "studyStatus", "candidateId", "candidateStatus"
})
public record PatientStudySummaryResponse(
        Long studyId,
        String studyTitle,
        StudyStatus studyStatus,
        Long candidateId,
        CandidateStatus candidateStatus,
        Long participantId,
        ParticipantStatus participationStatus) {

    /**
     * Converte o resumo de domínio para o contrato HTTP.
     *
     * @param summary resumo de candidatura/participação no estudo
     * @return representação serializável em JSON
     */
    public static PatientStudySummaryResponse from(PatientStudySummary summary) {
        return new PatientStudySummaryResponse(
                summary.studyId(),
                summary.studyTitle(),
                summary.studyStatus(),
                summary.candidateId(),
                summary.candidateStatus(),
                summary.participantId(),
                summary.participationStatus());
    }
}
