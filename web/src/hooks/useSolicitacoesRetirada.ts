import { useCallback, useEffect, useState } from "react";
import { listarSolicitacoesRetirada } from "../services/solicitacoes-retirada";
import type { SolicitacaoRetiradaApi } from "../types/solicitacao-retirada";
import { ApiClientError } from "../services/api/apiClient";

type Consulta = {
    estudoId: number;
    token: string;
    tentativa: number;
    solicitacoes: SolicitacaoRetiradaApi[];
    erro: string;
};

/** Isola a consulta por estudo/sessão e descarta respostas após troca de contexto. @author Lívia */
export function useSolicitacoesRetirada(estudoId: number | null, token: string) {
    const [tentativa, setTentativa] = useState(0);
    const [consulta, setConsulta] = useState<Consulta | null>(null);
    const atualizar = useCallback(() => setTentativa((anterior) => anterior + 1), []);

    useEffect(() => {
        if (estudoId === null) return;
        const controller = new AbortController();
        listarSolicitacoesRetirada(estudoId, token, controller.signal)
            .then((solicitacoes) => {
                if (controller.signal.aborted) return;
                setConsulta({ estudoId, token, tentativa, solicitacoes, erro: "" });
            })
            .catch((erro: unknown) => {
                if (controller.signal.aborted) return;
                setConsulta({
                    estudoId,
                    token,
                    tentativa,
                    solicitacoes: [],
                    erro:
                        erro instanceof ApiClientError
                            ? erro.message
                            : "Não foi possível consultar as solicitações de retirada.",
                });
            });
        return () => controller.abort();
    }, [estudoId, token, tentativa]);

    const atual =
        consulta !== null &&
        consulta.estudoId === estudoId &&
        consulta.token === token &&
        consulta.tentativa === tentativa;
    const carregando = estudoId !== null && !atual;
    const solicitacoes = atual ? consulta.solicitacoes : [];
    const porParticipante = new Map<number, SolicitacaoRetiradaApi>();
    // O servidor ordena PENDING primeiro e depois o histórico mais recente.
    for (const solicitacao of solicitacoes) {
        if (solicitacao.studyId === estudoId && !porParticipante.has(solicitacao.participantId)) {
            porParticipante.set(solicitacao.participantId, solicitacao);
        }
    }

    return {
        porParticipante,
        pendentes: solicitacoes.filter(
            (item) => item.studyId === estudoId && item.status === "PENDING"
        ).length,
        carregando,
        erro: atual ? consulta.erro : "",
        atualizar,
    };
}
