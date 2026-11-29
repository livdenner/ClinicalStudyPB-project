package clinicalstudypb.monitoring.domain;

/**
 * Indica filtro inválido nas consultas de acompanhamento e relatório (RF21/RF22).
 *
 * @author Júlio
 * @since 2026-11-29
 * @version 0.0.1
 */
public class InvalidMonitoringFilterException extends RuntimeException {

    /** Código estável de erro da API associado à validação. */
    private final String code;

    /**
     * Constrói a exceção com o código contratual e a mensagem explicativa.
     *
     * @param code código estável de erro da API
     * @param message descrição da regra de filtragem violada
     */
    public InvalidMonitoringFilterException(String code, String message) {
        super(message);
        this.code = code;
    }

    /**
     * Consulta o código contratual associado ao erro de validação.
     *
     * @return código de erro estável
     */
    public String getCode() {
        return code;
    }
}
