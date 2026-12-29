import { act, renderHook, waitFor } from "@testing-library/react";
import { useRecentOrders } from "@/hooks/useRecentOrders";
import * as ordersService from "@/services/orders.service";
import type { OrderStatusChange } from "@/hooks/useOrderSSE";

jest.mock("@/services/orders.service", () => ({
  fetchOrders: jest.fn(),
  advanceOrder: jest.fn(),
  rejectOrder: jest.fn(),
}));

jest.mock("@/lib/notification", () => ({
  notify: { loading: jest.fn(), success: jest.fn(), error: jest.fn() },
}));

type Handlers = {
  onCreate: (order: unknown) => void;
  onUpdate: (change: OrderStatusChange) => void;
  onReady: () => void;
};
let handlers: Handlers;

jest.mock("@/hooks/useOrderSSE", () => ({
  useOrderSSE: (h: Handlers) => {
    handlers = h;
  },
}));

const baseOrders = [
  { id: 1, status: "pending", delivery_address: "A", created_at: "2026-07-01T10:00:00Z" },
  { id: 2, status: "pending", delivery_address: "B", created_at: "2026-07-01T09:00:00Z" },
];

async function renderLoaded(limit = 5) {
  (ordersService.fetchOrders as jest.Mock).mockResolvedValue(baseOrders);
  const hook = renderHook(() => useRecentOrders(limit));
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  return hook;
}

beforeEach(() => jest.clearAllMocks());

describe("useRecentOrders em tempo real", () => {
  it("insere o novo pedido no topo respeitando o limite", async () => {
    const { result } = await renderLoaded(2);

    act(() =>
      handlers.onCreate({
        id: 3,
        status: "pending",
        delivery_address: "C",
        created_at: "2026-07-02T10:00:00Z",
      }),
    );

    expect(result.current.orders.map((o) => o.id)).toEqual([3, 1]);
  });

  it("não duplica um pedido que já está na lista", async () => {
    const { result } = await renderLoaded();

    act(() => handlers.onCreate({ ...baseOrders[0], status: "accepted" }));

    expect(result.current.orders.filter((o) => o.id === 1)).toHaveLength(1);
  });

  it("recarrega a lista quando o evento não traz o pedido", async () => {
    await renderLoaded();
    expect(ordersService.fetchOrders).toHaveBeenCalledTimes(1);

    await act(async () => handlers.onCreate(null));

    expect(ordersService.fetchOrders).toHaveBeenCalledTimes(2);
  });

  it("recarrega a lista quando a ligação abre", async () => {
    await renderLoaded();

    await act(async () => handlers.onReady());

    expect(ordersService.fetchOrders).toHaveBeenCalledTimes(2);
  });

  it("atualiza o status pelo id mesmo com tipos diferentes (string vs número)", async () => {
    const { result } = await renderLoaded();

    act(() => handlers.onUpdate({ orderId: "2", status: "accepted" }));

    expect(result.current.orders.find((o) => o.id === 2)?.status).toBe("accepted");
    expect(result.current.orders.find((o) => o.id === 1)?.status).toBe("pending");
  });

  it("aplica o pedido completo quando o evento o envia", async () => {
    const { result } = await renderLoaded();

    act(() =>
      handlers.onUpdate({
        orderId: 1,
        order: { ...baseOrders[0], status: "on_the_way", delivery_address: "Nova" } as never,
      }),
    );

    const updated = result.current.orders.find((o) => o.id === 1);
    expect(updated?.status).toBe("on_the_way");
    expect(updated?.delivery_address).toBe("Nova");
  });
});
