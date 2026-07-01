import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BulkSmsDialog } from "@/components/marketing/components/BulkSmsDialog";

const mockNotifySuccess = jest.fn();
const mockNotifyError = jest.fn();

jest.mock("@/services/messaging.service", () => ({
  messagingService: {
    sendBulk: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: (...args: unknown[]) => mockNotifySuccess(...args),
    error: (...args: unknown[]) => mockNotifyError(...args),
  },
}));

jest.mock("@/components/ui/select", () => ({
  Select: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ children, value }: { children: React.ReactNode; value: string }) => (
    <div data-value={value}>{children}</div>
  ),
  SelectTrigger: ({ children, ...props }: Record<string, unknown> & { children: React.ReactNode }) => <button {...props}>{children}</button>,
  SelectValue: () => <span>placeholder</span>,
}));

const { messagingService } = jest.requireMock("@/services/messaging.service");

describe("BulkSmsDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders dialog when open", () => {
    render(<BulkSmsDialog open={true} onClose={jest.fn()} />);

    expect(screen.getByText("Enviar SMS em massa")).toBeInTheDocument();
    expect(screen.getByText("Envie uma mensagem SMS para os clientes.")).toBeInTheDocument();
  });

  it("disables Enviar button when message is empty", () => {
    render(<BulkSmsDialog open={true} onClose={jest.fn()} />);

    expect(screen.getByText("Enviar")).toBeDisabled();
  });

  it("enables Enviar button when message is not empty", () => {
    render(<BulkSmsDialog open={true} onClose={jest.fn()} />);

    const textarea = screen.getByPlaceholderText("Digite a mensagem...");
    fireEvent.change(textarea, { target: { value: "Olá" } });

    expect(screen.getByText("Enviar")).not.toBeDisabled();
  });

  it("sends message and calls onClose on success", async () => {
    const onClose = jest.fn();
    messagingService.sendBulk.mockResolvedValue(undefined);

    render(<BulkSmsDialog open={true} onClose={onClose} />);

    const textarea = screen.getByPlaceholderText("Digite a mensagem...");
    fireEvent.change(textarea, { target: { value: "Olá clientes!" } });

    fireEvent.click(screen.getByText("Enviar"));

    await waitFor(() => {
      expect(messagingService.sendBulk).toHaveBeenCalledWith({
        message: "Olá clientes!",
        target: "todos",
        days: 30,
      });
    });

    expect(mockNotifySuccess).toHaveBeenCalledWith("Mensagem enviada com sucesso!");
    expect(onClose).toHaveBeenCalled();
  });

  it("shows error toast on send failure", async () => {
    messagingService.sendBulk.mockRejectedValue(new Error("Erro"));

    render(<BulkSmsDialog open={true} onClose={jest.fn()} />);

    const textarea = screen.getByPlaceholderText("Digite a mensagem...");
    fireEvent.change(textarea, { target: { value: "Teste" } });

    fireEvent.click(screen.getByText("Enviar"));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith("Erro ao enviar mensagem.");
    });
  });

  it("disables button while sending", async () => {
    messagingService.sendBulk.mockImplementation(() => new Promise(() => {}));

    render(<BulkSmsDialog open={true} onClose={jest.fn()} />);

    const textarea = screen.getByPlaceholderText("Digite a mensagem...");
    fireEvent.change(textarea, { target: { value: "Teste" } });

    fireEvent.click(screen.getByText("Enviar"));

    await waitFor(() => {
      expect(screen.getByText("A enviar...")).toBeDisabled();
    });
  });
});
