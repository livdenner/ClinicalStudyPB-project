import type { UserRole } from "../types/auth";
import type { EstadoEstudo } from "../types/estudo";
import type {
    DecisaoReagendamento,
    StatusSolicitacaoReagendamento,
} from "../types/solicitacao-reagendamento";
import { FUSO_AGENDAMENTO } from "./agendamento";

/** Pendência em amarelo, aceite em verde, recusa em vermelho e cancelamento neutro. @author Lívia */
export const SELOS_REAGENDAMENTO: Record<
    StatusSolicitacaoReagendamento,
    { rotulo: string; classes: string }
> = {
    PENDING: {
        rotulo: "Pendente",
        classes: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
    },
    ACCEPTED: {
        rotulo: "Aceito",
        classes: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
    },
    DECLINED: {
        rotulo: "Recusado",
        classes: "bg-[var(--color-error-soft)] text-[var(--color-error)]",
    },
    CANCELLED: {
        rotulo: "Cancelado automaticamente",
        classes: "bg-[var(--color-neutral-soft)] text-[var(--color-neutral)]",
    },
};

/** A recusa continua permitida em PLANNING; o aceite exige poder agendar. @author Lívia */
export function podeDecidirReagendamento(
    perfil: UserRole,
    estadoEstudo: EstadoEstudo,
    statusPedido: StatusSolicitacaoReagendamento,
    decisao: DecisaoReagendamento
) {
    return (
        perfil === "COORDINATOR" &&
        statusPedido === "PENDING" &&
        estadoEstudo !== "CLOSED" &&
        estadoEstudo !== "CANCELLED" &&
        (decisao === "DECLINED" || estadoEstudo === "RECRUITMENT" || estadoEstudo === "EXECUTION")
    );
}

/** Preenche datetime-local no fuso do contrato, independente do dispositivo. @author Lívia */
export function horarioSugeridoParaFormulario(iso?: string): string {
    if (!iso || Number.isNaN(Date.parse(iso))) return "";
    const partes = Object.fromEntries(
        new Intl.DateTimeFormat("en-CA", {
            timeZone: FUSO_AGENDAMENTO,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(new Date(iso))
            .map(({ type, value }) => [type, value])
    );
    return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
}
