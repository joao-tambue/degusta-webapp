import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LoginForm } from "@/components/LoginForm";

const mockLogin = jest.fn();

jest.mock("@/hooks/useAuth", () => ({
  useAuth: jest.fn(),
}));

const { useAuth } = jest.requireMock("@/hooks/useAuth");

const phone = () => screen.getByLabelText("Número de telefone");
const password = () => screen.getByLabelText("Senha");
const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

describe("LoginForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ login: mockLogin, loading: false });
  });

  it("renders form fields and login button", () => {
    render(<LoginForm />);

    expect(phone()).toHaveAttribute("type", "tel");
    expect(password()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  it("renders title and description", () => {
    render(<LoginForm />);

    expect(
      screen.getByRole("heading", { name: "Painel da Degusta" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Entra com o número que a administração registou."),
    ).toBeInTheDocument();
  });

  it("links to password recovery", () => {
    render(<LoginForm />);

    expect(
      screen.getByRole("link", { name: "Esqueci a senha" }),
    ).toHaveAttribute("href", "/resetpassword");
  });

  it("toggles password visibility", () => {
    render(<LoginForm />);
    expect(password()).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(password()).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(password()).toHaveAttribute("type", "password");
  });

  it("shows loading state on button", () => {
    useAuth.mockReturnValue({ login: mockLogin, loading: true });
    render(<LoginForm />);

    expect(screen.getByRole("button", { name: "A entrar…" })).toBeDisabled();
  });

  it("shows validation errors for empty fields and focuses the first", async () => {
    render(<LoginForm />);
    submit();

    await waitFor(() => {
      expect(phone()).toHaveAccessibleDescription(
        "O número deve ter pelo menos 9 dígitos",
      );
      expect(password()).toHaveAccessibleDescription(
        "A senha deve ter no mínimo 6 caracteres",
      );
    });
    expect(phone()).toHaveFocus();
  });

  it("groups the number on screen but sends only the digits", async () => {
    mockLogin.mockResolvedValue(undefined);
    render(<LoginForm />);

    fireEvent.change(phone(), { target: { value: "+244 923456789" } });
    fireEvent.change(password(), { target: { value: "123456" } });
    expect(phone()).toHaveValue("923 456 789");
    submit();

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        phone: "923456789",
        password: "123456",
      });
    });
  });

  it("does not submit when form is invalid", async () => {
    render(<LoginForm />);

    fireEvent.change(phone(), { target: { value: "123" } });
    fireEvent.change(password(), { target: { value: "12" } });
    submit();

    expect(await screen.findAllByRole("alert")).toHaveLength(2);
    expect(mockLogin).not.toHaveBeenCalled();
  });
});
