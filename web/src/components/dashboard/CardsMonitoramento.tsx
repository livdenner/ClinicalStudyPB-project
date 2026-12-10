import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    TriangleAlert,
    UserCheck,
    Users,
    type LucideIcon,
} from "lucide-react";
import type { MetricasEstudoApi, ResumoMonitoramentoApi } from "../../types/monitoramento";
import { formatarPeriodo } from "../../utils/estudos";
import { SeloEstadoEstudo } from "../estudos/SeloEstadoEstudo";
import { CardPadrao, GradeCards } from "../ui/CardPadrao";

const numero = new Intl.NumberFormat("pt-BR");
const cores = {
    info: "text-[var(--color-info)]",
    success: "text-[var(--color-success)]",
    warning: "text-[var(--color-warning)]",
    error: "text-[var(--color-error)]",
};

function Atalho({
    destino,
    children,
    icone: Icone,
}: {
    destino: string;
    children: ReactNode;
    icone?: LucideIcon;
}) {
    return (
        <Link className="monitoramento__atalho" to={destino}>
            {Icone && <Icone size={16} aria-hidden="true" />}
            {children} <ArrowRight size={15} aria-hidden="true" />
        </Link>
    );
}

function CardIndicador({
    titulo,
    quantidade,
    descricao,
    icone: Icone,
    tom,
}: {
    titulo: string;
    quantidade: number;
    descricao: string;
    icone: LucideIcon;
    tom: keyof typeof cores;
}) {
    return (
        <li className="monitoramento__indicador">
            <CardPadrao
                titulo={titulo}
                selo={
                    <span aria-hidden="true" className={cores[tom]}>
                        <Icone size={20} strokeWidth={1.8} />
                    </span>
                }
            >
                <p className="monitoramento__valor">{numero.format(quantidade)}</p>
                <p className="mt-1 text-sm text-[var(--color-muted)]">{descricao}</p>
            </CardPadrao>
        </li>
    );
}

export function IndicadoresMonitoramento({
    resumo,
    estudo,
}: {
    resumo: ResumoMonitoramentoApi;
    estudo?: MetricasEstudoApi;
}) {
    return (
        <>
            <section className="monitoramento__resumo" aria-labelledby="indicadores-heading">
                <header className="monitoramento__cabecalho">
                    <h2 id="indicadores-heading">
                        {estudo ? "Resumo do estudo" : "Resumo operacional"}
                    </h2>
                    <nav aria-label="Atalhos operacionais" className="monitoramento__atalhos">
                        <Atalho
                            icone={ClipboardList}
                            destino={estudo ? `/estudos/${estudo.studyId}` : "/estudos"}
                        >
                            Estudos
                        </Atalho>
                        <Atalho
                            icone={Users}
                            destino={
                                estudo ? `/recrutamento?studyId=${estudo.studyId}` : "/recrutamento"
                            }
                        >
                            Recrutamento
                        </Atalho>
                        <Atalho
                            icone={CalendarDays}
                            destino={estudo ? `/visitas?studyId=${estudo.studyId}` : "/visitas"}
                        >
                            Visitas
                        </Atalho>
                    </nav>
                </header>
                {estudo && (
                    <details className="monitoramento__detalhes-estudo">
                        <summary>Detalhes do estudo selecionado</summary>
                        <dl>
                            <div>
                                <dt>Estado</dt>
                                <dd>
                                    <SeloEstadoEstudo estado={estudo.studyStatus} />
                                </dd>
                            </div>
                            <div>
                                <dt>Período</dt>
                                <dd>{formatarPeriodo(estudo.startDate, estudo.endDate)}</dd>
                            </div>
                            <div>
                                <dt>Limite de participantes</dt>
                                <dd>{numero.format(estudo.participantLimit)}</dd>
                            </div>
                        </dl>
                    </details>
                )}
                <GradeCards rotulo="Indicadores principais">
                    <CardIndicador
                        titulo="Estudos ativos"
                        quantidade={resumo.studies.recruitment + resumo.studies.execution}
                        descricao="Em recrutamento ou execução"
                        icone={ClipboardList}
                        tom="info"
                    />
                    <CardIndicador
                        titulo="Candidatos"
                        quantidade={resumo.candidates.total}
                        descricao="Candidaturas registradas"
                        icone={Users}
                        tom="info"
                    />
                    <CardIndicador
                        titulo="Incluídos"
                        quantidade={resumo.participants.total}
                        descricao={`${numero.format(resumo.participants.active)} ativos · ${numero.format(resumo.participants.withdrawn)} retirados`}
                        icone={UserCheck}
                        tom="success"
                    />
                    <CardIndicador
                        titulo="Visitas realizadas"
                        quantidade={resumo.visits.done}
                        descricao="Desfechos registrados"
                        icone={ClipboardList}
                        tom="success"
                    />
                    <CardIndicador
                        titulo="Visitas pendentes"
                        quantidade={resumo.visits.pending}
                        descricao={
                            resumo.visits.overduePending > 0
                                ? `${numero.format(resumo.visits.overduePending)} vencidas`
                                : "Nenhuma vencida"
                        }
                        icone={TriangleAlert}
                        tom={resumo.visits.overduePending > 0 ? "error" : "warning"}
                    />
                </GradeCards>
            </section>
        </>
    );
}

export function PendenciasMonitoramento({
    resumo,
    estudoId,
}: {
    resumo: ResumoMonitoramentoApi;
    estudoId?: number;
}) {
    const pendencias = [
        {
            titulo: "Visitas pendentes",
            quantidade: resumo.visits.pending,
            descricao:
                resumo.visits.overduePending > 0
                    ? `${numero.format(resumo.visits.overduePending)} vencidas; aguardando regularização.`
                    : "Aguardando execução e registro de desfecho.",
            destino: estudoId ? `/visitas?studyId=${estudoId}` : "/visitas",
            tom: resumo.visits.overduePending > 0 ? "error" : "info",
        },
        {
            titulo: "Avaliações pendentes",
            quantidade: resumo.candidates.byEligibility.pending,
            descricao: "Candidatos aguardando validação dos critérios.",
            destino: estudoId ? `/recrutamento?studyId=${estudoId}` : "/recrutamento",
            tom: "warning",
        },
    ].filter(({ quantidade }) => quantidade > 0);
    if (pendencias.length === 0) {
        return (
            <p role="status" className="monitoramento__sem-pendencias">
                <CheckCircle2 size={18} aria-hidden="true" />
                Nenhuma pendência encontrada
            </p>
        );
    }

    const totalPendencias = pendencias.reduce((total, item) => total + item.quantidade, 0);

    return (
        <section
            className="monitoramento__pendencias monitoramento__pendencias--ativas"
            aria-labelledby="pendencias-heading"
        >
            <header className="monitoramento__cabecalho">
                <div>
                    <h2 id="pendencias-heading">
                        <TriangleAlert size={18} aria-hidden="true" />
                        Pendências que exigem atenção
                    </h2>
                </div>
                <span className="monitoramento__total-pendencias">
                    {numero.format(totalPendencias)} {totalPendencias === 1 ? "item" : "itens"}
                </span>
            </header>
            <ul className="monitoramento__lista-pendencias">
                {pendencias.map((item) => (
                    <li
                        key={item.titulo}
                        className={`monitoramento__pendencia monitoramento__pendencia--${item.tom}`}
                    >
                        <div>
                            <strong>{item.titulo}</strong>
                            <span>{item.descricao}</span>
                        </div>
                        <span className="monitoramento__pendencia-quantidade">
                            {numero.format(item.quantidade)}
                        </span>
                        <Atalho destino={item.destino}>Resolver</Atalho>
                    </li>
                ))}
            </ul>
        </section>
    );
}
