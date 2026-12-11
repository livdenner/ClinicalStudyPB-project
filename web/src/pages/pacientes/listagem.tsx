import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ForbiddenPage } from "../forbidden";
import { Button } from "../../components/ui/Button";
import { ListaPacientes, type AcaoPaciente } from "../../components/pacientes/ListaPacientes";
import { ModalAcaoPaciente } from "../../components/pacientes/ModalAcaoPaciente";
import { listarPacientes } from "../../services/pacientes";
import { ApiClientError } from "../../services/api/apiClient";
import type { FiltrosPacientes, PacienteApi } from "../../types/paciente";

/** Gestão dedicada de pacientes exclusiva do coordenador (T32.4). @author Lívia */
export function ListagemPacientesPage() {
    const { session } = useAuth();
    if (!session) return <Navigate to="/login" replace />;
    if (session.user.role !== "COORDINATOR") return <ForbiddenPage />;
    return <GestaoPacientes key={session.accessToken} token={session.accessToken} />;
}

function GestaoPacientes({ token }: { token: string }) {
    const [busca, setBusca] = useState("");
    const [situacao, setSituacao] = useState<FiltrosPacientes["status"]>("");
    const [filtros, setFiltros] = useState<FiltrosPacientes>({ search: "", status: "" });
    const [rodada, setRodada] = useState(0);
    const [resultado, setResultado] = useState<{
        chave: string;
        pacientes?: PacienteApi[];
        erro?: string;
    }>();
    const [modal, setModal] = useState<{ paciente: PacienteApi; acao: AcaoPaciente }>();
    const [mensagem, setMensagem] = useState("");
    const chave = JSON.stringify([filtros, rodada]);
    useEffect(() => {
        const controller = new AbortController();
        listarPacientes(filtros, token, controller.signal)
            .then((pacientes) => {
                if (!controller.signal.aborted) setResultado({ chave, pacientes });
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted)
                    setResultado({
                        chave,
                        erro:
                            error instanceof ApiClientError
                                ? error.message
                                : "Não foi possível carregar os pacientes.",
                    });
            });
        return () => controller.abort();
    }, [chave, filtros, token]);
    const atual = resultado?.chave === chave ? resultado : undefined;
    function aplicar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMensagem("");
        setFiltros({ search: busca.trim(), status: situacao });
        setRodada((valor) => valor + 1);
    }
    function atualizarLista() {
        setMensagem("");
        setRodada((valor) => valor + 1);
    }
    function concluir(paciente: PacienteApi) {
        setModal(undefined);
        setMensagem(
            paciente.accountStatus === "ARCHIVED"
                ? "Conta arquivada com sucesso."
                : "Conta desativada com sucesso."
        );
        setRodada((valor) => valor + 1);
    }
    return (
        <section aria-labelledby="titulo-pacientes" className="flex flex-col gap-5">
            <header>
                <h1 id="titulo-pacientes" className="text-2xl font-bold text-[var(--color-title)]">
                    Pacientes
                </h1>
                <p className="text-[var(--color-muted)]">
                    Gerencie as contas de candidatos e participantes e consulte seus estudos
                    vinculados.
                </p>
            </header>
            <form
                onSubmit={aplicar}
                className="rounded-xl border border-[var(--color-border)] bg-white p-4"
            >
                <fieldset disabled={Boolean(modal)} className="flex flex-wrap items-end gap-3">
                    <legend className="sr-only">Filtros de pacientes</legend>
                    <label className="flex min-w-0 flex-1 flex-col gap-1">
                        Buscar por nome ou e-mail
                        <input
                            type="search"
                            maxLength={120}
                            value={busca}
                            onChange={(event) => setBusca(event.target.value)}
                            className="rounded-lg border border-[var(--color-border)] p-2"
                        />
                    </label>
                    <label className="flex flex-col gap-1">
                        Situação da conta
                        <select
                            value={situacao}
                            onChange={(event) =>
                                setSituacao(event.target.value as FiltrosPacientes["status"])
                            }
                            className="rounded-lg border border-[var(--color-border)] p-2"
                        >
                            <option value="">Todas</option>
                            <option value="ACTIVE">Ativas</option>
                            <option value="PENDING_ACTIVATION">Aguardando ativação</option>
                            <option value="EXPIRED">Expiradas</option>
                            <option value="ARCHIVED">Arquivadas</option>
                            <option value="DEACTIVATED">Desativadas</option>
                        </select>
                    </label>
                    <Button type="submit">Aplicar filtros</Button>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                            setMensagem("");
                            setBusca("");
                            setSituacao("");
                            setFiltros({ search: "", status: "" });
                            setRodada((valor) => valor + 1);
                        }}
                    >
                        Limpar filtros
                    </Button>
                    <Button type="button" variant="secondary" onClick={atualizarLista}>
                        Atualizar lista
                    </Button>
                </fieldset>
            </form>
            {mensagem && (
                <p
                    role="status"
                    className="rounded-lg bg-[var(--color-success-soft)] p-3 text-[var(--color-success)]"
                >
                    {mensagem}
                </p>
            )}
            {!atual && <p role="status">Carregando pacientes...</p>}
            {atual?.erro && (
                <div
                    role="alert"
                    className="rounded-lg bg-[var(--color-error-soft)] p-3 text-[var(--color-error)]"
                >
                    <p>{atual.erro}</p>
                    <Button variant="secondary" onClick={atualizarLista}>
                        Tentar novamente
                    </Button>
                </div>
            )}
            {atual?.pacientes && (
                <>
                    <p className="text-sm text-[var(--color-muted)]">
                        {atual.pacientes.length} conta(s) encontrada(s).
                    </p>
                    <ListaPacientes
                        pacientes={atual.pacientes}
                        onAcao={(paciente, acao) => {
                            setMensagem("");
                            setModal({ paciente, acao });
                        }}
                    />
                </>
            )}
            {modal && (
                <ModalAcaoPaciente
                    {...modal}
                    token={token}
                    onFechar={() => setModal(undefined)}
                    onConcluido={concluir}
                />
            )}
        </section>
    );
}
