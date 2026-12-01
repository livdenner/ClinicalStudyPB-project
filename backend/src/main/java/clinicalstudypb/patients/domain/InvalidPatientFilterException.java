package clinicalstudypb.patients.domain;

/**
 * Sinaliza filtro inválido na consulta de contas de pacientes ({@code 400}).
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
public class InvalidPatientFilterException extends RuntimeException {

    /** Parâmetro textual {@code search} excedeu o limite contratual de 120 caracteres. */
    public static final String INVALID_PATIENT_SEARCH = "INVALID_PATIENT_SEARCH";

    private final String code;

    /**
     * Cria a exceção de filtro inválido com código estável e mensagem legível.
     *
     * @param code código contratual do erro de validação
     * @param message orientação sobre o parâmetro inválido
     */
    public InvalidPatientFilterException(String code, String message) {
        super(message);
        this.code = code;
    }

    /**
     * Retorna o código estável da validação violada.
     *
     * @return código do erro
     */
    public String getCode() {
        return code;
    }
}
