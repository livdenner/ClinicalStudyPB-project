package clinicalstudypb.users.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;

/**
 * Representa um usuário persistido na tabela {@code users}.
 * O hash da senha permanece interno e não compõe a resposta da API.
 *
 * @author Lucas N. de Araújo
 * @since 2026-10-21
 * @version 0.0.1
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private UserRole role;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "activation_pending", nullable = false)
    private boolean activationPending;

    @Column(name = "archived_at")
    private Instant archivedAt;

    /** Construtor exigido pela JPA para reconstruir a entidade do banco. */
    protected User() {
    }

    /**
     * Cria um usuário ativo com senha já codificada.
     *
     * @param name nome do usuário
     * @param email e-mail único do usuário
     * @param passwordHash hash da senha, nunca a senha em texto puro
     * @param role perfil de acesso inicial
     */
    public User(String name, String email, String passwordHash, UserRole role) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    /**
     * Cria uma conta de participante que só poderá entrar após a ativação.
     *
     * @param name nome do participante
     * @param email e-mail normalizado da conta
     * @param passwordHash hash aleatório inutilizável até a ativação
     * @return nova conta participante inativa e pendente de ativação
     */
    public static User invitedParticipant(String name, String email, String passwordHash) {
        User user = new User(name, email, passwordHash, UserRole.PARTICIPANT);
        user.active = false;
        user.activationPending = true;
        return user;
    }

    /**
     * Consulta o identificador do usuário.
     *
     * @return identificador gerado pelo banco
     */
    public Long getId() {
        return this.id;
    }

    /**
     * Consulta o nome do usuário.
     *
     * @return nome cadastrado
     */
    public String getName() {
        return this.name;
    }

    /**
     * Consulta o e-mail do usuário.
     *
     * @return e-mail cadastrado
     */
    public String getEmail() {
        return this.email;
    }

    /**
     * Consulta o hash interno para validar a senha durante a autenticação.
     * O hash não deve ser incluído em respostas da API.
     *
     * @return hash codificado da senha
     */
    public String getPasswordHash() {
        return this.passwordHash;
    }

    /**
     * Consulta o perfil de acesso do usuário.
     *
     * @return perfil de acesso do usuário
     */
    public UserRole getRole() {
        return this.role;
    }

    /**
     * Informa se o usuário pode ser considerado ativo.
     *
     * @return {@code true} quando o usuário está ativo
     */
    public boolean isActive() {
        return this.active;
    }

    /**
     * Informa se a conta aguarda ativação por convite.
     *
     * @return {@code true} enquanto a ativação inicial estiver pendente
     */
    public boolean isActivationPending() {
        return activationPending;
    }

    /**
     * Retorna o instante de arquivamento lógico de uma conta nunca ativada, quando houver.
     *
     * @return instante de arquivamento ou {@code null}
     */
    public Instant getArchivedAt() {
        return archivedAt;
    }

    /**
     * Informa se a conta participante foi arquivada logicamente após expiração do convite.
     *
     * @return {@code true} quando {@code archivedAt} está preenchido
     */
    public boolean isArchived() {
        return archivedAt != null;
    }

    /** Inicia o primeiro acesso sem encerrar a obrigação de definir uma senha. */
    public void beginActivation() {
        if (role != UserRole.PARTICIPANT || !activationPending || archivedAt != null) {
            throw new IllegalStateException("A conta não possui ativação pendente.");
        }
        this.active = true;
    }

    /** Reverte o início do primeiro acesso quando o convite é invalidado antes da definição de senha. */
    public void suspendPendingActivation() {
        if (role != UserRole.PARTICIPANT || !activationPending) {
            throw new IllegalStateException("A conta não possui ativação pendente.");
        }
        this.active = false;
    }

    /**
     * Arquiva logicamente uma conta de participante nunca ativada cujo convite expirou.
     *
     * @param archivedAt instante do arquivamento atribuído pelo servidor
     */
    public void archiveExpired(Instant archivedAt) {
        if (role != UserRole.PARTICIPANT || !activationPending) {
            throw new IllegalStateException("Apenas contas de participantes nunca ativadas podem ser arquivadas.");
        }
        this.active = false;
        this.archivedAt = Objects.requireNonNull(archivedAt, "Instante de arquivamento obrigatório.");
    }

    /** Limpa a marcação de arquivamento ao emitir um novo convite para a conta. */
    public void clearArchivedAt() {
        this.archivedAt = null;
    }

    /** Marca o usuário como ativo. */
    public void activate() {
        this.active = true;
        this.activationPending = false;
        this.archivedAt = null;
    }

    /** Marca o usuário como inativo sem remover seu registro. */
    public void deactivate() {
        this.active = false;
        this.activationPending = false;
        this.archivedAt = null;
    }

    /**
     * Atualiza os dados básicos após a validação feita pelo serviço.
     *
     * @param name novo nome
     * @param email novo e-mail
     */
    public void updateDetails(String name, String email) {
        this.name = name;
        this.email = email;
    }

    /**
     * Altera o perfil de acesso do usuário.
     *
     * @param role novo perfil
     */
    public void changeRole(UserRole role) {
        this.role = role;
    }

    /**
     * Atualiza o hash da senha do usuário.
     *
     * @param passwordHash novo hash codificado da senha
     */
    public void changePassword(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
