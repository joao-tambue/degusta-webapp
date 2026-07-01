import { render, screen, fireEvent } from "@testing-library/react";
import AddProductModal from "@/components/products/components/add-product-modal";

const mockOnClose = jest.fn();
const mockHandleSubmit = jest.fn();
const mockHandleChange = jest.fn();
const mockHandleImageClick = jest.fn();
const mockHandleImageChange = jest.fn();

jest.mock("@/hooks/useAddProduct", () => ({
  useAddProduct: jest.fn(),
}));

jest.mock("@/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

jest.mock("@/components/products/components/input", () => ({
  Input: ({ label, name, ...props }: { label: string; name: string } & Record<string, unknown>) => (
    <div>
      <label>{label}</label>
      <input name={name} data-testid={`input-${name}`} {...props} />
    </div>
  ),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { width?: number; height?: number }) => {
    const { width, height, ...rest } = props;
    return <img {...rest} />;
  },
}));

const { useAddProduct } = jest.requireMock("@/hooks/useAddProduct");
const { useCategories } = jest.requireMock("@/hooks/useCategories");

const baseFormData = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  imagePreview: "",
};

function mockAddProduct(overrides: Partial<ReturnType<typeof useAddProduct>> = {}) {
  useAddProduct.mockReturnValue({
    formData: baseFormData,
    loading: false,
    fileInputRef: { current: null },
    handleChange: mockHandleChange,
    handleImageClick: mockHandleImageClick,
    handleImageChange: mockHandleImageChange,
    handleSubmit: mockHandleSubmit,
    ...overrides,
  });
}

describe("AddProductModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useCategories.mockReturnValue({
      categories: [
        { id: 1, name: "Pizza" },
        { id: 2, name: "Bebidas" },
      ],
      isLoading: false,
    });
  });

  it("renders modal title and form fields", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    expect(screen.getByText("Adicionar Novo Produto")).toBeInTheDocument();
    expect(screen.getByText("Preço de Venda *")).toBeInTheDocument();
    expect(screen.getByText("Quantidade *")).toBeInTheDocument();
    expect(screen.getByText("Nome do Produto *")).toBeInTheDocument();
    expect(screen.getByText("Descrição *")).toBeInTheDocument();
    expect(screen.getByText("Categoria")).toBeInTheDocument();
  });

  it("renders category options", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    expect(screen.getByText("Pizza")).toBeInTheDocument();
    expect(screen.getByText("Bebidas")).toBeInTheDocument();
  });

  it("calls onClose when cancel button is clicked", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByText("Cancelar"));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("calls onClose when X button is clicked", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    const closeButtons = screen.getAllByRole("button");
    const xButton = closeButtons.find(
      (b) => b.innerHTML.includes('class="text-gray-500 hover:text-red-500"') ||
        b.querySelector(".lucide-x"),
    );
    if (xButton) fireEvent.click(xButton);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("calls handleSubmit when save button is clicked", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByText("Salvar produto"));
    expect(mockHandleSubmit).toHaveBeenCalled();
  });

  it("disables button and shows loading state", () => {
    mockAddProduct({ loading: true });
    render(<AddProductModal onClose={mockOnClose} />);

    const saveButton = screen.getByText("...");
    expect(saveButton).toBeDisabled();
  });

  it("renders image preview when available", () => {
    mockAddProduct({
      formData: { ...baseFormData, imagePreview: "blob:test" },
    });
    render(<AddProductModal onClose={mockOnClose} />);

    const previewImg = screen.getByAltText("preview");
    expect(previewImg).toBeInTheDocument();
  });

  it("renders image upload area", () => {
    mockAddProduct();
    render(<AddProductModal onClose={mockOnClose} />);

    expect(screen.getByText("Enviar uma imagem ou arraste e solte")).toBeInTheDocument();
  });
});
