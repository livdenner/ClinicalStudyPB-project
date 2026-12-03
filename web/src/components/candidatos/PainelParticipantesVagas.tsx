import type { ReactNode } from "react";
import { calcularVagasDisponiveis } from "../../utils/estudos";
import { CardsParticipantes } from "../estudos/CardsParticipantes";
import { CalendarDays, CalendarPlus, Users } from "lucide-react";
import type { ParticipanteApi } from "../../types/participante";
import { Button } from "../ui/Button";
import { ErrorMessage } from "../ui/ErrorMessage";
import type { SolicitacaoRetiradaApi } from "../../types/solicitacao-retirada";

type Props = {
    estudoTitulo: string;
    limiteVagas: number;
    participantes: ParticipanteApi[];
    carregando: boolean;
    erro: string;
    onTentarNovamente: () => void;
    acoes?: (participante: ParticipanteApi) => ReactNode;
    onVerVisitas?: (participante: ParticipanteApi) => void;
    onVerHistorico?: (participante: ParticipanteApi) => void;
    onAgendarVisita?: (participante: ParticipanteApi) => void;
    solicitacoesRetirada?: ReadonlyMap<number, SolicitacaoRetiradaApi>;
};

/** Preserva os cards e o painel de vagas com acesso à agenda autorizada. @author Lívia */
export function PainelParticipantesVagas({
    estudoTitulo,
    limiteVagas,
    participantes,
    carregando,
    erro,
    onTentarNovamente,
    acoes,
    onVerVisitas,
    onVerHistorico,
    onAgendarVisita,
    solicitacoesRetirada,
}: Props) {
    const vagasOcupadas = participantes.length;
    const vagasDisponiveis = calcularVagasDisponiveis(limiteVagas, vagasOcupadas);
    const estudoLotado = limiteVagas > 0 && vagasDisponiveis === 0;
    const percentualOcupacao =
        limiteVagas > 0 ? Math.min(100, Math.round((vagasOcupadas / limiteVagas) * 100)) : 0;

    return (
        <section
            className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white"
            aria-labelledby="participantes-vagas-heading"
        >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                        <Users size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                        <h2
                            id="participantes-vagas-heading"
                            className="text-base font-bold text-[var(--color-title)]"
                        >
                            Participantes e vagas do estudo
                        </h2>
                        <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                            Acompanhamento de inclusões confirmadas e limite de vagas de{" "}
                            {estudoTitulo}
                        </p>
                    </div>
                </div>

                <div
                    role="status"
                    aria-label="Indicador de vagas do estudo"
                    className="flex flex-wrap items-center gap-3"
                >
                    <div className="rounded-lg border border-[var(--color-border)] bg-[#F8FAFC] px-3.5 py-2 text-xs">
                        <span className="text-[var(--color-muted)]">Vagas ocupadas: </span>
                        <strong className="font-bold text-[var(--color-title)]">
                            {vagasOcupadas} de {limiteVagas}
                        </strong>
                    </div>

                    <div className="rounded-lg border border-[var(--color-border)] bg-[#F8FAFC] px-3.5 py-2 text-xs">
                        <span className="text-[var(--color-muted)]">Saldo disponível: </span>
                        <strong
                            className={`font-bold ${
                                estudoLotado
                                    ? "text-[var(--color-warning)]"
                                    : "text-[var(--color-info)]"
                            }`}
                        >
                            {vagasDisponiveis} {vagasDisponiveis === 1 ? "vaga" : "vagas"}
                        </strong>
                    </div>

                    <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            estudoLotado
                                ? "bg-[var(--color-warning-soft)] text-[var(--color-warning)]"
                                : "bg-[var(--color-info-soft)] text-[var(--color-info)]"
                        }`}
                    >
                        {estudoLotado ? "Limite de vagas atingido" : "Vagas disponíveis"}
                    </span>
                </div>
            </div>

            <div className="border-b border-[var(--color-border)] bg-[#F8FAFC] px-5 py-3">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--color-muted)]">
                    <span>Ocupação de vagas do estudo</span>
                    <span className="font-semibold text-[var(--color-title)]">
                        {percentualOcupacao}% ({vagasOcupadas}/{limiteVagas})
                    </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                        className={`h-full rounded-full transition-all ${
                            estudoLotado ? "bg-[var(--color-warning)]" : "bg-[var(--color-primary)]"
                        }`}
                        style={{ width: `${percentualOcupacao}%` }}
                    />
                </div>
            </div>

            {carregando ? (
                <p role="status" className="p-6 text-center text-sm text-[var(--color-muted)]">
                    Carregando participantes...
                </p>
            ) : erro ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                    <ErrorMessage message={erro} />
                    <Button type="button" variant="secondary" onClick={onTentarNovamente}>
                        Tentar novamente
                    </Button>
                </div>
            ) : participantes.length === 0 ? (
                <div className="flex flex-col items-center gap-1.5 px-5 py-8 text-center">
                    <strong className="text-sm font-semibold text-[var(--color-title)]">
                        Nenhum participante incluído
                    </strong>
                    <span className="text-xs text-[var(--color-muted)]">
                        Candidatos elegíveis e com consentimento aceito aparecerão aqui após a
                        inclusão.
                    </span>
                </div>
            ) : (
                <CardsParticipantes
                    participantes={participantes}
                    contexto="inclusao"
                    exibirSituacao
                    solicitacoesRetirada={solicitacoesRetirada}
                    acoes={(participante) => {
                        const acaoRetirada = acoes?.(participante);
                        const permiteAgendar =
                            Boolean(onAgendarVisita) && participante.status === "ACTIVE";
                        if (!onVerVisitas && !onVerHistorico && !permiteAgendar && !acaoRetirada)
                            return null;
                        return (
                            <div
                                className={`acoes-agenda-participante${acoes ? " acoes-agenda-participante--com-retirada" : ""}`}
                            >
                                {onVerHistorico && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        aria-label={`Ver histórico: ${participante.candidateName}`}
                                        onClick={() => onVerHistorico(participante)}
                                    >
                                        Ver histórico
                                    </Button>
                                )}
                                {onVerVisitas && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        className="btn btn-secondary inline-flex items-center gap-1.5 text-xs"
                                        aria-label={`Ver visitas: ${participante.candidateName}`}
                                        onClick={() => onVerVisitas(participante)}
                                    >
                                        <CalendarDays size={15} aria-hidden="true" />
                                        Ver visitas
                                    </Button>
                                )}
                                {permiteAgendar && onAgendarVisita && (
                                    <Button
                                        type="button"
                                        className="btn button--create inline-flex items-center gap-1.5 text-xs"
                                        aria-label={`Agendar visita: ${participante.candidateName}`}
                                        onClick={() => onAgendarVisita(participante)}
                                    >
                                        <CalendarPlus size={15} aria-hidden="true" />
                                        Agendar
                                    </Button>
                                )}
                                {acaoRetirada}
                            </div>
                        );
                    }}
                />
            )}
        </section>
    );
}
