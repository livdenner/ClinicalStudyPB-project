import { Chip } from "@heroui/react";
import { formatarHorarioAgendamento } from "../../utils/agendamento";

/** Mostra a intenção registrada pelo app sem alterar o desfecho da visita. @author Lívia */
export function PresencaConfirmada({ confirmadaEm }: { confirmadaEm?: string }) {
    if (!confirmadaEm) return null;
    return (
        <div className="mt-2 flex flex-col gap-1 text-xs text-[var(--color-muted)]">
            <Chip
                size="sm"
                variant="soft"
                className="bg-[var(--color-neutral-soft)] text-[var(--color-neutral)]"
            >
                <Chip.Label>Presença confirmada</Chip.Label>
            </Chip>
            <time dateTime={confirmadaEm}>
                {formatarHorarioAgendamento(confirmadaEm)} (Fortaleza)
            </time>
        </div>
    );
}
