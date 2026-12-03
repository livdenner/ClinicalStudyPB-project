import { Chip } from "@heroui/react";
import type { SolicitacaoRetiradaApi } from "../../types/solicitacao-retirada";
import { formatarHorarioAgendamento } from "../../utils/agendamento";

const ROTULOS = {
    PENDING: "Retirada solicitada",
    COMPLETED: "Solicitação concluída",
    CANCELLED: "Solicitação cancelada",
};

/** Mostra o pedido original e seu estado canônico, sem oferecer recusa. @author Lívia */
export function IndicadorSolicitacaoRetirada({
    solicitacao,
}: {
    solicitacao?: SolicitacaoRetiradaApi;
}) {
    if (!solicitacao) return null;
    const pendente = solicitacao.status === "PENDING";
    return (
        <div
            aria-label={`Solicitação de retirada de ${solicitacao.participantName}`}
            className="mt-2 flex flex-col gap-1.5 text-xs [overflow-wrap:anywhere]"
        >
            <Chip
                size="sm"
                variant="soft"
                className={
                    pendente
                        ? "bg-[var(--color-warning-soft)] text-[var(--color-warning)]"
                        : "bg-[var(--color-neutral-soft)] text-[var(--color-neutral)]"
                }
            >
                <Chip.Label>{ROTULOS[solicitacao.status]}</Chip.Label>
            </Chip>
            <p>
                Solicitada em{" "}
                <time dateTime={solicitacao.requestedAt}>
                    {formatarHorarioAgendamento(solicitacao.requestedAt)}
                </time>{" "}
                (Fortaleza).
            </p>
            <p className="whitespace-pre-wrap">
                Motivo informado pelo participante: {solicitacao.reason || "Não informado."}
            </p>
            {solicitacao.resolvedAt && (
                <p>
                    Finalizada em{" "}
                    <time dateTime={solicitacao.resolvedAt}>
                        {formatarHorarioAgendamento(solicitacao.resolvedAt)}
                    </time>{" "}
                    (Fortaleza).
                </p>
            )}
        </div>
    );
}
