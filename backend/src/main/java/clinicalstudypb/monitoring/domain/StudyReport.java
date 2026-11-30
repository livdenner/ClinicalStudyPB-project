package clinicalstudypb.monitoring.domain;

import java.time.Instant;
import java.time.LocalDate;

/**
 * Relatório simplificado agregado de um estudo com filtros opcionais de período (RF22).
 *
 * @param generatedAt instante de geração do relatório
 * @param study metadados básicos do estudo consultado
 * @param filterStartDate data inicial do filtro aplicado no fuso {@code America/Fortaleza}, ou {@code null}
 * @param filterEndDate data final do filtro aplicado no fuso {@code America/Fortaleza}, ou {@code null}
 * @param candidates retrato consolidado atual das candidaturas do estudo
 * @param participants métricas agregadas de participantes incluídos no escopo do relatório
 * @param visits métricas agregadas de visitas agendadas no escopo do relatório
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public record StudyReport(
        Instant generatedAt,
        StudySnapshot study,
        LocalDate filterStartDate,
        LocalDate filterEndDate,
        CandidateMetrics candidates,
        ParticipantMetrics participants,
        VisitMetrics visits) {
}
