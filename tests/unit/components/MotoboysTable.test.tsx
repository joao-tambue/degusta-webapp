import { render, screen, fireEvent, act } from "@testing-library/react";
import { MotoboysTable } from "@/components/motoboy/components/motoboys/motoboys-table";

const mockData = [
  { id: "1", name: "João Silva", phone_number: "923456789", license_plate: "ABC-1234" },
  { id: "2", name: "Maria Santos", phone_number: "987654321", license_plate: "DEF-5678" },
];

const mockOnEdit = jest.fn();
const mockOnDelete = jest.fn();
const mockOnSendOrder = jest.fn();

function renderTable() {
  return render(
    <MotoboysTable
      data={mockData}
      onEdit={mockOnEdit}
      onDelete={mockOnDelete}
      onSendOrder={mockOnSendOrder}
    />,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("MotoboysTable", () => {
  it("renders motoboy rows with name, phone and plate", () => {
    renderTable();

    expect(screen.getByText("João Silva")).toBeInTheDocument();
    expect(screen.getByText("Maria Santos")).toBeInTheDocument();
    expect(screen.getByText("923456789")).toBeInTheDocument();
    expect(screen.getByText("ABC-1234")).toBeInTheDocument();
  });

  it("renders table headers", () => {
    renderTable();

    expect(screen.getByText("Nome")).toBeInTheDocument();
    expect(screen.getByText("Telefone")).toBeInTheDocument();
    expect(screen.getByText("Placa")).toBeInTheDocument();
    expect(screen.getByText("Ações")).toBeInTheDocument();
  });

  it("shows action menu when MoreVertical is clicked", () => {
    renderTable();

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);

    expect(screen.getByText("Editar")).toBeInTheDocument();
    expect(screen.getByText("Deletar")).toBeInTheDocument();
  });

  it("calls onEdit when Editar is clicked", () => {
    renderTable();

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);
    fireEvent.click(screen.getByText("Editar"));

    expect(mockOnEdit).toHaveBeenCalledWith(mockData[0]);
  });

  it("calls onDelete when Deletar is clicked", () => {
    renderTable();

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);
    fireEvent.click(screen.getByText("Deletar"));

    expect(mockOnDelete).toHaveBeenCalledWith("1");
  });

  it("closes action menu when clicking outside", () => {
    renderTable();

    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);
    expect(screen.getByText("Editar")).toBeInTheDocument();

    act(() => {
      fireEvent.mouseDown(document.body);
    });

    expect(screen.queryByText("Editar")).not.toBeInTheDocument();
  });

  it("renders empty table when no data", () => {
    render(
      <MotoboysTable
        data={[]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onSendOrder={mockOnSendOrder}
      />,
    );

    expect(screen.getByText("Nome")).toBeInTheDocument();
    expect(screen.queryByText("João Silva")).not.toBeInTheDocument();
  });
});
