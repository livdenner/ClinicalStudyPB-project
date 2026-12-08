import { Link } from "react-router-dom";
import { CardPadrao, GradeCards } from "../ui/CardPadrao";
import { Button } from "../ui/Button";
import { SITUACOES_CONTA_PACIENTE, type PacienteApi } from "../../types/paciente";
import { SITUACAO_CANDIDATO_LABELS } from "../../types/candidato";

export type AcaoPaciente = "deactivate" | "archive-expired";

const cores = {
    ACTIVE: "border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success)]",
    PENDING_ACTIVATION:
        "border-[var(--color-warning-border)] bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
    EXPIRED:
        "border-[var(--color-warning-border)] bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
    ARCHIVED:
        "border-[var(--color-neutral-border)] bg-[var(--color-neutral-soft)] text-[var(--color-neutral)]",
    DEACTIVATED:
        "border-[var(--color-neutral-border)] bg-[var(--color-neutral-soft)] text-[var(--color-neutral)]",
};

/** Exibe o estado canônico da conta e todo o histórico de vínculos. @author Lívia */
export function ListaPacientes({
    pacientes,
    onAcao,
}: {
    pacientes: PacienteApi[];
    onAcao: (paciente: PacienteApi, acao: AcaoPaciente) => void;
}) {
    if (!pacientes.length)
        return (
            <p className="py-8 text-center">
                Nenhum paciente encontrado para os filtros selecionados.
            </p>
        );
    return (
        <GradeCards rotulo="Contas de pacientes">
            {pacientes.map((paciente) => {
                const podeDesativar = paciente.accountStatus !== "DEACTIVATED";
                const temRodape = podeDesativar || paciente.hasActiveParticipation;
                return (
                    <li key={paciente.userId}>
                        <CardPadrao
                            titulo={paciente.name}
                            selo={
                                <span
                                    className={`rounded-full border px-2 py-1 text-xs font-semibold ${cores[paciente.accountStatus]}`}
                                >
                                    {SITUACOES_CONTA_PACIENTE[paciente.accountStatus]}
                                </span>
                            }
                            acoes={
                                temRodape ? (
                                    <>
                                        {paciente.hasActiveParticipation && (
                                            <p>
                                                Para desativar esta conta, efetive a retirada nas
                                                participações ativas do estudo.
                                            </p>
                                        )}
                                        {podeDesativar && (
                                            <div>
                                                <Button
                                                    variant="danger"
                                                    onClick={() => onAcao(paciente, "deactivate")}
                                                    aria-label={`Desativar conta: ${paciente.name}`}
                                                >
                                                    Desativar conta
                                                </Button>
                                                {paciente.accountStatus === "EXPIRED" && (
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() =>
                                                            onAcao(paciente, "archive-expired")
                                                        }
                                                        aria-label={`Arquivar conta expirada: ${paciente.name}`}
                                                    >
                                                        Arquivar conta expirada
                                                    </Button>
                                                )}
                                            </div>
                                        )}
                                    </>
                                ) : undefined
                            }
                        >
                            <dl className="card-padrao__dados">
                                <dt>E-mail</dt>
                                <dd className="[overflow-wrap:anywhere]">{paciente.email}</dd>
                                {paciente.activationExpiresAt && (
                                    <>
                                        <dt>Convite válido até</dt>
                                        <dd>
                                            {new Date(paciente.activationExpiresAt).toLocaleString(
                                                "pt-BR",
                                                { timeZone: "America/Fortaleza" }
                                            )}
                                        </dd>
                                    </>
                                )}
                                {paciente.archivedAt && (
                                    <>
                                        <dt>Arquivada em</dt>
                                        <dd>
                                            {new Date(paciente.archivedAt).toLocaleString("pt-BR", {
                                                timeZone: "America/Fortaleza",
                                            })}
                                        </dd>
                                    </>
                                )}
                            </dl>
                            <h4 className="mt-3 font-semibold">Estudos vinculados</h4>
                            {paciente.studies.length ? (
                                <ul className="flex flex-col gap-2">
                                    {paciente.studies.map((estudo) => (
                                        <li key={`${estudo.studyId}-${estudo.candidateId}`}>
                                            <Link
                                                className="underline"
                                                to={`/estudos/${estudo.studyId}`}
                                            >
                                                {estudo.studyTitle}
                                            </Link>
                                            <p className="text-sm">
                                                Candidatura:{" "}
                                                {SITUACAO_CANDIDATO_LABELS[estudo.candidateStatus]}
                                                {estudo.participationStatus &&
                                                    ` · Participação ${estudo.participationStatus === "ACTIVE" ? "ativa" : "retirada"}`}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>Nenhum estudo vinculado.</p>
                            )}
                        </CardPadrao>
                    </li>
                );
            })}
        </GradeCards>
    );
}
