package clinicalstudypb.monitoring.application;

import clinicalstudypb.monitoring.domain.CandidateMetrics;
import clinicalstudypb.monitoring.domain.InvalidMonitoringFilterException;
import clinicalstudypb.monitoring.domain.MonitoringDashboard;
import clinicalstudypb.monitoring.domain.MonitoringSummary;
import clinicalstudypb.monitoring.domain.ParticipantMetrics;
import clinicalstudypb.monitoring.domain.StudyCounts;
import clinicalstudypb.monitoring.domain.StudyMonitoringMetrics;
import clinicalstudypb.monitoring.domain.StudySnapshot;
import clinicalstudypb.monitoring.domain.VisitMetrics;
import clinicalstudypb.monitoring.infrastructure.MonitoringMetricsRepository;
import clinicalstudypb.monitoring.infrastructure.MonitoringMetricsRepository.ScopedMetrics;
import clinicalstudypb.shared.ResourceNotFoundException;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Monta os indicadores gerenciais consolidados e por estudo do painel de acompanhamento (RF21).
 *
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Service
public class MonitoringService {

    private final MonitoringMetricsRepository repository;
    private final Clock clock;

    /**
     * Recebe o repositório agregado e o relógio UTC para geração das métricas.
     *
     * @param repository consultas agregadas de estudos, candidatos, participantes e visitas
     * @param clock relógio UTC substituível nos testes
     */
    public MonitoringService(
            MonitoringMetricsRepository repository,
            @Qualifier("monitoringClock") Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    /**
     * Consulta o painel consolidado e o detalhamento por estudo em transação {@code REPEATABLE_READ}
     * somente leitura, garantindo fotografia consistente entre todas as tabelas consultadas.
     *
     * @param studyId identificador opcional do estudo para filtragem
     * @return painel consolidado com {@code generatedAt} e métricas reais do banco
     */
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public MonitoringDashboard getDashboard(Long studyId) {
        if (studyId != null && studyId < 1L) {
            throw new InvalidMonitoringFilterException(
                    "INVALID_STUDY_ID",
                    "O identificador do estudo deve ser um inteiro positivo.");
        }
        Instant generatedAt = clock.instant().truncatedTo(ChronoUnit.MICROS);
        List<StudySnapshot> studies = repository.findStudies(studyId);
        if (studyId != null && studies.isEmpty()) {
            throw new ResourceNotFoundException("Estudo não encontrado: " + studyId);
        }
        if (studies.isEmpty()) {
            return MonitoringDashboard.empty(generatedAt);
        }

        ScopedMetrics<CandidateMetrics> candidates = repository.aggregateCandidates(studyId);
        ScopedMetrics<ParticipantMetrics> participants = repository.aggregateParticipants(studyId, null, null);
        ScopedMetrics<VisitMetrics> visits = repository.aggregateVisits(studyId, generatedAt, null, null);

        List<StudyMonitoringMetrics> studyItems = studies.stream()
                .map(study -> new StudyMonitoringMetrics(
                        study,
                        candidates.byStudy().getOrDefault(study.studyId(), CandidateMetrics.zero()),
                        participants.byStudy().getOrDefault(study.studyId(), ParticipantMetrics.zero()),
                        visits.byStudy().getOrDefault(study.studyId(), VisitMetrics.zero())))
                .toList();

        MonitoringSummary summary = new MonitoringSummary(
                StudyCounts.from(studies),
                candidates.summary(),
                participants.summary(),
                visits.summary());
        return new MonitoringDashboard(generatedAt, studyId, summary, studyItems);
    }
}
