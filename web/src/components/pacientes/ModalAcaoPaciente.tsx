import { useRef, useState } from "react";
import { Button, Modal } from "@heroui/react";
import { Link } from "react-router-dom";
import { ApiClientError } from "../../services/api/apiClient";
import { arquivarPacienteExpirado, desativarPaciente } from "../../services/pacientes";
import type { PacienteApi } from "../../types/paciente";
import type { AcaoPaciente } from "./ListaPacientes";

/** Confirma operações sem exclusão física e preserva mensagens da API. @author Lívia */
export function ModalAcaoPaciente({
    paciente,
    acao,
    token,
    onFechar,
    onConcluido,
}: {
    paciente: PacienteApi;
    acao: AcaoPaciente;
    token: string;
    onFechar: () => void;
    onConcluido: (paciente: PacienteApi) => void;
}) {
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState<{ message: string; code?: string }>();
    const enviando = useRef(false);
    const erroRef = useRef<HTMLDivElement>(null);
    const arquivar = acao === "archive-expired";
    async function confirmar() {
        if (enviando.current) return;
        enviando.current = true;
        setSalvando(true);
        setErro(undefined);
        try {
            const atualizado = await (arquivar ? arquivarPacienteExpirado : desativarPaciente)(
                paciente.userId,
                token
            );
            onConcluido(atualizado);
        } catch (error) {
            setErro(
                error instanceof ApiClientError
                    ? error
                    : { message: "Não foi possível concluir a operação. Tente novamente." }
            );
            requestAnimationFrame(() => erroRef.current?.focus());
        } finally {
            enviando.current = false;
            setSalvando(false);
        }
    }
    return (
        <Modal>
            <Modal.Backdrop
                isOpen
                isDismissable={!salvando}
                isKeyboardDismissDisabled={salvando}
                onOpenChange={(aberto) => {
                    if (!aberto && !enviando.current) onFechar();
                }}
                className="bg-black/40"
            >
                <Modal.Container placement="center" scroll="inside" className="p-4">
                    <Modal.Dialog
                        aria-busy={salvando}
                        className="w-full max-w-lg rounded-xl bg-white p-5 text-[var(--color-text)] shadow-xl"
                    >
                        <Modal.Header>
                            <Modal.Heading>
                                {arquivar ? "Arquivar conta expirada" : "Desativar conta"}
                            </Modal.Heading>
                        </Modal.Header>
                        <Modal.Body className="flex flex-col gap-4 py-4">
                            <p>
                                <strong>{paciente.name}</strong>
                                <br />
                                {paciente.email}
                            </p>
                            <p>
                                {arquivar
                                    ? "A conta nunca ativada será arquivada e o convite antigo será invalidado."
                                    : "A conta perderá o acesso e eventuais convites serão invalidados. Participações ativas impedem a desativação."}{" "}
                                O histórico será preservado.
                            </p>
                            {erro && (
                                <div
                                    role="alert"
                                    tabIndex={-1}
                                    ref={erroRef}
                                    className="rounded-lg bg-[var(--color-error-soft)] p-3 text-[var(--color-error)]"
                                >
                                    <p>{erro.message}</p>
                                    {erro.code === "PATIENT_HAS_ACTIVE_PARTICIPATION" && (
                                        <div className="mt-2">
                                            <p>
                                                Abra o estudo e registre a retirada na aba
                                                Participantes antes de tentar novamente.
                                            </p>
                                            {[
                                                ...new Map(
                                                    paciente.studies
                                                        .filter(
                                                            (estudo) =>
                                                                estudo.participationStatus ===
                                                                "ACTIVE"
                                                        )
                                                        .map((estudo) => [estudo.studyId, estudo])
                                                ).values(),
                                            ].map((estudo) => (
                                                <p key={estudo.studyId}>
                                                    <Link
                                                        className="underline"
                                                        to={`/estudos/${estudo.studyId}`}
                                                    >
                                                        {estudo.studyTitle}
                                                    </Link>
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </Modal.Body>
                        <Modal.Footer className="flex flex-wrap justify-end gap-3">
                            <Button variant="secondary" isDisabled={salvando} onPress={onFechar}>
                                Voltar
                            </Button>
                            <Button
                                variant={arquivar ? "primary" : "danger"}
                                isDisabled={salvando}
                                onPress={confirmar}
                            >
                                {salvando
                                    ? "Processando..."
                                    : arquivar
                                      ? "Confirmar arquivamento"
                                      : "Confirmar desativação"}
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}
