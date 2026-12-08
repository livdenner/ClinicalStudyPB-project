import { useEffect, useRef, useState } from "react";
import { Chip } from "@heroui/react";
import { Button } from "../ui/Button";
import { ApiClientError } from "../../services/api/apiClient";
import { obterEstudo } from "../../services/estudos";
import {
    decidirSolicitacaoReagendamento,
    listarSolicitacoesReagendamento,
} from "../../services/solicitacoes-reagendamento";
import type { UserRole } from "../../types/auth";
import type { EstudoApi } from "../../types/estudo";
import type {
    DadosDecisaoReagendamento,
    DecisaoReagendamento,
    ResultadoDecisaoReagendamento,
    SolicitacaoReagendamentoApi,
    StatusSolicitacaoReagendamento,
} from "../../types/solicitacao-reagendamento";
import { formatarHorarioAgendamento } from "../../utils/agendamento";
import { podeDecidirReagendamento, SELOS_REAGENDAMENTO } from "../../utils/reagendamento";
import { ModalDecisaoReagendamento } from "./ModalDecisaoReagendamento";

type Props = {
    estudo: EstudoApi;
    perfil: UserRole;
    token: string;
    participantId?: number;
    atualizacao: string;
    bloqueado: boolean;
    onDecisao: (resultado: ResultadoDecisaoReagendamento) => void;
    onAtualizarAgenda: () => void;
    onEstudoAtualizado: (estudo: EstudoApi) => void;
    onModalAlterado: (aberto: boolean) => void;
};

type Consulta = { chave: string; solicitacoes: SolicitacaoReagendamentoApi[]; erro: string };
type Selecao = { solicitacao: SolicitacaoReagendamentoApi; decisao: DecisaoReagendamento };

/** Consulta e atende pedidos do app com estado canônico e isolamento por estudo/filtros. @author Lívia */
export function SolicitacoesReagendamento({
    estudo,
    perfil,
    token,
    participantId,
    atualizacao,
    bloqueado,
    onDecisao,
    onAtualizarAgenda,
    onEstudoAtualizado,
    onModalAlterado,
}: Props) {
    const [status, setStatus] = useState<StatusSolicitacaoReagendamento | "">("PENDING");
    const [tentativa, setTentativa] = useState(0);
    const [consulta, setConsulta] = useState<Consulta | null>(null);
    const [selecao, setSelecao] = useState<Selecao | null>(null);
    const [feedback, setFeedback] = useState<{ texto: string; classes: string } | null>(null);
    const montadoRef = useRef(true);
    const enviandoRef = useRef(false);
    const habilitado = perfil === "COORDINATOR" || perfil === "RESEARCHER";
    const chave = JSON.stringify([estudo.id, token, status, participantId, tentativa, atualizacao]);

    useEffect(() => {
        montadoRef.current = true;
        return () => {
            montadoRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!habilitado) return;
        const controller = new AbortController();
        listarSolicitacoesReagendamento(
            estudo.id,
            {
                ...(status ? { status } : {}),
                ...(participantId !== undefined ? { participantId } : {}),
            },
            token,
            controller.signal
        )
            .then((solicitacoes) => {
                if (!controller.signal.aborted) setConsulta({ chave, solicitacoes, erro: "" });
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted)
                    setConsulta({
                        chave,
                        solicitacoes: [],
                        erro:
                            error instanceof ApiClientError
                                ? error.message
                                : "Não foi possível consultar os pedidos de reagendamento.",
                    });
            });
        return () => controller.abort();
    }, [chave, estudo.id, token, status, participantId, habilitado]);

    if (!habilitado) return null;
    const consultaAtual = consulta?.chave === chave ? consulta : null;
    const carregando = consultaAtual === null;
    const erro = consultaAtual?.erro ?? "";
    const solicitacoes =
        consultaAtual?.solicitacoes.filter((item) => item.studyId === estudo.id) ?? [];
    const ocupado = bloqueado || Boolean(selecao);

    function abrir(solicitacao: SolicitacaoReagendamentoApi, decisao: DecisaoReagendamento) {
        if (
            bloqueado ||
            carregando ||
            solicitacao.studyId !== estudo.id ||
            !podeDecidirReagendamento(perfil, estudo.status, solicitacao.status, decisao)
        )
            return;
        setFeedback(null);
        setSelecao({ solicitacao, decisao });
        onModalAlterado(true);
    }

    function fechar() {
        if (enviandoRef.current) return;
        setSelecao(null);
        onModalAlterado(false);
    }

    async function confirmar(dados: DadosDecisaoReagendamento) {
        if (
            !selecao ||
            bloqueado ||
            enviandoRef.current ||
            dados.decision !== selecao.decisao ||
            selecao.solicitacao.studyId !== estudo.id ||
            !podeDecidirReagendamento(
                perfil,
                estudo.status,
                selecao.solicitacao.status,
                dados.decision
            )
        ) {
            throw new ApiClientError("Este pedido não está disponível para esta decisão.", {
                status: 409,
            });
        }
        enviandoRef.current = true;
        try {
            const resultado = await decidirSolicitacaoReagendamento(
                selecao.solicitacao,
                dados,
                token
            );
            if (!montadoRef.current) return;
            onDecisao(resultado);
            setSelecao(null);
            onModalAlterado(false);
            setFeedback({
                texto:
                    resultado.request.status === "ACCEPTED"
                        ? "Solicitação de reagendamento aceita."
                        : resultado.request.status === "DECLINED"
                          ? "Solicitação de reagendamento recusada."
                          : `Situação atualizada: ${SELOS_REAGENDAMENTO[resultado.request.status].rotulo}.`,
                classes: SELOS_REAGENDAMENTO[resultado.request.status].classes,
            });
            setTentativa((anterior) => anterior + 1);
        } finally {
            enviandoRef.current = false;
        }
    }

    async function atualizarDados() {
        if (!selecao) return;
        const pedido = selecao.solicitacao;
        const [pedidos, estudoAtual] = await Promise.all([
            listarSolicitacoesReagendamento(
                estudo.id,
                { participantId: pedido.participantId },
                token
            ),
            obterEstudo(estudo.id, token),
        ]);
        if (!montadoRef.current) return;
        const atualizado = pedidos.find(
            (item) => item.id === pedido.id && item.studyId === estudo.id
        );
        if (!atualizado)
            throw new ApiClientError("O pedido não está disponível neste estudo.", { status: 404 });
        setSelecao((anterior) =>
            anterior?.solicitacao.id === pedido.id
                ? { ...anterior, solicitacao: atualizado }
                : anterior
        );
        onEstudoAtualizado(estudoAtual);
        onAtualizarAgenda();
        setTentativa((anterior) => anterior + 1);
    }

    return (
        <section
            aria-labelledby="reagendamentos-heading"
            className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
            <header>
                <h2
                    id="reagendamentos-heading"
                    className="text-lg font-semibold text-[var(--color-title)]"
                >
                    Pedidos de reagendamento
                </h2>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                    Solicitações enviadas pelo aplicativo. O filtro de participante da agenda também
                    se aplica aos pedidos. Horários de Fortaleza.
                </p>
                {perfil === "RESEARCHER" && (
                    <p className="mt-1 text-sm text-[var(--color-muted)]">
                        Consulta de pedidos e decisões. O atendimento é feito pela coordenação.
                    </p>
                )}
            </header>
            <div className="flex flex-wrap items-end gap-3">
                <div className="flex min-w-[180px] flex-col gap-1.5">
                    <label htmlFor="reagendamentos-status" className="text-sm font-medium">
                        Situação do pedido
                    </label>
                    <select
                        id="reagendamentos-status"
                        value={status}
                        disabled={ocupado}
                        onChange={(event) => {
                            setFeedback(null);
                            setStatus(event.target.value as StatusSolicitacaoReagendamento | "");
                        }}
                        className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                    >
                        <option value="">Todas as situações</option>
                        {Object.entries(SELOS_REAGENDAMENTO).map(([valor, selo]) => (
                            <option key={valor} value={valor}>
                                {selo.rotulo}
                            </option>
                        ))}
                    </select>
                </div>
                <Button
                    type="button"
                    variant="secondary"
                    disabled={ocupado || carregando}
                    onClick={() => setTentativa((anterior) => anterior + 1)}
                >
                    Atualizar pedidos
                </Button>
            </div>
            {feedback && (
                <p role="status" className={`rounded-lg p-3 text-sm ${feedback.classes}`}>
                    {feedback.texto}
                </p>
            )}
            {carregando ? (
                <p aria-live="polite" className="text-sm text-[var(--color-muted)]">
                    Carregando pedidos de reagendamento...
                </p>
            ) : erro ? (
                <div className="flex flex-col items-start gap-2">
                    <p role="alert" className="text-sm text-[var(--color-error)]">
                        {erro}
                    </p>
                    <Button
                        type="button"
                        variant="secondary"
                        disabled={ocupado}
                        onClick={() => setTentativa((anterior) => anterior + 1)}
                    >
                        Consultar pedidos novamente
                    </Button>
                </div>
            ) : solicitacoes.length === 0 ? (
                <p className="text-sm text-[var(--color-muted)]">
                    Nenhum pedido de reagendamento para os filtros selecionados.
                </p>
            ) : (
                <ul aria-label="Pedidos de reagendamento do estudo" className="flex flex-col gap-3">
                    {solicitacoes.map((pedido) => {
                        const selo = SELOS_REAGENDAMENTO[pedido.status];
                        return (
                            <li key={pedido.id}>
                                <article
                                    aria-label={`Reagendamento de ${pedido.participantName}: ${pedido.plannedVisitName}`}
                                    className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] p-4 text-sm [overflow-wrap:anywhere]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-semibold text-[var(--color-title)]">
                                                {pedido.participantName}
                                            </h3>
                                            <p>{pedido.plannedVisitName}</p>
                                        </div>
                                        <Chip size="sm" variant="soft" className={selo.classes}>
                                            <Chip.Label>{selo.rotulo}</Chip.Label>
                                        </Chip>
                                    </div>
                                    <dl className="grid gap-2 sm:grid-cols-2">
                                        <div>
                                            <dt className="font-medium">Visita original</dt>
                                            <dd>
                                                <time dateTime={pedido.originalScheduledAt}>
                                                    {formatarHorarioAgendamento(
                                                        pedido.originalScheduledAt
                                                    )}
                                                </time>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="font-medium">Solicitado em</dt>
                                            <dd>
                                                <time dateTime={pedido.createdAt}>
                                                    {formatarHorarioAgendamento(pedido.createdAt)}
                                                </time>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="font-medium">Data sugerida</dt>
                                            <dd>
                                                {pedido.suggestedScheduledAt ? (
                                                    <time dateTime={pedido.suggestedScheduledAt}>
                                                        {formatarHorarioAgendamento(
                                                            pedido.suggestedScheduledAt
                                                        )}
                                                    </time>
                                                ) : (
                                                    "Não informada pelo participante."
                                                )}
                                            </dd>
                                        </div>
                                        {pedido.newScheduledAt && (
                                            <div>
                                                <dt className="font-medium">Novo agendamento</dt>
                                                <dd>
                                                    <time dateTime={pedido.newScheduledAt}>
                                                        {formatarHorarioAgendamento(
                                                            pedido.newScheduledAt
                                                        )}
                                                    </time>
                                                </dd>
                                            </div>
                                        )}
                                        {pedido.decidedAt && (
                                            <div>
                                                <dt className="font-medium">Finalizado em</dt>
                                                <dd>
                                                    <time dateTime={pedido.decidedAt}>
                                                        {formatarHorarioAgendamento(
                                                            pedido.decidedAt
                                                        )}
                                                    </time>
                                                </dd>
                                            </div>
                                        )}
                                    </dl>
                                    <p className="whitespace-pre-wrap">Motivo: {pedido.reason}</p>
                                    {pedido.decisionNote && (
                                        <p className="whitespace-pre-wrap">
                                            Observação da decisão: {pedido.decisionNote}
                                        </p>
                                    )}
                                    {perfil === "COORDINATOR" && pedido.status === "PENDING" && (
                                        <div className="flex flex-wrap gap-2">
                                            {podeDecidirReagendamento(
                                                perfil,
                                                estudo.status,
                                                pedido.status,
                                                "ACCEPTED"
                                            ) && (
                                                <Button
                                                    type="button"
                                                    variant="primary"
                                                    disabled={ocupado || carregando}
                                                    aria-label={`Aceitar reagendamento: ${pedido.participantName} — ${pedido.plannedVisitName}`}
                                                    onClick={() => abrir(pedido, "ACCEPTED")}
                                                >
                                                    Aceitar reagendamento
                                                </Button>
                                            )}
                                            {podeDecidirReagendamento(
                                                perfil,
                                                estudo.status,
                                                pedido.status,
                                                "DECLINED"
                                            ) && (
                                                <Button
                                                    type="button"
                                                    variant="danger"
                                                    disabled={ocupado || carregando}
                                                    aria-label={`Recusar reagendamento: ${pedido.participantName} — ${pedido.plannedVisitName}`}
                                                    onClick={() => abrir(pedido, "DECLINED")}
                                                >
                                                    Recusar reagendamento
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </article>
                            </li>
                        );
                    })}
                </ul>
            )}
            {selecao && (
                <ModalDecisaoReagendamento
                    key={`${selecao.solicitacao.id}:${selecao.decisao}`}
                    solicitacao={selecao.solicitacao}
                    decisao={selecao.decisao}
                    estudo={estudo}
                    permitido={podeDecidirReagendamento(
                        perfil,
                        estudo.status,
                        selecao.solicitacao.status,
                        selecao.decisao
                    )}
                    consultaEmAndamento={bloqueado}
                    onConfirmar={confirmar}
                    onAtualizar={atualizarDados}
                    onFechar={fechar}
                />
            )}
        </section>
    );
}
