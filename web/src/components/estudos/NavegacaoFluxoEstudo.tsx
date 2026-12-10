import {
    ArrowRight,
    CalendarDays,
    ChartNoAxesCombined,
    ChevronDown,
    FileText,
    Users,
} from "lucide-react";
import { Link } from "react-router-dom";

type EtapaFluxo = "estudo" | "recrutamento" | "visitas";

type Props = {
    studyId: number;
    studyTitle: string;
    etapa: EtapaFluxo;
    mostrarParticipantes?: boolean;
};

/** Atalhos contextuais para percorrer as etapas operacionais do estudo. @author Lívia */
export function NavegacaoFluxoEstudo({
    studyId,
    studyTitle,
    etapa,
    mostrarParticipantes = false,
}: Props) {
    const estudoHref = `/estudos/${studyId}`;
    const recrutamentoHref = `/recrutamento?studyId=${studyId}`;
    const visitasHref = `/visitas?studyId=${studyId}`;
    const rotulosEtapa = {
        estudo: "Detalhes",
        recrutamento: "Recrutamento",
        visitas: "Visitas",
    } as const;
    const atalhoEtapa =
        etapa === "estudo"
            ? { rotulo: "Recrutamento", href: recrutamentoHref, Icone: Users }
            : etapa === "recrutamento"
              ? { rotulo: "Visitas", href: visitasHref, Icone: CalendarDays }
              : null;
    const AtalhoIcone = atalhoEtapa?.Icone;

    return (
        <nav
            aria-label={`Atalhos do estudo ${studyTitle}`}
            className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--color-border)] pb-2"
        >
            <ol className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm">
                <li>
                    <Link
                        to="/estudos"
                        aria-label={etapa === "estudo" ? "Voltar para estudos" : undefined}
                        className="min-h-10 inline-flex items-center rounded-md px-2 font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                    >
                        Estudos
                    </Link>
                </li>
                <li aria-hidden="true" className="text-[var(--color-muted)]">
                    /
                </li>
                {etapa === "estudo" ? (
                    <li
                        aria-current="page"
                        className="min-h-10 inline-flex items-center px-2 font-semibold text-[var(--color-title)]"
                    >
                        {rotulosEtapa.estudo}
                    </li>
                ) : (
                    <>
                        <li className="min-w-0 max-w-full">
                            <Link
                                to={estudoHref}
                                className="inline-flex min-h-10 max-w-full items-center rounded-md px-2 font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                            >
                                Estudo
                            </Link>
                        </li>
                        {etapa === "visitas" && (
                            <>
                                <li aria-hidden="true" className="text-[var(--color-muted)]">
                                    /
                                </li>
                                <li>
                                    <Link
                                        to={recrutamentoHref}
                                        className="inline-flex min-h-10 items-center rounded-md px-2 font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                                    >
                                        Recrutamento
                                    </Link>
                                </li>
                            </>
                        )}
                        <li aria-hidden="true" className="text-[var(--color-muted)]">
                            /
                        </li>
                        <li
                            aria-current="page"
                            className="min-h-10 inline-flex items-center px-2 font-semibold text-[var(--color-title)]"
                        >
                            {rotulosEtapa[etapa]}
                        </li>
                    </>
                )}
            </ol>

            <div className="monitoramento__atalhos min-w-0">
                {etapa === "recrutamento" && mostrarParticipantes && (
                    <a href="#participantes-do-estudo" className="monitoramento__atalho">
                        <Users size={16} aria-hidden="true" /> Participantes
                    </a>
                )}
                {atalhoEtapa && (
                    <Link to={atalhoEtapa.href} className="monitoramento__atalho">
                        {AtalhoIcone && <AtalhoIcone size={16} aria-hidden="true" />}
                        {atalhoEtapa.rotulo}
                        <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                )}
                <details className="group relative">
                    <summary className="monitoramento__atalho cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                        Painel e relatório
                        <ChevronDown
                            size={15}
                            aria-hidden="true"
                            className="transition-transform group-open:rotate-180"
                        />
                    </summary>
                    <div className="absolute left-0 z-20 mt-1 flex min-w-48 flex-col rounded-lg border border-[var(--color-border)] bg-white p-1 shadow-lg sm:right-0 sm:left-auto">
                        <Link to="/dashboard" className="monitoramento__atalho">
                            <ChartNoAxesCombined size={16} aria-hidden="true" /> Painel
                        </Link>
                        <Link to="/relatorios" className="monitoramento__atalho">
                            <FileText size={16} aria-hidden="true" /> Relatórios
                        </Link>
                    </div>
                </details>
            </div>
        </nav>
    );
}
