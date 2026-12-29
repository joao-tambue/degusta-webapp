import { render, screen, fireEvent } from "@testing-library/react";
import { OrderActions } from "@/components/order/components/OrderActions";
import { OrderStatus, Order } from "@/components/order/types/recent-order";

const mockOnAdvance = jest.fn();
const mockOnReject = jest.fn();
const mockSendOrderToMotoboy = jest.fn();

jest.mock("@/hooks/useMotoboys", () => ({
  useMotoboys: jest.fn(),
}));

jest.mock("@/components/order/components/order-motoboy-dropdown", () => ({
  OrderMotoboyDropdown: ({
    motoboys,
    onSelect,
    onClose,
  }: {
    motoboys: { id: string; name: string }[];
    onSelect: (id: string) => void;
    onClose: () => void;
  }) => (
    <div data-testid="motoboy-dropdown">
      {motoboys.map((m) => (
        <button key={m.id} onClick={() => onSelect(m.id)}>
          {m.name}
        </button>
      ))}
      <button onClick={onClose}>Fechar</button>
    </div>
  ),
}));

const { useMotoboys } = jest.requireMock("@/hooks/useMotoboys");

const baseOrder: Order = {
  id: 1,
  status: OrderStatus.Pending,
  customer: { name: "João", phone: "923456789", is_active: true },
  total: 1500,
  delivery_address: "Rua A",
};

function mockUseMotoboys() {
  useMotoboys.mockReturnValue({
    motoboys: [{ id: "1", name: "Motoboy A" }],
    sendOrderToMotoboy: mockSendOrderToMotoboy,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockUseMotoboys();
});

describe("OrderActions", () => {
  describe("pending status", () => {
    it("renders accept and reject buttons", () => {
      render(
        <OrderActions order={baseOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      expect(screen.getByTitle("Aceitar pedido")).toBeInTheDocument();
      expect(screen.getByTitle("Negar pedido")).toBeInTheDocument();
    });

    it("calls onAdvance when accept is clicked", () => {
      render(
        <OrderActions order={baseOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      fireEvent.click(screen.getByTitle("Aceitar pedido"));
      expect(mockOnAdvance).toHaveBeenCalledWith(1);
    });

    it("calls onReject when reject is clicked", () => {
      render(
        <OrderActions order={baseOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      fireEvent.click(screen.getByTitle("Negar pedido"));
      expect(mockOnReject).toHaveBeenCalledWith(1);
    });
  });

  describe("on the way status", () => {
    it("marks the order as delivered", () => {
      render(
        <OrderActions
          order={{ ...baseOrder, status: OrderStatus.OnTheWay }}
          onAdvance={mockOnAdvance}
          onReject={mockOnReject}
        />,
      );

      fireEvent.click(screen.getByTitle("Marcar como entregue"));
      expect(mockOnAdvance).toHaveBeenCalledWith(1);
    });
  });

  describe("accepted status", () => {
    const acceptedOrder: Order = { ...baseOrder, status: OrderStatus.Accepted };

    it("renders send button", () => {
      render(
        <OrderActions order={acceptedOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      expect(screen.getByTitle("Enviar para")).toBeInTheDocument();
    });

    it("opens dropdown when send button is clicked", () => {
      render(
        <OrderActions order={acceptedOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      fireEvent.click(screen.getByTitle("Enviar para"));

      expect(screen.getByTestId("motoboy-dropdown")).toBeInTheDocument();
    });

    it("calls sendOrderToMotoboy and closes dropdown on select", () => {
      render(
        <OrderActions order={acceptedOrder} onAdvance={mockOnAdvance} onReject={mockOnReject} />,
      );

      fireEvent.click(screen.getByTitle("Enviar para"));
      fireEvent.click(screen.getByText("Motoboy A"));

      expect(mockSendOrderToMotoboy).toHaveBeenCalledWith("1");
    });
  });
});
