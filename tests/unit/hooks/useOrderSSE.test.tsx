import { renderHook } from "@testing-library/react";
import { useOrderSSE } from "@/hooks/useOrderSSE";

type Listener = (event: string, data: unknown) => void;

const listeners = new Set<Listener>();
const mockSubscribe = jest.fn((listener: Listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
});

jest.mock("@/services/sse.service", () => ({
  sseStreams: {
    admin_stats: { subscribe: (l: Listener) => mockSubscribe(l) },
    notifications: { subscribe: jest.fn(() => () => {}) },
  },
}));

let mockAuthenticated = true;
jest.mock("@/store/useAuthStore", () => ({
  selectIsAuthenticated: (s: { accessToken: string | null }) => !!s.accessToken,
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) =>
    selector({ accessToken: mockAuthenticated ? "test-token" : null }),
}));

function emit(event: string, data: unknown) {
  listeners.forEach((l) => l(event, data));
}

const onCreate = jest.fn();
const onUpdate = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  listeners.clear();
  mockAuthenticated = true;
});

describe("useOrderSSE", () => {
  it("subscreve o canal admin_stats quando autenticado", () => {
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));
    expect(mockSubscribe).toHaveBeenCalledTimes(1);
  });

  it("não liga sem sessão", () => {
    mockAuthenticated = false;
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));
    expect(mockSubscribe).not.toHaveBeenCalled();
  });

  it("entrega o pedido completo de new_order", () => {
    const order = { id: 7, status: "pending", delivery_address: "Rua A" };
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("new_order", { order });

    expect(onCreate).toHaveBeenCalledWith(order);
  });

  it("aceita new_order com o pedido na raiz do payload", () => {
    const order = { id: 8, status: "pending", delivery_address: "Rua B" };
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("new_order", order);

    expect(onCreate).toHaveBeenCalledWith(order);
  });

  it("pede recarregamento quando new_order não traz o pedido", () => {
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("new_order", { order_id: 9, status: "pending" });

    expect(onCreate).toHaveBeenCalledWith(null);
  });

  it("normaliza order_status_changed com order_id e status", () => {
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("order_status_changed", { order_id: 3, status: "accepted" });

    expect(onUpdate).toHaveBeenCalledWith({ orderId: 3, status: "accepted", order: undefined });
  });

  it("inclui o pedido completo em order_status_changed quando enviado", () => {
    const order = { id: 4, status: "delivered", delivery_address: "Rua C" };
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("order_status_changed", { order });

    expect(onUpdate).toHaveBeenCalledWith({ orderId: 4, status: "delivered", order });
  });

  it("ignora order_status_changed sem identificador", () => {
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("order_status_changed", { status: "accepted" });

    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("ignora eventos de outros tipos", () => {
    renderHook(() => useOrderSSE({ onCreate, onUpdate }));

    emit("user_created", { id: 1 });

    expect(onCreate).not.toHaveBeenCalled();
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("usa sempre os handlers mais recentes sem voltar a subscrever", () => {
    const { rerender } = renderHook(
      ({ create }: { create: jest.Mock }) => useOrderSSE({ onCreate: create, onUpdate }),
      { initialProps: { create: onCreate } },
    );

    const newCreate = jest.fn();
    rerender({ create: newCreate });
    emit("new_order", { order: { id: 1 } });

    expect(mockSubscribe).toHaveBeenCalledTimes(1);
    expect(onCreate).not.toHaveBeenCalled();
    expect(newCreate).toHaveBeenCalledWith({ id: 1 });
  });

  it("cancela a subscrição ao desmontar", () => {
    const { unmount } = renderHook(() => useOrderSSE({ onCreate, onUpdate }));
    expect(listeners.size).toBe(1);

    unmount();

    expect(listeners.size).toBe(0);
  });
});
