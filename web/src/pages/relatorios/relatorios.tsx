import { useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button, Spinner, toast } from "@heroui/react";
import { Navigate } from "react-router-dom";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { canRoleAccessPath } from "../../config/navigation";
import { useAuth } from "../../context/AuthContext";
import { listarEstudos } from "../../services/estudos";
import { baixarRelatorioEstudo, obterRelatorioEstudo } from "../../services/relatorios";
import type { EstudoApi } from "../../types/estudo";
import type { RelatorioEstudoApi } from "../../types/relatorio-estudo";
import type { AuthSession } from "../../types/auth";
import { formatarHorarioAgendamento } from "../../utils/agendamento";
import { obterMensagemErroApi } from "../../utils/erros-api";
import { ForbiddenPage } from "../forbidden";

const numero = new Intl.NumberFormat("pt-BR");
const data = new Intl.DateTimeFormat("pt-BR");

function formatarData(valor: string) {
    return data.format(new Date(`${valor}T00:00:00`));
}

function RelatorioConteudo({ relatorio }: { relatorio: RelatorioEstudoApi }) {
    const semDados =
        relatorio.candidates.total + relatorio.participants.total + relatorio.visits.total === 0;
    const cards = [
        ["Candidatos", relatorio.candidates.total, "Candidaturas registradas"],
        ["Participantes", relatorio.participants.total, "Inclusões no período"],
        ["Visitas realizadas", relatorio.visits.done ?? 0, "Desfechos registrados"],
        ["Visitas pendentes", relatorio.visits.pending ?? 0, "Inclui visitas vencidas"],
    ] as const;
    return (
        <>
            <section className="relatorio__contexto" aria-label="Resumo do estudo">
                <div>
                    <p className="text-sm text-[var(--color-muted)]">Estudo selecionado</p>
                    <h2>{relatorio.studyTitle}</h2>
                    <p className="text-sm text-[var(--color-muted)]">
                        Período do estudo: {formatarData(relatorio.studyStartDate)} –{" "}
                        {formatarData(relatorio.studyEndDate)}
                    </p>
                </div>
                <time dateTime={relatorio.generatedAt}>
                    Gerado em {formatarHorarioAgendamento(relatorio.generatedAt)}
                </time>
            </section>
            {semDados ? (
                <section className="relatorio__vazio" aria-label="Relatório sem dados">
                    <h2>Este estudo ainda não tem dados no período selecionado</h2>
                    <p>
                        Quando houver candidaturas, participantes ou visitas, os indicadores
                        aparecerão aqui.
                    </p>
                </section>
            ) : (
                <>
                    <section aria-labelledby="relatorio-indicadores-heading">
                        <h2 id="relatorio-indicadores-heading" className="relatorio__secao-titulo">
                            Resumo do relatório
                        </h2>
                        <div className="relatorio__cards">
                            {cards.map(([titulo, valor, descricao]) => (
                                <article key={titulo} className="relatorio__card">
                                    <h3>{titulo}</h3>
                                    <strong>{numero.format(valor)}</strong>
                                    <p>{descricao}</p>
                                </article>
                            ))}
                        </div>
                    </section>
                    <div className="relatorio__blocos">
                        <section
                            className="relatorio__bloco"
                            aria-labelledby="recrutamento-heading"
                        >
                            <h2 id="recrutamento-heading">Recrutamento</h2>
                            <dl>
                                <div>
                                    <dt>Elegíveis</dt>
                                    <dd>
                                        {numero.format(
                                            relatorio.candidates.byEligibility?.eligible ?? 0
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Não elegíveis</dt>
                                    <dd>
                                        {numero.format(
                                            relatorio.candidates.byEligibility?.ineligible ?? 0
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Avaliações pendentes</dt>
                                    <dd>
                                        {numero.format(
                                            relatorio.candidates.byEligibility?.pending ?? 0
                                        )}
                                    </dd>
                                </div>
                            </dl>
                        </section>
                        <section
                            className="relatorio__bloco"
                            aria-labelledby="acompanhamento-heading"
                        >
                            <h2 id="acompanhamento-heading">Acompanhamento</h2>
                            <dl>
                                <div>
                                    <dt>Participantes ativos</dt>
                                    <dd>{numero.format(relatorio.participants.active ?? 0)}</dd>
                                </div>
                                <div>
                                    <dt>Retirados</dt>
                                    <dd>{numero.format(relatorio.participants.withdrawn ?? 0)}</dd>
                                </div>
                                <div>
                                    <dt>Visitas vencidas</dt>
                                    <dd>{numero.format(relatorio.visits.overduePending ?? 0)}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>
                </>
            )}
        </>
    );
}

export function RelatoriosPage() {
    const { session } = useAuth();
    if (!session) return <Navigate to="/login" replace />;
    if (!canRoleAccessPath(session.user.role, "/relatorios")) return <ForbiddenPage />;
    return <RelatoriosConteudo session={session} />;
}

function RelatoriosConteudo({ session }: { session: AuthSession }) {
    const [estudos, setEstudos] = useState<EstudoApi[]>([]);
    const [estudoId, setEstudoId] = useState("");
    const [seletorAberto, setSeletorAberto] = useState(false);
    const [buscaEstudo, setBuscaEstudo] = useState("");
    const seletorRef = useRef<HTMLDivElement>(null);
    const [inicio, setInicio] = useState("");
    const [fim, setFim] = useState("");
    const [relatorio, setRelatorio] = useState<RelatorioEstudoApi | null>(null);
    const [carregandoEstudos, setCarregandoEstudos] = useState(true);
    const [carregando, setCarregando] = useState(false);
    const [exportando, setExportando] = useState(false);
    const [tentativa, setTentativa] = useState(0);
    const [erro, setErro] = useState("");
    const [erroExportacao, setErroExportacao] = useState("");
    const dataInvalida = Boolean(inicio && fim && inicio > fim);
    const estudoSelecionado = useMemo(
        () => estudos.find((estudo) => String(estudo.id) === estudoId),
        [estudos, estudoId]
    );
    const estudosFiltrados = estudos.filter((estudo) =>
        estudo.title.toLocaleLowerCase().includes(buscaEstudo.trim().toLocaleLowerCase())
    );

    useEffect(() => {
        if (!seletorAberto) return;
        function fecharAoClicarFora(event: PointerEvent) {
            if (!seletorRef.current?.contains(event.target as Node)) setSeletorAberto(false);
        }
        document.addEventListener("pointerdown", fecharAoClicarFora);
        return () => document.removeEventListener("pointerdown", fecharAoClicarFora);
    }, [seletorAberto]);

    useEffect(() => {
        if (!session) return;
        const controller = new AbortController();
        listarEstudos(session.accessToken, controller.signal)
            .then((resposta) => {
                if (!controller.signal.aborted) setEstudos(resposta);
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setErro(obterMensagemErroApi(error, "Não foi possível carregar os estudos."));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setCarregandoEstudos(false);
            });
        return () => controller.abort();
    }, [session, tentativa]);

    useEffect(() => {
        if (!session || !estudoId || dataInvalida) return;
        const controller = new AbortController();
        obterRelatorioEstudo(
            Number(estudoId),
            session.accessToken,
            inicio || undefined,
            fim || undefined,
            controller.signal
        )
            .then((resposta) => {
                if (!controller.signal.aborted) setRelatorio(resposta);
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setErro(obterMensagemErroApi(error, "Não foi possível carregar o relatório."));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setCarregando(false);
            });
        return () => controller.abort();
    }, [session, estudoId, inicio, fim, dataInvalida, tentativa]);

    async function exportarCsv() {
        if (!estudoId || dataInvalida) return;
        setExportando(true);
        setErroExportacao("");
        try {
            const blob = await baixarRelatorioEstudo(
                Number(estudoId),
                session.accessToken,
                inicio || undefined,
                fim || undefined
            );
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `relatorio-estudo-${estudoId}.csv`;
            link.click();
            URL.revokeObjectURL(url);
            toast.success("CSV exportado com sucesso.", {
                description: "O relatório foi baixado para o seu computador.",
            });
        } catch (error) {
            setErroExportacao(obterMensagemErroApi(error, "Não foi possível exportar o CSV."));
        } finally {
            setExportando(false);
        }
    }

    return (
        <section className="relatorio flex flex-col gap-5" aria-labelledby="relatorios-heading">
            <header className="relatorio__cabecalho">
                <div>
                    <h1 id="relatorios-heading">Relatórios</h1>
                    <p>Analise indicadores de recrutamento e acompanhamento por estudo.</p>
                </div>
                <Button
                    variant="primary"
                    isDisabled={!relatorio || dataInvalida || exportando}
                    onPress={exportarCsv}
                >
                    {exportando ? (
                        <Spinner size="sm" aria-hidden="true" />
                    ) : (
                        <Download size={16} aria-hidden="true" />
                    )}{" "}
                    Exportar CSV
                </Button>
            </header>
            <section className="relatorio__filtros" aria-label="Filtros do relatório">
                <label>
                    Estudo
                    <div className="relatorio__combobox" ref={seletorRef}>
                        <input
                            id="relatorio-estudo"
                            role="combobox"
                            aria-label="Estudo"
                            aria-expanded={seletorAberto}
                            aria-controls="relatorio-estudo-opcoes"
                            aria-autocomplete="list"
                            value={seletorAberto ? buscaEstudo : (estudoSelecionado?.title ?? "")}
                            placeholder="Selecione um estudo"
                            disabled={carregandoEstudos || estudos.length === 0}
                            onFocus={() => {
                                setSeletorAberto(true);
                                setBuscaEstudo("");
                            }}
                            onChange={(event) => setBuscaEstudo(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") setSeletorAberto(false);
                            }}
                        />
                        {seletorAberto && (
                            <ul
                                id="relatorio-estudo-opcoes"
                                role="listbox"
                                className="relatorio__combobox-opcoes"
                            >
                                {estudosFiltrados.map((estudo) => (
                                    <li
                                        key={estudo.id}
                                        role="option"
                                        aria-selected={String(estudo.id) === estudoId}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEstudoId(String(estudo.id));
                                                setRelatorio(null);
                                                setErro("");
                                                setErroExportacao("");
                                                setCarregando(true);
                                                setBuscaEstudo("");
                                                setSeletorAberto(false);
                                            }}
                                        >
                                            {estudo.title}
                                        </button>
                                    </li>
                                ))}
                                {estudosFiltrados.length === 0 && (
                                    <li className="relatorio__combobox-vazio">
                                        Nenhum estudo encontrado.
                                    </li>
                                )}
                            </ul>
                        )}
                    </div>
                </label>
                <label>
                    Período inicial
                    <input
                        type="date"
                        value={inicio}
                        onChange={(event) => {
                            setInicio(event.target.value);
                            setErro("");
                            setErroExportacao("");
                            setCarregando(Boolean(estudoId && (!fim || event.target.value <= fim)));
                        }}
                    />
                </label>
                <label>
                    Período final
                    <input
                        type="date"
                        value={fim}
                        onChange={(event) => {
                            setFim(event.target.value);
                            setErro("");
                            setErroExportacao("");
                            setCarregando(
                                Boolean(
                                    estudoId &&
                                    (!inicio || !event.target.value || inicio <= event.target.value)
                                )
                            );
                        }}
                        aria-invalid={dataInvalida}
                    />
                </label>
            </section>
            {dataInvalida && (
                <p className="relatorio__erro-campo" role="alert">
                    A data inicial não pode ser posterior à data final.
                </p>
            )}
            {erroExportacao && <ErrorMessage message={erroExportacao} />}
            {carregandoEstudos && (
                <div
                    role="status"
                    className="flex items-center gap-2 text-sm text-[var(--color-muted)]"
                >
                    <Spinner size="sm" /> Carregando estudos...
                </div>
            )}
            {erro && !carregandoEstudos && (
                <div className="flex items-center justify-between gap-3">
                    <ErrorMessage message={erro} />
                    <Button
                        variant="secondary"
                        onPress={() => {
                            setErro("");
                            setCarregandoEstudos(true);
                            setCarregando(Boolean(estudoId));
                            setTentativa((valor) => valor + 1);
                        }}
                    >
                        Tentar novamente
                    </Button>
                </div>
            )}
            {carregando && (
                <div role="status" className="flex items-center justify-center gap-3 p-8">
                    <Spinner size="sm" /> Carregando relatório...
                </div>
            )}
            {!carregando && !erro && !estudoId && (
                <div className="relatorio__vazio">
                    <h2>Selecione um estudo para gerar o relatório</h2>
                    <p>Escolha um estudo acima para consultar seus indicadores.</p>
                </div>
            )}
            {!carregando && !erro && relatorio && <RelatorioConteudo relatorio={relatorio} />}
            {estudoSelecionado && !relatorio && !carregando && !erro && !dataInvalida && (
                <p className="text-sm text-[var(--color-muted)]">
                    Consultando {estudoSelecionado.title}...
                </p>
            )}
        </section>
    );
}
