import { render, screen, fireEvent } from "@testing-library/react";
import { RolesManager } from "@/components/settings/RolesManager";

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();

jest.mock("@/hooks/useRoles", () => ({
  useRoles: jest.fn(),
}));

jest.mock("@/lib/notification", () => ({
  notify: { success: jest.fn(), error: jest.fn() },
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const { useRoles } = jest.requireMock("@/hooks/useRoles");

const mockPermissions = [
  { id: 1, codename: "view_dashboard", name: "Ver Dashboard", description: "Acesso ao dashboard" },
  { id: 2, codename: "manage_products", name: "Gerir Produtos", description: "CRUD de produtos" },
];

const mockRoles = [
  { id: 1, name: "SUPERADMIN", permissions: mockPermissions },
  { id: 2, name: "ADMIN", permissions: [mockPermissions[0]] },
];

const baseMock = {
  roles: [],
  permissions: [],
  isLoading: false,
  create: mockCreate,
  isCreating: false,
  update: mockUpdate,
  isUpdating: false,
  remove: mockRemove,
  isRemoving: false,
  removingId: null,
};

function mockUseRoles(overrides: Partial<typeof baseMock> = {}) {
  useRoles.mockReturnValue({ ...baseMock, ...overrides });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("RolesManager", () => {
  describe("loading state", () => {
    it("renders skeletons when isLoading is true", () => {
      mockUseRoles({ isLoading: true });
      const { container } = render(<RolesManager />);

      const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
      expect(skeletons.length).toBeGreaterThanOrEqual(3);
    });

    it("does not render table when loading", () => {
      mockUseRoles({ isLoading: true });
      render(<RolesManager />);

      expect(screen.queryByText("Nome")).not.toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("shows empty message when no roles", () => {
      mockUseRoles({ roles: [] });
      render(<RolesManager />);

      expect(screen.getByText("Nenhuma role criada.")).toBeInTheDocument();
    });
  });

  describe("list state", () => {
    it("renders role names", () => {
      mockUseRoles({ roles: mockRoles, permissions: mockPermissions });
      render(<RolesManager />);

      expect(screen.getByText("SUPERADMIN")).toBeInTheDocument();
      expect(screen.getByText("ADMIN")).toBeInTheDocument();
    });

    it("renders permission badges", () => {
      mockUseRoles({ roles: mockRoles, permissions: mockPermissions });
      render(<RolesManager />);

      const dashboardBadges = screen.getAllByText("Ver Dashboard");
      expect(dashboardBadges.length).toBeGreaterThanOrEqual(1);

      const produtosBadges = screen.getAllByText("Gerir Produtos");
      expect(produtosBadges.length).toBeGreaterThanOrEqual(1);
    });

    it("shows total count of roles", () => {
      mockUseRoles({ roles: mockRoles, permissions: mockPermissions });
      render(<RolesManager />);

      expect(screen.getByText("2")).toBeInTheDocument();
    });

    it("shows 'Nenhuma' when role has no permissions", () => {
      mockUseRoles({
        roles: [{ id: 3, name: "GUEST", permissions: [] }],
        permissions: mockPermissions,
      });
      render(<RolesManager />);

      expect(screen.getByText("Nenhuma")).toBeInTheDocument();
    });

    it("shows overflow badge when more than 5 permissions", () => {
      const manyPerms = Array.from({ length: 8 }, (_, i) => ({
        id: i + 10,
        codename: `perm_${i}`,
        name: `Permissão ${i + 1}`,
        description: "",
      }));
      mockUseRoles({
        roles: [{ id: 4, name: "SUPER", permissions: manyPerms }],
        permissions: mockPermissions,
      });
      render(<RolesManager />);

      expect(screen.getByText("+3")).toBeInTheDocument();
    });

    it("applies opacity when role is being deleted", () => {
      mockUseRoles({
        roles: mockRoles,
        permissions: mockPermissions,
        isRemoving: true,
        removingId: 1,
      });
      const { container } = render(<RolesManager />);

      const rows = container.querySelectorAll("tbody tr");
      expect(rows[0].className).toContain("opacity-50");
      expect(rows[1].className).not.toContain("opacity-50");
    });
  });

  describe("create dialog", () => {
    it("opens dialog when Nova Role button is clicked", () => {
      mockUseRoles({ roles: mockRoles, permissions: mockPermissions });
      render(<RolesManager />);

      fireEvent.click(screen.getByText("Nova Role"));

      expect(screen.getByText("Criar Nova Role")).toBeInTheDocument();
    });

    it("shows permissions in create dialog", () => {
      mockUseRoles({ roles: mockRoles, permissions: mockPermissions });
      render(<RolesManager />);

      fireEvent.click(screen.getByText("Nova Role"));

      const permissionsText = screen.getAllByText("Ver Dashboard");
      expect(permissionsText.length).toBeGreaterThanOrEqual(2);

      const produtosText = screen.getAllByText("Gerir Produtos");
      expect(produtosText.length).toBeGreaterThanOrEqual(1);
    });

    it("shows 'Nenhuma permissão disponível' when no permissions", () => {
      mockUseRoles({ roles: mockRoles, permissions: [] });
      render(<RolesManager />);

      fireEvent.click(screen.getByText("Nova Role"));

      expect(
        screen.getByText("Nenhuma permissão disponível."),
      ).toBeInTheDocument();
    });
  });
});
