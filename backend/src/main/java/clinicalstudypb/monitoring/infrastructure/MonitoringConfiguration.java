package clinicalstudypb.monitoring.infrastructure;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configura os componentes de infraestrutura do módulo de monitoramento (RF21/RF22).
 *
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
@Configuration
public class MonitoringConfiguration {

    /** Cria a configuração do módulo de monitoramento. */
    public MonitoringConfiguration() {
    }

    /**
     * Fornece o relógio UTC usado para registrar o instante da fotografia de métricas e avaliar pendências vencidas.
     *
     * @return relógio do sistema em UTC
     */
    @Bean
    public Clock monitoringClock() {
        return Clock.systemUTC();
    }
}
