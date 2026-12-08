import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Navigate } from "react-router-dom";
import {
    IndicadoresMonitoramento,
    PendenciasMonitoramento,
} from "../../components/dashboard/CardsMonitoramento";
import { TabelaEstudos } from "../../components/dashboard/TabelaEstudos";
import { BotaoAtualizar } from "../../components/ui/BotaoAtualizar";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { canRoleAccessPath } from "../../config/navigation";
import { useAuth } from "../../context/AuthContext";
import { ApiClientError } from "../../services/api/apiClient";
import { obterPainelMonitoramento } from "../../services/monitoramento";
import type { MetricasEstudoApi, PainelMonitoramentoApi } from "../../types/monitoramento";
import { obterMensagemErroApi } from "../../utils/erros-api";
import { formatarHorarioAgendamento } from "../../utils/agendamento";
import { ForbiddenPage } from "../forbidden";

export function VisaoGeralPage() {
    const { session } = useAuth();
    if (!session) return <Navigate to="/login" replace />;
    if (!canRoleAccessPath(session.user.role, "/dashboard")) return <ForbiddenPage />;

    return <PainelMonitoramento key={session.accessToken} token={session.accessToken} />;
}

function PainelMonitoramento({ token }: { token: string }) {
    const [dados, setDados] = useState<PainelMonitoramentoApi | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [tentativa, setTentativa] = useState(0);
    const [studyId, setStudyId] = useState<number>();
    const [seletorAberto, setSeletorAberto] = useState(false);
    const [buscaEstudo, setBuscaEstudo] = useState("");
    const [estudos, setEstudos] = useState<Pick<MetricasEstudoApi, "studyId" | "studyTitle">[]>([]);
    const seletorRef = useRef<HTMLDivElement>(null);
    const estudoSelecionado = estudos.find((estudo) => estudo.studyId === studyId);
    const estudosFiltrados = estudos.filter((estudo) =>
        estudo.studyTitle.toLocaleLowerCase().includes(buscaEstudo.trim().toLocaleLowerCase())
    );

    useEffect(() => {
        if (!seletorAberto) return;
        function fecharAoClicarFora(event: PointerEvent) {
            if (!seletorRef.current?.contains(event.target as Node)) setSeletorAberto(false);
        }
        document.addEventListener("pointerdown", fecharAoClicarFora);
        return () => document.removeEventListener("pointerdown", fecharAoClicarFora);
    }, [seletorAberto]);

    const atualizar = useCallback(() => {
        setErro("");
        setCarregando(true);
        setTentativa((atual) => atual + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        obterPainelMonitoramento(token, studyId, controller.signal)
            .then((resposta) => {
                if (controller.signal.aborted) return;
                setDados(resposta);
                if (studyId === undefined) {
                    setEstudos(
                        resposta.studies.map(({ studyId, studyTitle }) => ({ studyId, studyTitle }))
                    );
                }
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return;
                const mensagemPadrao =
                    "Não foi possível carregar o painel. Verifique a conexão e tente novamente.";
                const mensagem =
                    error instanceof ApiClientError &&
                    (error.status === null || error.status >= 500)
                        ? mensagemPadrao
                        : obterMensagemErroApi(error, mensagemPadrao);
                setErro(
                    mensagem
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setCarregando(false);
            });
        return () => controller.abort();
    }, [token, studyId, tentativa]);

    return (
        <section className="monitoramento flex flex-col gap-5" aria-labelledby="dashboard-heading">
            <header className="flex items-start justify-between gap-4">
                <div>
                    <h1
                        id="dashboard-heading"
                        className="text-[28px] font-bold tracking-tight text-[var(--color-title)]"
                    >
                        Visão geral
                    </h1>
                    <p className="mt-2 text-sm text-[var(--color-muted)]">
                        Acompanhe os indicadores dos estudos clínicos.
                    </p>
                </div>
            </header>

            <div className="monitoramento__filtros">
                <div className="monitoramento__seletor flex flex-col gap-1.5">
                    <label
                        htmlFor="painel-estudo"
                        className="text-sm font-semibold text-[var(--color-title)]"
                    >
                        Escopo do painel
                    </label>
                    <div className="monitoramento__combobox" ref={seletorRef}>
                        <input
                            id="painel-estudo"
                            role="combobox"
                            aria-label="Estudo"
                            aria-expanded={seletorAberto}
                            aria-controls="painel-estudo-opcoes"
                            aria-autocomplete="list"
                            value={
                                seletorAberto
                                    ? buscaEstudo
                                    : (estudoSelecionado?.studyTitle ?? "Todos os estudos")
                            }
                            disabled={carregando || estudos.length === 0}
                            onFocus={() => {
                                setSeletorAberto(true);
                                setBuscaEstudo("");
                            }}
                            onChange={(event) => {
                                setBuscaEstudo(event.target.value);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") setSeletorAberto(false);
                                if (event.key === "Enter" && !buscaEstudo.trim()) {
                                    setStudyId(undefined);
                                    setSeletorAberto(false);
                                    atualizar();
                                }
                            }}
                            placeholder="Todos os estudos"
                            className="h-11 w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-[var(--color-info)] disabled:opacity-60"
                        />
                        {(studyId !== undefined || (seletorAberto && buscaEstudo)) && (
                            <button
                                type="button"
                                className="monitoramento__combobox-limpar"
                                aria-label="Limpar seleção de estudo"
                                onClick={() => {
                                    setStudyId(undefined);
                                    setBuscaEstudo("");
                                    setSeletorAberto(false);
                                    atualizar();
                                }}
                            >
                                ×
                            </button>
                        )}
                        {seletorAberto && (
                            <ul
                                id="painel-estudo-opcoes"
                                role="listbox"
                                className="monitoramento__combobox-opcoes"
                            >
                                <li role="option" aria-selected={studyId === undefined}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStudyId(undefined);
                                            setSeletorAberto(false);
                                            setBuscaEstudo("");
                                            atualizar();
                                        }}
                                    >
                                        Todos os estudos
                                    </button>
                                </li>
                                {estudosFiltrados.map((estudo) => (
                                    <li
                                        key={estudo.studyId}
                                        role="option"
                                        aria-selected={studyId === estudo.studyId}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStudyId(estudo.studyId);
                                                setSeletorAberto(false);
                                                setBuscaEstudo("");
                                                atualizar();
                                            }}
                                        >
                                            {estudo.studyTitle}
                                        </button>
                                    </li>
                                ))}
                                {estudosFiltrados.length === 0 && (
                                    <li className="monitoramento__combobox-vazio">
                                        Nenhum estudo encontrado.
                                    </li>
                                )}
                            </ul>
                        )}
                    </div>
                </div>
                <div className="monitoramento__atualizacao">
                    <div>
                        <p className="text-xs text-[var(--color-muted)]">Última atualização</p>
                        {dados ? (
                            <time
                                className="text-sm font-medium text-[var(--color-text)]"
                                dateTime={dados.generatedAt}
                            >
                                {formatarHorarioAgendamento(dados.generatedAt)}
                            </time>
                        ) : (
                            <p className="text-sm text-[var(--color-muted)]">
                                {carregando ? "Consultando..." : "Atualização indisponível"}
                            </p>
                        )}
                    </div>
                    <BotaoAtualizar
                        rotulo="Atualizar painel"
                        desabilitado={carregando}
                        onAtualizar={atualizar}
                    />
                </div>
            </div>

            {carregando && !dados ? (
                <div role="status" className="flex items-center justify-center gap-3 p-8">
                    <Spinner size="sm" aria-hidden="true" /> Carregando painel...
                </div>
            ) : erro && !dados ? (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                    <ErrorMessage message={erro} />
                    <Button variant="secondary" onPress={atualizar}>
                        Tentar novamente
                    </Button>
                </div>
            ) : dados ? (
                dados.studies.length === 0 ? (
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                        <h2 className="font-semibold text-[var(--color-title)]">
                            Nenhum estudo disponível
                        </h2>
                        <p className="mt-2 text-sm text-[var(--color-muted)]">
                            Cadastre um estudo em Estudos clínicos para começar a acompanhar os
                            indicadores.
                        </p>
                    </div>
                ) : (
                    <>
                        <IndicadoresMonitoramento
                            resumo={dados.summary}
                            estudo={
                                studyId === undefined
                                    ? undefined
                                    : dados.studies.find((estudo) => estudo.studyId === studyId)
                            }
                        />
                        <PendenciasMonitoramento resumo={dados.summary} estudoId={studyId} />
                        <TabelaEstudos estudos={dados.studies} estudoId={studyId} />
                    </>
                )
            ) : null}
        </section>
    );
}
