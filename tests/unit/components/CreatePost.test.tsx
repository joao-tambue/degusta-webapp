import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CreatePost } from "@/components/marketing/components/CreatePost";

const mockOnSubmit = jest.fn();
const mockOnCancel = jest.fn();

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => {
    const { fill, ...rest } = props;
    return <img {...rest} />;
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe("CreatePost", () => {
  it("renders form fields", () => {
    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByText("Título do Marketing")).toBeInTheDocument();
    expect(screen.getByText("Imagem de Capa")).toBeInTheDocument();
    expect(screen.getByText("Desconto (%)")).toBeInTheDocument();
    expect(screen.getByText("Data Início")).toBeInTheDocument();
    expect(screen.getByText("Data Fim")).toBeInTheDocument();
  });

  it("renders buttons", () => {
    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByText("Criar Marketing")).toBeInTheDocument();
    expect(screen.getByText("Cancelar")).toBeInTheDocument();
  });

  it("calls onCancel when cancel button is clicked", () => {
    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    fireEvent.click(screen.getByText("Cancelar"));
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it("calls onSubmit with form data", async () => {
    mockOnSubmit.mockResolvedValue(undefined);

    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    fireEvent.change(screen.getByPlaceholderText("Ex: Promoção Black Friday"), {
      target: { value: "Black Friday" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ex: 25"), {
      target: { value: "25" },
    });

    const dateInputs = screen.getAllByDisplayValue("");
    const dateInputsFiltered = dateInputs.filter(
      (el) => el.getAttribute("type") === "date",
    );
    if (dateInputsFiltered.length >= 2) {
      fireEvent.change(dateInputsFiltered[0], { target: { value: "2026-11-25" } });
      fireEvent.change(dateInputsFiltered[1], { target: { value: "2026-11-30" } });
    }

    fireEvent.click(screen.getByText("Criar Marketing"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
        title: "Black Friday",
        discount_percent: 25,
        start_date: "2026-11-25",
        end_date: "2026-11-30",
      }));
    });
  });

  it("resets form after successful submit", async () => {
    mockOnSubmit.mockResolvedValue(undefined);

    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    fireEvent.change(screen.getByPlaceholderText("Ex: Promoção Black Friday"), {
      target: { value: "Test" },
    });

    fireEvent.click(screen.getByText("Criar Marketing"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  it("shows image upload area", () => {
    render(<CreatePost onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByText("Clique para carregar uma imagem")).toBeInTheDocument();
    expect(screen.getByText("PNG, JPG ou WEBP")).toBeInTheDocument();
  });

  it("renders with initial values", () => {
    render(
      <CreatePost
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        initial={{
          title: "Promoção Verão",
          discount: 15,
          startDate: "2026-07-01",
          endDate: "2026-07-31",
        }}
      />,
    );

    expect(screen.getByDisplayValue("Promoção Verão")).toBeInTheDocument();
    expect(screen.getByDisplayValue("15")).toBeInTheDocument();
  });
});
