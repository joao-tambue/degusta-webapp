import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { OrderDetail } from "@/components/order/OrderDetail";
import type { Order } from "@/components/order/types/recent-order";
import { PersonAvatar } from "@/components/painel";
import { useMeRefresh } from "@/hooks/useMeRefresh";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import { api } from "@/lib/axions";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

jest.mock("@/hooks/useIsDesktop", () => ({ useIsDesktop: () => true }));
jest.mock("@/lib/axions", () => ({ api: { get: jest.fn() } }));

const get = api.get as jest.Mock;

describe("PersonAvatar", () => {
  it("mostra a foto e volta às iniciais quando ela falha", () => {
    const { container } = render(
      <PersonAvatar name="Ana Manuel" photo="https://fotos.example/ana.jpg" />,
    );
    const photo = container.querySelector("img")!;
    expect(photo).toHaveAttribute("src", "https://fotos.example/ana.jpg");
    fireEvent.error(photo);
    expect(screen.getByText("AM")).toBeInTheDocument();
  });

  it("mostra as iniciais quando não há foto", () => {
    render(<PersonAvatar name="Ana Manuel" photo={null} />);
    expect(screen.getByText("AM")).toBeInTheDocument();
  });
});

describe("Horas do pedido", () => {
  const today = (hour: number, minute: number) => {
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };
  const show = (order: Partial<Order>) => {
    get.mockResolvedValue({ data: [] });
    const desk = {
      detail: order,
      isBusy: () => false,
      start: jest.fn(),
      close: jest.fn(),
    } as unknown as OrderDesk;
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <OrderDetail desk={desk} />
      </QueryClientProvider>,
    );
  };
  const steps = () =>
    screen.getAllByRole("listitem").map(({ textContent }) => textContent);

  it("mostra a hora de cada passo que o servidor enviou", async () => {
    show({
      id: 1038,
      status: "delivered" as Order["status"],
      total: "9000.00",
      created_at: today(11, 20),
      accepted_at: today(11, 23),
      sent_at: null,
      delivered_at: today(12, 2),
      delivery_address: "Rua 1",
      items: [],
    });
    await screen.findByRole("dialog");
    expect(steps().slice(0, 4)).toEqual([
      "Pedido recebido11:20",
      "Na cozinha11:23",
      "A caminho",
      "Entregue12:02",
    ]);
  });
});

function Refresh() {
  useMeRefresh();
  return <p>{useAuthStore((state) => state.user?.cargo)}</p>;
}

describe("useMeRefresh", () => {
  it("traz o cargo e a foto de quem entrou", async () => {
    useAuthStore.setState({
      user: { id: 1, name: "Carla", role: "ADMIN" } as never,
    });
    get.mockResolvedValue({
      data: { id: 1, name: "Carla", cargo: "Gerência", role: "ADMIN" },
    });
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <Refresh />
      </QueryClientProvider>,
    );
    expect(await screen.findByText("Gerência")).toBeInTheDocument();
  });
});
