import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CategoriesManager } from "@/components/products/components/CategoriesManager";

const mockCategories = [
  { id: 1, name: "Pizza" },
  { id: 2, name: "Bebidas" },
];

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();

jest.mock("@/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

const { useCategories } = jest.requireMock("@/hooks/useCategories");

function mockUseCategories(overrides: Record<string, unknown> = {}) {
  useCategories.mockReturnValue({
    categories: mockCategories,
    isLoading: false,
    create: mockCreate,
    isCreating: false,
    update: mockUpdate,
    isUpdating: false,
    remove: mockRemove,
    isRemoving: false,
    ...overrides,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("CategoriesManager", () => {
  describe("loading state", () => {
    it("renders skeletons when isLoading", () => {
      mockUseCategories({ isLoading: true });
      const { container } = render(<CategoriesManager />);

      const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
      expect(skeletons.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("empty state", () => {
    it("shows empty message when no categories", () => {
      mockUseCategories({ categories: [] });
      render(<CategoriesManager />);

      expect(screen.getByText("Nenhuma categoria criada.")).toBeInTheDocument();
    });
  });

  describe("list state", () => {
    it("renders category list", () => {
      mockUseCategories();
      render(<CategoriesManager />);

      expect(screen.getByText("Pizza")).toBeInTheDocument();
      expect(screen.getByText("Bebidas")).toBeInTheDocument();
    });

    it("renders title and description", () => {
      mockUseCategories();
      render(<CategoriesManager />);

      expect(screen.getByText("Categorias")).toBeInTheDocument();
      expect(screen.getByText("Gerencie as categorias dos produtos")).toBeInTheDocument();
    });
  });

  describe("create dialog", () => {
    it("opens dialog when Nova Categoria is clicked", () => {
      mockUseCategories();
      render(<CategoriesManager />);

      fireEvent.click(screen.getByRole("button", { name: /Nova Categoria/i }));

      expect(screen.getByText("Criar")).toBeInTheDocument();
    });

    it("creates category and closes dialog", async () => {
      mockCreate.mockResolvedValue(undefined);
      mockUseCategories();
      render(<CategoriesManager />);

      fireEvent.click(screen.getByRole("button", { name: /Nova Categoria/i }));

      const input = screen.getByPlaceholderText("Ex: Pizzas");
      fireEvent.change(input, { target: { value: "Sobremesas" } });

      fireEvent.click(screen.getByText("Criar"));

      await waitFor(() => {
        expect(mockCreate).toHaveBeenCalledWith({ name: "Sobremesas" });
      });
    });
  });

  describe("edit dialog", () => {
    it("opens edit dialog when edit icon is clicked", () => {
      mockUseCategories();
      render(<CategoriesManager />);

      const pencilButton = screen.getAllByRole("button").find(
        (b) => b.querySelector(".lucide-pencil"),
      );
      if (pencilButton) fireEvent.click(pencilButton);

      expect(screen.getByText("Salvar")).toBeInTheDocument();
    });
  });
});
