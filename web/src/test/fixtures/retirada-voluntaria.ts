import type { EstudoComStatusApi } from "../../types/candidato";
import type { ParticipanteApi } from "../../types/participante";
import type { SolicitacaoRetiradaApi } from "../../types/solicitacao-retirada";

/** Dados fictícios e datas fixas para os testes RF20 da T29.7. @author Lívia */
export const estudoRF20: EstudoComStatusApi = {
    id: 3,
    version: 0,
    title: "Estudo fictício RF20",
    objective: "Demonstração de retirada voluntária",
    responsibleUserId: 2,
    startDate: "2026-11-01",
    endDate: "2027-05-01",
    participantLimit: 50,
    status: "RECRUITMENT",
};

export const participanteRF20: ParticipanteApi = {
    id: 7,
    studyId: estudoRF20.id,
    candidateId: 11,
    candidateName: "Pessoa fictícia RF20",
    includedAt: "2026-11-09T12:00:00Z",
    status: "ACTIVE",
};

export const solicitacaoRF20: SolicitacaoRetiradaApi = {
    id: 20,
    studyId: estudoRF20.id,
    participantId: participanteRF20.id,
    participantName: participanteRF20.candidateName,
    status: "PENDING",
    reason: "Mudança de cidade",
    requestedAt: "2026-12-01T12:30:00Z",
};

export const solicitacaoConcluidaRF20: SolicitacaoRetiradaApi = {
    ...solicitacaoRF20,
    status: "COMPLETED",
    resolvedAt: "2026-12-02T12:00:00Z",
    resolvedByUserId: 9,
};

export const participanteRetiradoRF20: ParticipanteApi = {
    ...participanteRF20,
    status: "WITHDRAWN",
    withdrawal: {
        reason: "Mudança de cidade",
        withdrawnAt: "2026-12-02T12:00:00Z",
        withdrawnByUserId: 9,
        cancelledVisitCount: 2,
    },
};
