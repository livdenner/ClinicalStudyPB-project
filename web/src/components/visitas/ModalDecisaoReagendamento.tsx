import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Modal } from "@heroui/react";
import { ApiClientError } from "../../services/api/apiClient";
import type { EstudoApi } from "../../types/estudo";
import type {
    DadosDecisaoReagendamento,
    DecisaoReagendamento,
    SolicitacaoReagendamentoApi,
} from "../../types/solicitacao-reagendamento";
import { converterHorarioAgendamento, formatarHorarioAgendamento } from "../../utils/agendamento";
import { horarioSugeridoParaFormulario } from "../../utils/reagendamento";
import { obterErrosCampos } from "../../utils/erros-api";

type Props = {
    solicitacao: SolicitacaoReagendamentoApi;
    decisao: DecisaoReagendamento;
    estudo: EstudoApi;
    permitido: boolean;
    consultaEmAndamento: boolean;
    onFechar: () => void;
    onConfirmar: (dados: DadosDecisaoReagendamento) => Promise<void>;
    onAtualizar: () => Promise<void>;
};

/** Decide RF19 com validações locais e nova confirmação após atualizar conflitos. @author Lívia */
export function ModalDecisaoReagendamento({
    solicitacao,
    decisao,
    estudo,
    permitido,
    consultaEmAndamento,
    onFechar,
    onConfirmar,
    onAtualizar,
}: Props) {
    const aceitar = decisao === "ACCEPTED";
    const [dataHora, setDataHora] = useState(() =>
        horarioSugeridoParaFormulario(solicitacao.suggestedScheduledAt)
    );
    const [nota, setNota] = useState("");
    const [erro, setErro] = useState("");
    const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
    const [erroAtualizacao, setErroAtualizacao] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [atualizando, setAtualizando] = useState(false);
    const [requerAtualizacao, setRequerAtualizacao] = useState(false);
    const [dadosAtualizados, setDadosAtualizados] = useState(false);
    const enviandoRef = useRef(false);
    const atualizandoRef = useRef(false);
    const formRef = useRef<HTMLFormElement>(null);
    const erroRef = useRef<HTMLParagraphElement>(null);
    const ocupado = salvando || atualizando || consultaEmAndamento;

    useEffect(() => {
        if (ocupado) return;
        if (erro) erroRef.current?.focus();
        else if (Object.keys(errosCampos).length)
            formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }, [erro, errosCampos, ocupado]);

    function fechar() {
        if (!enviandoRef.current && !atualizandoRef.current) onFechar();
    }

    async function atualizarDados() {
        if (atualizandoRef.current) return;
        atualizandoRef.current = true;
        setAtualizando(true);
        setErroAtualizacao("");
        try {
            await onAtualizar();
            setRequerAtualizacao(false);
            setDadosAtualizados(true);
        } catch (error) {
            setRequerAtualizacao(true);
            setErroAtualizacao(
                error instanceof ApiClientError
                    ? error.message
                    : "Não foi possível atualizar o pedido. Tente novamente."
            );
        } finally {
            atualizandoRef.current = false;
            setAtualizando(false);
        }
    }

    async function confirmar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (
            enviandoRef.current ||
            atualizandoRef.current ||
            ocupado ||
            requerAtualizacao ||
            !permitido
        )
            return;
        setErro("");
        setErroAtualizacao("");
        const erros: Record<string, string> = {};
        const note = nota.trim();
        if (!aceitar && !note) erros.note = "Informe a justificativa da recusa.";
        if (note.length > 500) erros.note = "A observação deve ter até 500 caracteres.";
        let newScheduledAt = "";
        if (aceitar) {
            if (!dataHora) erros.newScheduledAt = "Informe a nova data e hora da visita.";
            else {
                try {
                    newScheduledAt = converterHorarioAgendamento(dataHora);
                    if (Date.parse(newScheduledAt) <= Date.now())
                        erros.newScheduledAt = "A nova data e hora devem estar no futuro.";
                    else if (
                        dataHora.slice(0, 10) < estudo.startDate ||
                        dataHora.slice(0, 10) > estudo.endDate
                    )
                        erros.newScheduledAt =
                            "A nova data deve estar dentro do período do estudo.";
                } catch {
                    erros.newScheduledAt = "Informe uma data e hora válidas.";
                }
            }
        }
        setErrosCampos(erros);
        if (Object.keys(erros).length) return;
        enviandoRef.current = true;
        setSalvando(true);
        try {
            await onConfirmar(
                aceitar
                    ? { decision: "ACCEPTED", newScheduledAt, ...(note ? { note } : {}) }
                    : { decision: "DECLINED", note }
            );
        } catch (error) {
            if (error instanceof ApiClientError) {
                setErro(error.message);
                setErrosCampos(obterErrosCampos(error.fieldErrors, ["note", "newScheduledAt"]));
                if (error.status === 409) {
                    setRequerAtualizacao(true);
                    await atualizarDados();
                }
            } else setErro("Não foi possível registrar a decisão. Tente novamente.");
        } finally {
            enviandoRef.current = false;
            setSalvando(false);
        }
    }

    const classesCampo =
        "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] aria-invalid:border-[var(--color-error)] disabled:opacity-60";
    return (
        <Modal>
            <Modal.Backdrop
                isOpen
                isDismissable={!ocupado}
                isKeyboardDismissDisabled={ocupado}
                onOpenChange={(aberto) => {
                    if (!aberto) fechar();
                }}
                className="bg-black/45"
            >
                <Modal.Container placement="center" scroll="inside" className="p-4">
                    <Modal.Dialog
                        aria-labelledby="decisao-reagendamento-heading"
                        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-0 text-[var(--color-text)] shadow-xl"
                    >
                        <Modal.Header className="shrink-0 border-b border-[var(--color-border)] px-5 py-4">
                            <Modal.Heading
                                id="decisao-reagendamento-heading"
                                className="text-xl font-bold text-[var(--color-title)]"
                            >
                                {aceitar ? "Aceitar reagendamento" : "Recusar reagendamento"}
                            </Modal.Heading>
                        </Modal.Header>
                        <form
                            ref={formRef}
                            noValidate
                            onSubmit={confirmar}
                            aria-busy={ocupado}
                            className="flex min-h-0 flex-col overflow-hidden"
                        >
                            <Modal.Body className="mx-0 flex w-full min-w-0 flex-col gap-4 p-5">
                                <div className="text-sm [overflow-wrap:anywhere]">
                                    <p>
                                        <strong>{solicitacao.participantName}</strong> ·{" "}
                                        {solicitacao.plannedVisitName}
                                    </p>
                                    <p>
                                        Agendamento original:{" "}
                                        {formatarHorarioAgendamento(
                                            solicitacao.originalScheduledAt
                                        )}{" "}
                                        (Fortaleza).
                                    </p>
                                    <p className="mt-2 whitespace-pre-wrap">
                                        Motivo do pedido: {solicitacao.reason}
                                    </p>
                                    {solicitacao.suggestedScheduledAt && (
                                        <p>
                                            Sugestão do participante:{" "}
                                            {formatarHorarioAgendamento(
                                                solicitacao.suggestedScheduledAt
                                            )}{" "}
                                            (Fortaleza).
                                        </p>
                                    )}
                                </div>
                                <p className="text-sm text-[var(--color-muted)]">
                                    {aceitar
                                        ? "O aceite cancela a visita original e cria um novo agendamento. A presença deverá ser confirmada novamente pelo participante."
                                        : "A recusa mantém o agendamento original e sua confirmação de presença."}
                                </p>
                                {erro && (
                                    <p
                                        ref={erroRef}
                                        tabIndex={-1}
                                        role="alert"
                                        className="rounded-lg bg-[var(--color-error-soft)] p-3 text-sm text-[var(--color-error)]"
                                    >
                                        {erro}
                                    </p>
                                )}
                                {(atualizando || consultaEmAndamento) && (
                                    <p role="status" className="text-sm text-[var(--color-muted)]">
                                        Atualizando pedido e agenda...
                                    </p>
                                )}
                                {erroAtualizacao && (
                                    <p role="alert" className="text-sm text-[var(--color-error)]">
                                        {erroAtualizacao}
                                    </p>
                                )}
                                {requerAtualizacao && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        isDisabled={ocupado}
                                        onPress={() => void atualizarDados()}
                                    >
                                        Atualizar dados
                                    </Button>
                                )}
                                {dadosAtualizados && (
                                    <p role="status" className="text-sm text-[var(--color-muted)]">
                                        Dados atualizados. Confira o pedido antes de confirmar
                                        novamente.
                                    </p>
                                )}
                                {!permitido && (
                                    <p role="note" className="text-sm text-[var(--color-warning)]">
                                        Este pedido não está disponível para esta decisão. Confira
                                        sua situação atual na lista.
                                    </p>
                                )}
                                {aceitar && (
                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="reagendamento-data"
                                            className="text-sm font-medium"
                                        >
                                            Nova data e hora (Fortaleza) *
                                        </label>
                                        <input
                                            autoFocus
                                            id="reagendamento-data"
                                            type="datetime-local"
                                            required
                                            value={dataHora}
                                            onChange={(event) => setDataHora(event.target.value)}
                                            min={`${estudo.startDate}T00:00`}
                                            max={`${estudo.endDate}T23:59`}
                                            disabled={ocupado || !permitido}
                                            aria-invalid={Boolean(errosCampos.newScheduledAt)}
                                            aria-describedby={`reagendamento-data-ajuda${errosCampos.newScheduledAt ? " reagendamento-data-erro" : ""}`}
                                            className={classesCampo}
                                        />
                                        <p
                                            id="reagendamento-data-ajuda"
                                            className="text-xs text-[var(--color-muted)]"
                                        >
                                            Escolha um horário futuro dentro do período do estudo.
                                        </p>
                                        {errosCampos.newScheduledAt && (
                                            <p
                                                id="reagendamento-data-erro"
                                                className="text-sm text-[var(--color-error)]"
                                            >
                                                {errosCampos.newScheduledAt}
                                            </p>
                                        )}
                                    </div>
                                )}
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="reagendamento-nota"
                                        className="text-sm font-medium"
                                    >
                                        {aceitar
                                            ? "Observação (opcional)"
                                            : "Justificativa da recusa *"}
                                    </label>
                                    <textarea
                                        autoFocus={!aceitar}
                                        id="reagendamento-nota"
                                        required={!aceitar}
                                        rows={3}
                                        maxLength={500}
                                        value={nota}
                                        onChange={(event) => setNota(event.target.value)}
                                        disabled={ocupado || !permitido}
                                        aria-invalid={Boolean(errosCampos.note)}
                                        aria-describedby={`reagendamento-nota-ajuda${errosCampos.note ? " reagendamento-nota-erro" : ""}`}
                                        className={classesCampo}
                                    />
                                    <p
                                        id="reagendamento-nota-ajuda"
                                        className="text-xs text-[var(--color-muted)]"
                                    >
                                        Até 500 caracteres.
                                    </p>
                                    {errosCampos.note && (
                                        <p
                                            id="reagendamento-nota-erro"
                                            className="text-sm text-[var(--color-error)]"
                                        >
                                            {errosCampos.note}
                                        </p>
                                    )}
                                </div>
                            </Modal.Body>
                            <Modal.Footer className="mt-0 shrink-0 flex-wrap justify-end gap-3 border-t border-[var(--color-border)] px-5 py-4">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    isDisabled={ocupado}
                                    onPress={fechar}
                                >
                                    Voltar
                                </Button>
                                <Button
                                    type="submit"
                                    variant={aceitar ? "primary" : "danger"}
                                    isDisabled={ocupado || requerAtualizacao || !permitido}
                                >
                                    {salvando
                                        ? "Registrando..."
                                        : aceitar
                                          ? "Confirmar aceite"
                                          : "Confirmar recusa"}
                                </Button>
                            </Modal.Footer>
                        </form>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}
