import { render, screen, fireEvent } from "@testing-library/react";
import InventoryTable from "@/components/products/components/Inventory-table";

const mockUpdateProduct = jest.fn();
const mockDeleteProduct = jest.fn();
const mockGoToPrevPage = jest.fn();
const mockGoToNextPage = jest.fn();
const mockHandleOpenModal = jest.fn();
const mockHandleCloseModal = jest.fn();
const mockHandleEdit = jest.fn();
const mockHandleCloseEdit = jest.fn();

jest.mock("@/hooks/useInventory", () => ({
  useInventory: jest.fn(),
}));

jest.mock("@/components/ui/tabs", () => ({
  Tabs: ({ children, defaultValue }: { children: React.ReactNode; defaultValue: string }) => <div data-tabs={defaultValue}>{children}</div>,
  TabsContent: ({ children, value }: { children: React.ReactNode; value: string }) => <div data-tab-content={value}>{children}</div>,
  TabsList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TabsTrigger: ({ children, value }: { children: React.ReactNode; value: string }) => <button data-value={value}>{children}</button>,
}));

jest.mock("@/components/products/components/CategoriesManager", () => ({
  CategoriesManager: () => <div>Categories Manager Content</div>,
}));

jest.mock("@/components/ui/skeleton", () => ({
  SkeletonInventoryTable: () => <div>Skeleton</div>,
}));

jest.mock("@/components/products/components/SkeletonInventoryTable", () => ({
  SkeletonInventoryTable: () => <div>Skeleton</div>,
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const { useInventory } = jest.requireMock("@/hooks/useInventory");

const baseMock = {
  items: [
    { id: 1, name: "Pizza", price: "1500", stock: 10, description: "Pizza grande", image: "pizza.jpg", category: 1 },
    { id: 2, name: "Hambúrguer", price: "800", stock: 20, description: "Hambúrguer artesanal", image: null, category: 1 },
  ],
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  paginated: [
    { id: 1, name: "Pizza", price: "1500", stock: 10, description: "Pizza grande", image: "pizza.jpg", category: 1 },
    { id: 2, name: "Hambúrguer", price: "800", stock: 20, description: "Hambúrguer artesanal", image: null, category: 1 },
  ],
  perPage: 8,
  showModal: false,
  editingProduct: null,
  updateProduct: mockUpdateProduct,
  deleteProduct: mockDeleteProduct,
  deletingId: null,
  handleEdit: mockHandleEdit,
  handleCloseEdit: mockHandleCloseEdit,
  handleOpenModal: mockHandleOpenModal,
  handleCloseModal: mockHandleCloseModal,
  goToPrevPage: mockGoToPrevPage,
  goToNextPage: mockGoToNextPage,
};

function mockInventory(overrides: Record<string, unknown> = {}) {
  useInventory.mockReturnValue({ ...baseMock, ...overrides });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("InventoryTable", () => {
  describe("loading state", () => {
    it("renders skeleton when loading", () => {
      mockInventory({ loading: true });
      render(<InventoryTable />);

      expect(screen.getByText("Skeleton")).toBeInTheDocument();
    });
  });

  describe("error state", () => {
    it("renders error message", () => {
      mockInventory({ error: "Erro ao carregar" });
      render(<InventoryTable />);

      expect(screen.getByText("Erro ao carregar")).toBeInTheDocument();
    });
  });

  describe("header", () => {
    it("renders title and export button", () => {
      mockInventory();
      render(<InventoryTable />);
  
      expect(screen.getAllByText("Inventário de produtos").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Adicionar Produto").length).toBeGreaterThanOrEqual(1);
    });

    it("opens add modal on button click", () => {
      mockInventory();
      render(<InventoryTable />);

      fireEvent.click(screen.getByText("Adicionar Produto"));
      expect(mockHandleOpenModal).toHaveBeenCalled();
    });
  });

  describe("product table", () => {
    it("renders product rows", () => {
      mockInventory();
      render(<InventoryTable />);

      expect(screen.getByText("Pizza")).toBeInTheDocument();
      expect(screen.getByText("Hambúrguer")).toBeInTheDocument();
    });

    it("renders product prices", () => {
      mockInventory();
      render(<InventoryTable />);

      expect(screen.getByText("1500 kz")).toBeInTheDocument();
      expect(screen.getByText("800 kz")).toBeInTheDocument();
    });

    it("shows empty state when no products", () => {
      mockInventory({ paginated: [], items: [] });
      render(<InventoryTable />);

      expect(screen.getByText("Nenhum produto encontrado.")).toBeInTheDocument();
    });
  });

  describe("tabs", () => {
    it("renders tabs", () => {
      mockInventory();
      render(<InventoryTable />);

      expect(screen.getByText("Produtos")).toBeInTheDocument();
      expect(screen.getByText("Categorias")).toBeInTheDocument();
    });
  });
});
