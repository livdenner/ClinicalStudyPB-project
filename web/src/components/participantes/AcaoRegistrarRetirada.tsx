import { useState } from "react";
import { Button } from "@heroui/react";
import { UserRoundMinus } from "lucide-react";
import { registrarRetiradaParticipante } from "../../services/participantes";
import type { ParticipanteApi } from "../../types/participante";
import type { UserRole } from "../../types/auth";
import type { EstadoEstudo } from "../../types/estudo";
import { ModalRegistrarRetirada } from "./ModalRegistrarRetirada";
import type { SolicitacaoRetiradaApi } from "../../types/solicitacao-retirada";

type Props = {
    participante: ParticipanteApi;
    estudoTitulo: string;
    token: string;
    onRetiradaRegistrada: (participante: ParticipanteApi) => void;
    solicitacao?: SolicitacaoRetiradaApi;
    desabilitada?: boolean;
};

type Contexto = Omit<Props, "participante" | "solicitacao"> & {
    perfil: UserRole;
    estadoEstudo: EstadoEstudo;
    estudoId?: number;
    solicitacoes?: ReadonlyMap<number, SolicitacaoRetiradaApi>;
};

/** Mantém a efetivação RF20 na mesma ação transacional RF16. @author Lívia */
export function criarAcaoRetirada({
    perfil,
    estadoEstudo,
    estudoId,
    solicitacoes,
    ...props
}: Contexto) {
    const estudoPermiteRetirada =
        estadoEstudo === "PLANNING" ||
        estadoEstudo === "RECRUITMENT" ||
        estadoEstudo === "EXECUTION";
    if (perfil !== "COORDINATOR" || !estudoPermiteRetirada) return undefined;

    return (participante: ParticipanteApi) => {
        if (
            participante.status !== "ACTIVE" ||
            (estudoId !== undefined && participante.studyId !== estudoId)
        )
            return undefined;
        const solicitacao = solicitacoes?.get(participante.id);
        return (
            <AcaoRegistrarRetirada
                key={`${participante.studyId}:${participante.id}`}
                participante={participante}
                solicitacao={
                    solicitacao?.studyId === participante.studyId ? solicitacao : undefined
                }
                {...props}
            />
        );
    };
}

function AcaoRegistrarRetirada({
    participante,
    estudoTitulo,
    token,
    onRetiradaRegistrada,
    solicitacao,
    desabilitada = false,
}: Props) {
    const [aberto, setAberto] = useState(false);
    const pendente = solicitacao?.status === "PENDING";
    const rotulo = pendente ? "Efetivar retirada" : "Registrar retirada";

    async function confirmar(motivo: string) {
        const atualizado = await registrarRetiradaParticipante(
            participante.studyId,
            participante.id,
            motivo,
            token
        );
        setAberto(false);
        onRetiradaRegistrada(atualizado);
    }

    return (
        <>
            <Button
                variant="secondary"
                aria-label={`${rotulo}: ${participante.candidateName}`}
                isDisabled={desabilitada}
                onPress={() => setAberto(true)}
                className="min-h-11 border border-[var(--color-border)] bg-white text-[var(--color-neutral)] hover:bg-[var(--color-neutral-soft)]"
            >
                <UserRoundMinus size={17} aria-hidden="true" />
                {rotulo}
            </Button>
            {aberto && (
                <ModalRegistrarRetirada
                    participante={participante}
                    titulo={rotulo}
                    motivoInicial={pendente ? solicitacao?.reason : undefined}
                    estudoTitulo={estudoTitulo}
                    onFechar={() => setAberto(false)}
                    onConfirmar={confirmar}
                />
            )}
        </>
    );
}
