package clinicalstudypb.patients.infrastructure;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configura o relógio UTC dedicado ao módulo de gestão de pacientes.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@Configuration
public class PatientConfiguration {

    /**
     * Fornece o relógio UTC substituível nos testes para cálculo de expiração e arquivamento.
     *
     * @return relógio UTC padrão do sistema
     */
    @Bean("patientClock")
    public Clock patientClock() {
        return Clock.systemUTC();
    }
}
