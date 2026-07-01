import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { EmployeeManagement } from "@/components/settings/EmployeeManagement";

const mockAdmins = [
  {
    id: 1,
    name: "João Silva",
    email: "joao@degusta.ao",
    phone: "923456789",
    cargo: "Gestor",
    role: { name: "ADMIN" },
    is_active: true,
    data_joined: "2025-01-15T10:00:00Z",
  },
  {
    id: 2,
    name: "Maria Santos",
    email: "maria@degusta.ao",
    phone: "923456780",
    cargo: null,
    role: { name: "SUPERADMIN" },
    is_active: false,
    data_joined: "2024-06-01T10:00:00Z",
  },
];

jest.mock("@/hooks/use-admins", () => ({
  useAdmins: jest.fn(),
}));

jest.mock("@/services/export.service", () => ({
  exportService: {
    users: jest.fn(),
  },
}));

jest.mock("@/components/settings/_components/AddEmployeeDialog", () => ({
  AddEmployeeDialog: () => <button>Adicionar Funcionário</button>,
}));

jest.mock("@/components/ui/card", () => ({
  Card: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
}));

jest.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className }: { className?: string }) => <div className={className} data-slot="skeleton" />,
}));

const { useAdmins } = jest.requireMock("@/hooks/use-admins");

function mockUseAdmins(overrides: Record<string, unknown> = {}) {
  useAdmins.mockReturnValue({
    admins: mockAdmins,
    isLoading: false,
    isError: false,
    remove: jest.fn(),
    isRemoving: false,
    removingId: null,
    ...overrides,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("EmployeeManagement", () => {
  describe("loading state", () => {
    it("renders skeletons", () => {
      mockUseAdmins({ isLoading: true });
      const { container } = render(<EmployeeManagement />);

      const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
      expect(skeletons.length).toBeGreaterThanOrEqual(6);
    });
  });

  describe("error state", () => {
    it("renders error message", () => {
      mockUseAdmins({ isError: true });
      render(<EmployeeManagement />);

      expect(screen.getByText("Erro ao carregar funcionários. Tente novamente.")).toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("renders empty message when no admins", () => {
      mockUseAdmins({ admins: [] });
      render(<EmployeeManagement />);

      expect(screen.getByText(/Nenhum funcionário cadastrado/)).toBeInTheDocument();
    });
  });

  describe("admin list", () => {
    it("renders admin cards", () => {
      mockUseAdmins();
      render(<EmployeeManagement />);

      expect(screen.getByText("João Silva")).toBeInTheDocument();
      expect(screen.getByText("Maria Santos")).toBeInTheDocument();
    });

    it("renders admin info", () => {
      mockUseAdmins();
      render(<EmployeeManagement />);

      expect(screen.getByText("joao@degusta.ao")).toBeInTheDocument();
      expect(screen.getByText("Gestor")).toBeInTheDocument();
      expect(screen.getByText("Activo")).toBeInTheDocument();
      expect(screen.getByText("Inactivo")).toBeInTheDocument();
    });

    it("renders role badges", () => {
      mockUseAdmins();
      render(<EmployeeManagement />);

      expect(screen.getByText("ADMIN")).toBeInTheDocument();
      expect(screen.getByText("SUPERADMIN")).toBeInTheDocument();
    });

    it("renders total count", () => {
      mockUseAdmins();
      render(<EmployeeManagement />);

      expect(screen.getByText("2")).toBeInTheDocument();
    });
  });

  describe("export button", () => {
    it("renders export CSV button", () => {
      mockUseAdmins();
      render(<EmployeeManagement />);

      expect(screen.getByText("Exportar CSV")).toBeInTheDocument();
    });

    it("calls exportService.users on click", () => {
      const { exportService } = jest.requireMock("@/services/export.service");
      mockUseAdmins();
      render(<EmployeeManagement />);

      fireEvent.click(screen.getByText("Exportar CSV"));

      expect(exportService.users).toHaveBeenCalled();
    });
  });

  describe("delete flow", () => {
    it("shows alert dialog when delete button is clicked", () => {
      const remove = jest.fn();
      mockUseAdmins({ remove });
      render(<EmployeeManagement />);

      const deleteButtons = screen.getAllByRole("button");
      const trashButton = deleteButtons.find(
        (b) => b.querySelector('[class*="text-red-500"]') || b.innerHTML.includes("Trash2"),
      );

      if (trashButton) {
        fireEvent.click(trashButton);
      }

      expect(screen.getByText("Remover Funcionário")).toBeInTheDocument();
      expect(screen.getByText("Sim, remover")).toBeInTheDocument();
    });
  });
});
