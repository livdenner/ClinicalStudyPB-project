import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ApiClientError } from "../../services/api/apiClient";
import { estudoAgendamento } from "../../test/fixtures/agendamento";
import { promessaControlada } from "../../test/fixtures/fluxos-web";
import { pedidoReagendamento } from "../../test/fixtures/reagendamento";
import { ModalDecisaoReagendamento } from "./ModalDecisaoReagendamento";

type Props = Parameters<typeof ModalDecisaoReagendamento>[0];

beforeEach(() => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-16T12:00:00Z"));
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

/** Callbacks simulam a fronteira da API; a integração HTTP permanece na suíte da página. @author Lívia */
function abrir(overrides: Partial<Props> = {}) {
    const props: Props = {
        solicitacao: pedidoReagendamento,
        decisao: "ACCEPTED",
        estudo: estudoAgendamento,
        permitido: true,
        consultaEmAndamento: false,
        onFechar: vi.fn(),
        onConfirmar: vi.fn<Props["onConfirmar"]>().mockResolvedValue(undefined),
        onAtualizar: vi.fn<Props["onAtualizar"]>().mockResolvedValue(undefined),
        ...overrides,
    };
    return { ...render(<ModalDecisaoReagendamento {...props} />), props };
}

function dataHora(value: string) {
    fireEvent.change(screen.getByLabelText(/Nova data e hora/), { target: { value } });
}
function nota(value: string) {
    fireEvent.change(screen.getByLabelText(/Observação \(opcional\)|Justificativa da recusa/), {
        target: { value },
    });
}
function confirmar(decisao: Props["decisao"] = "ACCEPTED") {
    fireEvent.click(
        screen.getByRole("button", {
            name: decisao === "ACCEPTED" ? "Confirmar aceite" : "Confirmar recusa",
        })
    );
}

it("RF19 / T28.7: aceite exige data e destaca o campo antes de chamar a API", async () => {
    const { props } = abrir({
        solicitacao: { ...pedidoReagendamento, suggestedScheduledAt: undefined },
    });
    confirmar();
    expect(await screen.findByText("Informe a nova data e hora da visita.")).toBeInTheDocument();
    const campo = screen.getByLabelText(/Nova data e hora/);
    expect(campo).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(campo).toHaveFocus());
    expect(props.onConfirmar).not.toHaveBeenCalled();
});

it.each([
    {
        cenario: "passada",
        value: "2027-01-15T09:00",
        inicio: "2027-01-01",
        mensagem: "A nova data e hora devem estar no futuro.",
    },
    {
        cenario: "antes do início",
        value: "2027-01-20T09:00",
        inicio: "2027-02-01",
        mensagem: "A nova data deve estar dentro do período do estudo.",
    },
    {
        cenario: "após o fim",
        value: "2028-01-01T09:00",
        inicio: "2027-01-01",
        mensagem: "A nova data deve estar dentro do período do estudo.",
    },
])("RF19 / T28.7: data $cenario impede envio", async ({ value, inicio, mensagem }) => {
    const { props } = abrir({ estudo: { ...estudoAgendamento, startDate: inicio } });
    dataHora(value);
    confirmar();
    expect(await screen.findByText(mensagem)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nova data e hora/)).toHaveValue(value);
    expect(props.onConfirmar).not.toHaveBeenCalled();
});

it("RF19 / T28.7: aceite converte horário de Fortaleza e normaliza observação opcional", async () => {
    const { props } = abrir();
    dataHora("2027-02-20T14:30");
    nota("  Ajuste fictício solicitado  ");
    confirmar();
    await waitFor(() =>
        expect(props.onConfirmar).toHaveBeenCalledExactlyOnceWith({
            decision: "ACCEPTED",
            newScheduledAt: "2027-02-20T17:30:00.000Z",
            note: "Ajuste fictício solicitado",
        })
    );
});

it("RF19 / T28.7: aceite com observação em branco omite note do envio", async () => {
    const { props } = abrir();
    nota("   ");
    confirmar();
    await waitFor(() =>
        expect(props.onConfirmar).toHaveBeenCalledExactlyOnceWith({
            decision: "ACCEPTED",
            newScheduledAt: "2027-02-17T12:00:00.000Z",
        })
    );
});

it.each([
    { cenario: "vazia", value: "", mensagem: "Informe a justificativa da recusa." },
    { cenario: "apenas espaços", value: "   ", mensagem: "Informe a justificativa da recusa." },
    {
        cenario: "acima de 500 caracteres",
        value: "x".repeat(501),
        mensagem: "A observação deve ter até 500 caracteres.",
    },
])("RF19 / T28.7: justificativa $cenario bloqueia recusa", async ({ value, mensagem }) => {
    const { props } = abrir({ decisao: "DECLINED" });
    nota(value);
    confirmar("DECLINED");
    expect(await screen.findByText(mensagem)).toBeInTheDocument();
    expect(screen.getByLabelText(/Justificativa da recusa/)).toHaveAttribute(
        "aria-invalid",
        "true"
    );
    expect(props.onConfirmar).not.toHaveBeenCalled();
});

it.each([
    {
        cenario: "normalizada",
        value: "  Janela fictícia indisponível  ",
        esperado: "Janela fictícia indisponível",
    },
    { cenario: "no limite de 500 caracteres", value: "x".repeat(500), esperado: "x".repeat(500) },
])(
    "RF19 / T28.7: recusa $cenario envia justificativa sem nova data",
    async ({ value, esperado }) => {
        const { props } = abrir({ decisao: "DECLINED" });
        expect(screen.queryByLabelText(/Nova data e hora/)).not.toBeInTheDocument();
        nota(value);
        confirmar("DECLINED");
        await waitFor(() =>
            expect(props.onConfirmar).toHaveBeenCalledExactlyOnceWith({
                decision: "DECLINED",
                note: esperado,
            })
        );
    }
);

it("RF19 / T28.7: erro 400 preserva mensagem, erro de campo e dados preenchidos", async () => {
    const onConfirmar = vi
        .fn<Props["onConfirmar"]>()
        .mockRejectedValue(
            new ApiClientError("Horário recusado pela API.", {
                status: 400,
                fieldErrors: [{ field: "newScheduledAt", message: "Selecione outro horário." }],
            })
        );
    const { props } = abrir({ onConfirmar });
    nota("Observação fictícia preservada");
    confirmar();
    expect((await screen.findByRole("alert")).textContent).toBe("Horário recusado pela API.");
    expect(screen.getByText("Selecione outro horário.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nova data e hora/)).toHaveValue("2027-02-17T09:00");
    expect(screen.getByLabelText(/Observação \(opcional\)/)).toHaveValue(
        "Observação fictícia preservada"
    );
    expect(props.onFechar).not.toHaveBeenCalled();
    expect(props.onAtualizar).not.toHaveBeenCalled();
});

it("RF19 / T28.7: erro 409 bloqueia confirmação até recuperar a consulta", async () => {
    const onConfirmar = vi
        .fn<Props["onConfirmar"]>()
        .mockRejectedValueOnce(new ApiClientError("A versão do pedido mudou.", { status: 409 }))
        .mockResolvedValue(undefined);
    const onAtualizar = vi
        .fn<Props["onAtualizar"]>()
        .mockRejectedValueOnce(
            new ApiClientError("Não foi possível consultar o pedido.", { status: 500 })
        )
        .mockResolvedValue(undefined);
    abrir({ onConfirmar, onAtualizar });
    confirmar();
    expect(await screen.findByText("Não foi possível consultar o pedido.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirmar aceite" })).toBeDisabled();
    fireEvent.submit(screen.getByRole("button", { name: "Confirmar aceite" }).closest("form")!);
    expect(onConfirmar).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Atualizar dados" }));
    await waitFor(() =>
        expect(screen.getByRole("button", { name: "Confirmar aceite" })).toBeEnabled()
    );
    expect(onAtualizar).toHaveBeenCalledTimes(2);
    expect(onConfirmar).toHaveBeenCalledOnce();
    expect(screen.getByLabelText(/Nova data e hora/)).toHaveValue("2027-02-17T09:00");
    confirmar();
    await waitFor(() => expect(onConfirmar).toHaveBeenCalledTimes(2));
});

it("RF19 / T28.7: perda de permissão impede nova decisão, inclusive submit direto", () => {
    const { props, rerender } = abrir();
    rerender(<ModalDecisaoReagendamento {...props} permitido={false} />);
    const botao = screen.getByRole("button", { name: "Confirmar aceite" });
    expect(botao).toBeDisabled();
    fireEvent.submit(botao.closest("form")!);
    expect(props.onConfirmar).not.toHaveBeenCalled();
});

it("RF19 / T28.7: consulta da agenda em andamento bloqueia confirmação até terminar", async () => {
    const { props, rerender } = abrir({ consultaEmAndamento: true });
    expect(screen.getByRole("button", { name: "Confirmar aceite" })).toBeDisabled();
    expect(screen.getByText("Atualizando pedido e agenda...")).toBeInTheDocument();
    fireEvent.submit(screen.getByRole("button", { name: "Confirmar aceite" }).closest("form")!);
    expect(props.onConfirmar).not.toHaveBeenCalled();
    rerender(<ModalDecisaoReagendamento {...props} consultaEmAndamento={false} />);
    confirmar();
    await waitFor(() => expect(props.onConfirmar).toHaveBeenCalledOnce());
});

it("RF19 / T28.7: envio pendente impede duplicidade e fechamento", async () => {
    const pendente = promessaControlada<void>();
    const onConfirmar = vi.fn<Props["onConfirmar"]>().mockReturnValue(pendente.promessa);
    const { props } = abrir({ onConfirmar });
    const form = screen.getByRole("button", { name: "Confirmar aceite" }).closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(onConfirmar).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Registrando..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Voltar" })).toBeDisabled();
    expect(screen.getByLabelText(/Nova data e hora/)).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape", code: "Escape" });
    expect(props.onFechar).not.toHaveBeenCalled();
    await act(async () => pendente.resolver(undefined));
    await waitFor(() => expect(screen.getByRole("button", { name: "Voltar" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(props.onFechar).toHaveBeenCalledOnce();
});
