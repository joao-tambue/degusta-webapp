import { act, fireEvent, render, screen } from "@testing-library/react";
import { AxiosError, type AxiosResponse } from "axios";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { authService } from "@/services/auth.service";

const mockPush = jest.fn();
const mockSuccess = jest.fn();
const mockError = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: (...args: unknown[]) => mockSuccess(...args),
    error: (...args: unknown[]) => mockError(...args),
  },
}));

jest.mock("@/services/auth.service", () => ({
  authService: {
    requestPasswordReset: jest.fn(),
    verifyResetCode: jest.fn(),
    confirmPasswordReset: jest.fn(),
  },
}));

const service = jest.mocked(authService);

const refusal = (status: number, data: unknown = {}) =>
  new AxiosError("falhou", undefined, undefined, undefined, {
    status,
    data,
  } as AxiosResponse);

const heading = (name: string) => screen.findByRole("heading", { name });
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

async function goToCode() {
  render(<ResetPasswordForm />);
  type("Número de telefone", "923456748");
  press("Enviar código");
  await heading("Vê o teu SMS");
}

async function goToPassword() {
  await goToCode();
  type("Código de 6 dígitos", "482913");
  press("Confirmar código");
  await heading("Escolhe uma nova senha");
}

function savePassword(password: string, confirmation = password) {
  type("Nova senha", password);
  type("Repete a nova senha", confirmation);
  press("Guardar nova senha");
}

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    service.requestPasswordReset.mockResolvedValue(undefined);
    service.verifyResetCode.mockResolvedValue("token");
    service.confirmPasswordReset.mockResolvedValue(undefined);
  });

  it("resets the password in three steps and returns to login", async () => {
    await goToCode();
    expect(service.requestPasswordReset).toHaveBeenCalledWith("923456748");
    expect(screen.getByText(/terminado em 6748/)).toBeInTheDocument();
    expect(window.location.href).not.toContain("923456748");

    type("Código de 6 dígitos", "o código é 482913");
    press("Confirmar código");
    await heading("Escolhe uma nova senha");
    expect(service.verifyResetCode).toHaveBeenCalledWith("923456748", "482913");

    savePassword("Kizomba#2027");
    await screen.findByRole("button", { name: "Guardar nova senha" });
    expect(service.confirmPasswordReset).toHaveBeenCalledWith(
      "token",
      "Kizomba#2027",
    );
    expect(mockSuccess).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/login");
  });

  it("does not send an incomplete number", async () => {
    render(<ResetPasswordForm />);
    type("Número de telefone", "923");
    press("Enviar código");

    expect(await screen.findByRole("alert")).toHaveTextContent("9 dígitos");
    expect(service.requestPasswordReset).not.toHaveBeenCalled();
  });

  it.each([
    [refusal(429), "demasiadas tentativas"],
    [new AxiosError("Network Error"), "Sem ligação"],
    [refusal(500), "não conseguiu responder"],
  ])("explains a request that fails (%#)", async (error, message) => {
    service.requestPasswordReset.mockRejectedValue(error);
    render(<ResetPasswordForm />);
    type("Número de telefone", "923456748");
    press("Enviar código");

    await screen.findByRole("button", { name: "Enviar código" });
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining(message));
    expect(
      screen.queryByRole("heading", { name: "Vê o teu SMS" }),
    ).not.toBeInTheDocument();
  });

  it("asks for the missing digits before calling the server", async () => {
    await goToCode();
    type("Código de 6 dígitos", "482");
    press("Confirmar código");

    expect(await screen.findByText(/Faltam dígitos/)).toBeInTheDocument();
    expect(service.verifyResetCode).not.toHaveBeenCalled();
  });

  it("shows a wrong code next to the field and clears it on resend", async () => {
    service.verifyResetCode.mockRejectedValue(refusal(400));
    await goToCode();
    type("Código de 6 dígitos", "111111");
    press("Confirmar código");
    expect(await screen.findByText(/Código errado/)).toBeInTheDocument();

    press("Reenviar código");
    expect(screen.queryByText(/Código errado/)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Código de 6 dígitos")).toHaveValue("");
    await act(async () => {});
    expect(service.requestPasswordReset).toHaveBeenCalledTimes(2);
  });

  it("requires both passwords to match", async () => {
    await goToPassword();
    savePassword("Kizomba#2027", "Kizomba");

    expect(
      await screen.findByText("As senhas não são iguais."),
    ).toBeInTheDocument();
    expect(service.confirmPasswordReset).not.toHaveBeenCalled();
  });

  it("shows why the server refused the password", async () => {
    service.confirmPasswordReset.mockRejectedValue(
      refusal(400, { new_password: ["Senha demasiado comum."] }),
    );
    await goToPassword();
    savePassword("12345678");

    expect(
      await screen.findByText("Senha demasiado comum."),
    ).toBeInTheDocument();
  });

  it("starts again when the time to change the password runs out", async () => {
    service.confirmPasswordReset.mockRejectedValue(refusal(400));
    await goToPassword();
    savePassword("Kizomba#2027");

    await heading("Esqueceste a senha?");
    expect(mockError).toHaveBeenCalledWith(expect.stringContaining("acabou"));
    expect(screen.getByLabelText("Número de telefone")).toHaveValue(
      "923 456 748",
    );
  });
});
