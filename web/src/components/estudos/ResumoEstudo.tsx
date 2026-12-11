import { Surface } from "@heroui/react";
import type { EstudoApi } from "../../types/estudo";
import { SeloEstadoEstudo } from "./SeloEstadoEstudo";

type Props = {
    estudo: EstudoApi;
    responsavel: string;
};

export function ResumoEstudo({ estudo, responsavel }: Props) {
    return (
        <Surface
            variant="transparent"
            className="rounded-xl border border-[var(--color-border)] bg-white px-5 py-4 shadow-none"
        >
            <dl
                aria-label="Resumo do estudo"
                className="grid grid-cols-2 gap-x-6 gap-y-4 min-[900px]:grid-cols-3"
            >
                <div>
                    <dt className="text-xs font-medium text-[var(--color-muted)]">Estado</dt>
                    <dd className="mt-2">
                        <SeloEstadoEstudo estado={estudo.status} />
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-medium text-[var(--color-muted)]">
                        Limite de participantes
                    </dt>
                    <dd className="mt-1 text-base font-semibold tabular-nums text-[var(--color-title)]">
                        {estudo.participantLimit}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs font-medium text-[var(--color-muted)]">Período</dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--color-title)]">
                        {estudo.startDate.split("-").reverse().join("/")} –{" "}
                        {estudo.endDate.split("-").reverse().join("/")}
                    </dd>
                </div>
            </dl>
            <details className="mt-4 border-t border-[var(--color-border)] pt-3 text-sm">
                <summary className="w-fit cursor-pointer rounded-sm font-medium text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">
                    Detalhes complementares
                </summary>
                <dl className="mt-3">
                    <dt className="text-xs font-medium text-[var(--color-muted)]">Responsável</dt>
                    <dd className="mt-1 break-words font-semibold text-[var(--color-title)]">
                        {responsavel}
                    </dd>
                </dl>
            </details>
        </Surface>
    );
}
