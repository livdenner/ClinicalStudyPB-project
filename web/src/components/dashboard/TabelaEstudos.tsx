import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { MetricasEstudoApi } from "../../types/monitoramento";
import { SeloEstadoEstudo } from "../estudos/SeloEstadoEstudo";

const numero = new Intl.NumberFormat("pt-BR");

export function TabelaEstudos({
    estudos,
    estudoId,
}: {
    estudos: MetricasEstudoApi[];
    estudoId?: number;
}) {
    const linhas =
        estudoId === undefined ? estudos : estudos.filter((item) => item.studyId === estudoId);

    return (
        <section
            className="monitoramento__tabela-estudos"
            aria-labelledby="estudos-monitorados-heading"
        >
            <header className="monitoramento__cabecalho">
                <div>
                    <h2 id="estudos-monitorados-heading">Acompanhamento por estudo</h2>
                    <p className="monitoramento__subtitulo">
                        Indicadores resumidos dos estudos em andamento.
                    </p>
                </div>
                <Link className="monitoramento__atalho" to="/estudos">
                    Gerenciar estudos <ArrowRight size={15} aria-hidden="true" />
                </Link>
            </header>
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="bg-[var(--color-surface-subtle)] text-[var(--color-muted)]">
                            <th className="px-4 py-3">Estudo</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Candidatos</th>
                            <th className="px-4 py-3">Incluídos</th>
                            <th className="px-4 py-3">Visitas pendentes</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                        {linhas.map((item) => (
                            <tr key={item.studyId}>
                                <th
                                    scope="row"
                                    className="px-4 py-3 font-semibold text-[var(--color-title)]"
                                >
                                    {item.studyTitle}
                                </th>
                                <td className="px-4 py-3">
                                    <SeloEstadoEstudo estado={item.studyStatus} />
                                </td>
                                <td className="px-4 py-3">
                                    {numero.format(item.candidates.total)}
                                </td>
                                <td className="px-4 py-3">
                                    {numero.format(item.participants.active)} ativos /{" "}
                                    {numero.format(item.participants.withdrawn)} retirados
                                </td>
                                <td className="px-4 py-3">
                                    {numero.format(item.visits.pending)}
                                    {item.visits.overduePending > 0 && (
                                        <span className="ml-2 font-semibold text-[var(--color-error)]">
                                            {numero.format(item.visits.overduePending)} vencidas
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
