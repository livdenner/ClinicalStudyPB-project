package clinicalstudypb.support;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;
import java.io.IOException;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/**
 * Extrai as operações (método HTTP + caminho) de um documento OpenAPI, para comparar o contrato
 * estático backend/openapi.yaml com o /v3/api-docs gerado pelo Springdoc (T27.6).
 *
 * <p>Cada operação vira uma chave {@code "GET /api/studies/{}"}: os nomes dos parâmetros de
 * caminho são normalizados para {@code {}}, porque não fazem parte da URL que o cliente chama e
 * parte das rotas da Release 1 usa {@code {id}} no código e {@code {studyId}} no contrato. Só
 * entram caminhos sob {@code /api}, onde ficam todas as rotas da API.
 *
 * @author Júlia Pamplona
 * @since 2026-12-08
 * @version 0.0.1
 */
public final class OpenApiOperations {

    /** Contrato estático, relativo à pasta backend (diretório de trabalho do Maven). */
    public static final Path CONTRACT = Path.of("openapi.yaml");

    private static final Set<String> HTTP_METHODS =
            Set.of("get", "put", "post", "delete", "options", "head", "patch", "trace");

    private OpenApiOperations() {
    }

    /** Operações do contrato estático em backend/openapi.yaml. */
    public static Set<String> fromContract() throws IOException {
        return fromYaml(CONTRACT);
    }

    /** Operações de um documento OpenAPI em YAML. */
    public static Set<String> fromYaml(Path file) throws IOException {
        return fromDocument(new ObjectMapper(new YAMLFactory()).readTree(file.toFile()));
    }

    /** Operações de um documento OpenAPI já lido (YAML ou JSON). */
    public static Set<String> fromDocument(JsonNode document) {
        JsonNode paths = document.path("paths");
        if (!paths.isObject()) {
            throw new IllegalArgumentException("O documento OpenAPI não tem o objeto 'paths'.");
        }
        Set<String> operations = new TreeSet<>();
        Iterator<Map.Entry<String, JsonNode>> entries = paths.fields();
        while (entries.hasNext()) {
            Map.Entry<String, JsonNode> entry = entries.next();
            String path = entry.getKey();
            if (!path.equals("/api") && !path.startsWith("/api/")) {
                continue;
            }
            Iterator<String> keys = entry.getValue().fieldNames();
            while (keys.hasNext()) {
                String key = keys.next();
                if (HTTP_METHODS.contains(key)) {
                    operations.add(operation(key, path));
                }
            }
        }
        return operations;
    }

    /** Chave normalizada de uma operação: método em maiúsculas e parâmetros de caminho como {}. */
    public static String operation(String method, String path) {
        return method.toUpperCase(Locale.ROOT) + " " + path.replaceAll("\\{[^}/]+}", "{}");
    }
}
