import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LoginForm } from "@/components/LoginForm";

const mockLogin = jest.fn();

jest.mock("@/hooks/useAuth", () => ({
  useAuth: jest.fn(),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => {
    const { fill, ...rest } = props;
    return <img {...rest} />;
  },
}));

const { useAuth } = jest.requireMock("@/hooks/useAuth");

describe("LoginForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ login: mockLogin, loading: false });
  });

  it("renders form fields and login button", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText("Número")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  it("renders title and description", () => {
    render(<LoginForm />);

    expect(screen.getByText("Bem-Vindo de Volta")).toBeInTheDocument();
    expect(screen.getByText("Faça login para a sua conta")).toBeInTheDocument();
  });

  it("toggles password visibility", () => {
    render(<LoginForm />);

    const passwordInput = screen.getByLabelText("Senha");
    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleButton = screen.getByRole("button", { name: "" });
    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("shows loading state on button", () => {
    useAuth.mockReturnValue({ login: mockLogin, loading: true });
    render(<LoginForm />);

    expect(screen.getByRole("button", { name: "Entrando..." })).toBeDisabled();
  });

  it("shows validation errors for empty fields", async () => {
    render(<LoginForm />);

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(
        screen.getByText("O número deve ter pelo menos 9 dígitos"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("A senha deve ter no mínimo 6 caracteres"),
      ).toBeInTheDocument();
    });
  });

  it("calls login on valid submission", async () => {
    mockLogin.mockResolvedValue(undefined);
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Número"), {
      target: { value: "923456789" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        phone: "923456789",
        password: "123456",
      });
    });
  });

  it("does not submit when form is invalid", async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText("Número"), {
      target: { value: "123" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "12" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(mockLogin).not.toHaveBeenCalled();
    });
  });
});
