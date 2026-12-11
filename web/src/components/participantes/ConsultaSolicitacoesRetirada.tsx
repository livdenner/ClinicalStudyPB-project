import { Button } from "@heroui/react";

type Props = {
    carregando: boolean;
    erro: string;
    pendentes: number;
    onAtualizar: () => void;
};

/** Compartilha carregamento, pendências e recuperação sem esconder os participantes. @author Lívia */
export function ConsultaSolicitacoesRetirada({ carregando, erro, pendentes, onAtualizar }: Props) {
    const destacarEstado = carregando || pendentes > 0 || Boolean(erro);

    return (
        <div
            className={`flex flex-wrap items-center justify-between gap-3 ${
                destacarEstado
                    ? "rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                    : "px-1 py-0.5"
            }`}
            aria-label="Consulta de solicitações de retirada"
            aria-busy={carregando}
        >
            {carregando ? (
                <p className="text-sm text-[var(--color-muted)]">
                    Consultando solicitações de retirada...
                </p>
            ) : erro ? (
                <p role="alert" className="text-sm text-[var(--color-error)]">
                    {erro}
                </p>
            ) : (
                <p
                    className={`text-sm ${pendentes ? "text-[var(--color-warning)]" : "text-[var(--color-muted)]"}`}
                >
                    {pendentes
                        ? `${pendentes} ${pendentes === 1 ? "solicitação de retirada aguardando efetivação" : "solicitações de retirada aguardando efetivação"}.`
                        : "Nenhuma solicitação de retirada pendente."}
                </p>
            )}
            <Button type="button" variant="secondary" isDisabled={carregando} onPress={onAtualizar}>
                Atualizar solicitações
            </Button>
        </div>
    );
}
