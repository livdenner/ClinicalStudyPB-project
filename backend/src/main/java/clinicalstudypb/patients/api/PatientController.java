package clinicalstudypb.patients.api;

import clinicalstudypb.patients.application.PatientService;
import clinicalstudypb.patients.domain.PatientAccountStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expõe a gestão dedicada de contas {@code PARTICIPANT} exclusiva do coordenador
 * (Backlog 2.2, 2.3 e 2.4 — T32.2), mantendo isolamento total frente a {@code /api/users}.
 *
 * @author Lucas N. de Araújo
 * @since 2026-11-30
 * @version 0.0.1
 */
@RestController
@RequestMapping("/api/patients")
@Tag(name = "Pacientes", description = "Gestão de contas de pacientes/candidatos pelo coordenador")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('COORDINATOR')")
public class PatientController {

    private final PatientService patientService;

    /**
     * Recebe o serviço transacional de gestão de pacientes.
     *
     * @param patientService serviço de consulta, desativação segura e arquivamento lógico
     */
    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    /**
     * Lista exclusivamente contas {@code PARTICIPANT} com situação derivada e histórico por estudo.
     *
     * @param status filtro opcional pela situação derivada da conta
     * @param search busca textual parcial (case-insensitive) por nome ou e-mail
     * @return contas ordenadas por nome (case-insensitive) e {@code userId} crescente
     */
    @GetMapping
    @Operation(summary = "Lista contas de pacientes/candidatos com resumo de estudos (Backlog 2.2, T32.2)",
            description = "Somente COORDINATOR. Lista apenas contas PARTICIPANT ordenadas por nome e userId, "
                    + "com histórico completo de candidaturas/participações por estudo.",
            responses = {
                @ApiResponse(responseCode = "200", description = "Contas de pacientes/candidatos encontradas",
                        content = @Content(array = @ArraySchema(
                                schema = @Schema(implementation = PatientAccountResponse.class)))),
                @ApiResponse(responseCode = "400", description = "Parâmetro de filtro inválido"),
                @ApiResponse(responseCode = "401", description = "Token ausente ou inválido"),
                @ApiResponse(responseCode = "403", description = "Perfil sem permissão")
            })
    public List<PatientAccountResponse> list(
            @Parameter(description = "Filtra pela situação derivada da conta PARTICIPANT")
            @RequestParam(required = false) PatientAccountStatus status,
            @Parameter(description = "Busca textual parcial (case-insensitive) por nome ou e-mail")
            @RequestParam(required = false) String search) {
        return patientService.list(status, search).stream()
                .map(PatientAccountResponse::from)
                .toList();
    }

    /**
     * Desativa com segurança uma conta {@code PARTICIPANT} sem exclusão física, bloqueando quando
     * houver participação {@code ACTIVE} em qualquer estudo.
     *
     * @param userId identificador da conta do paciente
     * @return conta atualizada em situação {@code DEACTIVATED} com histórico preservado
     */
    @PostMapping("/{userId}/deactivate")
    @Operation(summary = "Desativa com segurança uma conta de paciente (Backlog 2.3, T32.2)",
            description = "Somente COORDINATOR. Bloqueia com 409 PATIENT_HAS_ACTIVE_PARTICIPATION se existir "
                    + "participação ACTIVE em qualquer estudo; invalida convites pendentes e preserva histórico.",
            responses = {
                @ApiResponse(responseCode = "200",
                        description = "Conta do paciente desativada com histórico preservado",
                        content = @Content(schema = @Schema(implementation = PatientAccountResponse.class))),
                @ApiResponse(responseCode = "401", description = "Token ausente ou inválido"),
                @ApiResponse(responseCode = "403", description = "Perfil sem permissão"),
                @ApiResponse(responseCode = "404", description = "Usuário inexistente ou não é PARTICIPANT"),
                @ApiResponse(responseCode = "409",
                        description = "PATIENT_ALREADY_DEACTIVATED ou PATIENT_HAS_ACTIVE_PARTICIPATION")
            })
    public PatientAccountResponse deactivate(@PathVariable Long userId) {
        return PatientAccountResponse.from(patientService.deactivate(userId));
    }

    /**
     * Arquiva logicamente ({@code archivedAt}) uma conta {@code PARTICIPANT} em estado {@code EXPIRED}.
     *
     * @param userId identificador da conta do paciente
     * @return conta atualizada em situação {@code ARCHIVED}
     */
    @PostMapping("/{userId}/archive-expired")
    @Operation(summary = "Arquiva conta de paciente nunca ativada com convite expirado (Backlog 2.4, T32.2)",
            description = "Somente COORDINATOR. Marca archivedAt em contas EXPIRED, invalida o convite pendente "
                    + "e preserva candidaturas sem exclusão física.",
            responses = {
                @ApiResponse(responseCode = "200", description = "Conta expirada arquivada logicamente",
                        content = @Content(schema = @Schema(implementation = PatientAccountResponse.class))),
                @ApiResponse(responseCode = "401", description = "Token ausente ou inválido"),
                @ApiResponse(responseCode = "403", description = "Perfil sem permissão"),
                @ApiResponse(responseCode = "404", description = "Usuário inexistente ou não é PARTICIPANT"),
                @ApiResponse(responseCode = "409", description = "PATIENT_NOT_EXPIRED")
            })
    public PatientAccountResponse archiveExpired(@PathVariable Long userId) {
        return PatientAccountResponse.from(patientService.archiveExpired(userId));
    }
}
