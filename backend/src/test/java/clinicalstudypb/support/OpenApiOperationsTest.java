package clinicalstudypb.support;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/**
 * Testes da extração de operações usada na checagem de aderência do openapi.yaml (T27.6). Não
 * dependem do banco: provam que a checagem enxerga o contrato real e que uma divergência
 * proposital no YAML (rota removida, método trocado ou caminho alterado) aparece na comparação.
 *
 * @author Júlia Pamplona
 * @since 2026-12-08
 * @version 0.0.1
 */
class OpenApiOperationsTest {

    private static final String DOCUMENT = """
            openapi: 3.0.3
            info: {title: Teste, version: 1.0.0}
            paths:
              /api/studies/{studyId}:
                parameters:
                  - {name: studyId, in: path, required: true, schema: {type: integer}}
                get: {responses: {'200': {description: ok}}}
                put: {responses: {'200': {description: ok}}}
              /api/auth/login:
                summary: Login
                post: {responses: {'200': {description: ok}}}
              /v3/api-docs:
                get: {responses: {'200': {description: ok}}}
            """;

    @TempDir
    Path tempDir;

    @Test
    void extractsMethodsAndNormalizesPathParametersIgnoringNonOperationKeysAndRoutesOutsideApi() throws Exception {
        Set<String> operations = OpenApiOperations.fromYaml(write("contrato.yaml", DOCUMENT));

        assertEquals(Set.of("GET /api/studies/{}", "PUT /api/studies/{}", "POST /api/auth/login"), operations);
        assertEquals("DELETE /api/studies/{}/planned-visits/{}",
                OpenApiOperations.operation("delete", "/api/studies/{id}/planned-visits/{plannedVisitId}"));
    }

    @Test
    void readsTheRealContractWithItsOperations() throws Exception {
        Set<String> contract = OpenApiOperations.fromContract();

        assertTrue(contract.size() > 50, "O openapi.yaml deveria ter dezenas de operações: " + contract.size());
        assertTrue(contract.contains("POST /api/auth/login"));
        assertTrue(contract.contains("GET /api/studies/{}/report.csv"));
        assertTrue(contract.contains("POST /api/patients/{}/deactivate"));
    }

    @Test
    void detectsDeliberateDivergenceInTheContract() throws Exception {
        String original = Files.readString(OpenApiOperations.CONTRACT);
        Set<String> expected = OpenApiOperations.fromContract();
        // Erro proposital: a rota de login muda de caminho no YAML.
        String broken = original.replace("  /api/auth/login:", "  /api/auth/entrar:");

        Set<String> divergent = difference(expected, OpenApiOperations.fromYaml(write("quebrado.yaml", broken)));

        assertEquals(Set.of("POST /api/auth/login"), divergent);
    }

    @Test
    void rejectsDocumentWithoutPaths() throws Exception {
        Path invalid = write("sem-paths.yaml", "openapi: 3.0.3\ninfo: {title: Teste, version: 1.0.0}\n");

        assertThrows(IllegalArgumentException.class, () -> OpenApiOperations.fromYaml(invalid));
    }

    private Path write(String name, String content) throws Exception {
        return Files.writeString(tempDir.resolve(name), content);
    }

    private static Set<String> difference(Set<String> left, Set<String> right) {
        Set<String> result = new TreeSet<>(left);
        result.removeAll(right);
        return result;
    }
}
