import { render, screen, fireEvent } from "@testing-library/react";
import { OrderMotoboyDropdown } from "@/components/order/components/order-motoboy-dropdown";

const mockOnSelect = jest.fn();
const mockOnClose = jest.fn();

const motoboys = [
  { id: "1", name: "Motoboy A", phone: "923456789", orders: [] },
  { id: "2", name: "Motoboy B", phone: "923456780", orders: [] },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe("OrderMotoboyDropdown", () => {
  it("renders list of motoboys", () => {
    render(
      <OrderMotoboyDropdown motoboys={motoboys} onSelect={mockOnSelect} onClose={mockOnClose} />,
    );

    expect(screen.getByText("Motoboy A")).toBeInTheDocument();
    expect(screen.getByText("Motoboy B")).toBeInTheDocument();
  });

  it("calls onSelect and onClose when motoboy is clicked", () => {
    render(
      <OrderMotoboyDropdown motoboys={motoboys} onSelect={mockOnSelect} onClose={mockOnClose} />,
    );

    fireEvent.click(screen.getByText("Motoboy A"));

    expect(mockOnSelect).toHaveBeenCalledWith("1");
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("shows empty message when no motoboys", () => {
    render(
      <OrderMotoboyDropdown motoboys={[]} onSelect={mockOnSelect} onClose={mockOnClose} />,
    );

    expect(screen.getByText("Nenhum motoboy disponível")).toBeInTheDocument();
  });

  it("calls onClose when clicking outside", () => {
    render(
      <OrderMotoboyDropdown motoboys={motoboys} onSelect={mockOnSelect} onClose={mockOnClose} />,
    );

    fireEvent.mouseDown(document.body);

    expect(mockOnClose).toHaveBeenCalled();
  });
});
