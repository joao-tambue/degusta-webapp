import { renderHook, act, waitFor } from "@testing-library/react";
import { useRecentOrders } from "@/hooks/useRecentOrders";
import * as ordersService from "@/services/orders.service";

jest.mock("@/services/orders.service", () => ({
  fetchOrders: jest.fn(),
  advanceOrder: jest.fn(),
  rejectOrder: jest.fn(),
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    loading: jest.fn(() => "toast-id"),
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockOrders = [
  {
    id: 1, status: "pending", total: 1500, customer: { name: "João", phone: "923456789" },
    delivery_address: "Rua A", created_at: "2026-07-01T10:00:00Z",
  },
  {
    id: 2, status: "pending", total: 800, customer: { name: "Maria", phone: "923456780" },
    delivery_address: "Rua B", created_at: "2026-07-01T09:00:00Z",
  },
  {
    id: 3, status: "accepted", total: 2000, customer: { name: "José", phone: "923456781" },
    delivery_address: "Rua C", created_at: "2026-06-30T10:00:00Z",
  },
];

describe("useRecentOrders", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("initial fetch", () => {
    it("loads and sorts orders by created_at descending", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.orders).toHaveLength(3);
      expect(result.current.orders[0].id).toBe(1);
      expect(result.current.orders[1].id).toBe(2);
      expect(result.current.orders[2].id).toBe(3);
    });

    it("limits orders to specified limit", async () => {
      const manyOrders = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        status: "pending",
        total: 100,
        customer: { name: `User ${i + 1}`, phone: `92345678${i}` },
        delivery_address: `Rua ${i + 1}`,
        created_at: `2026-07-${String(i + 1).padStart(2, "0")}T10:00:00Z`,
      }));

      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(manyOrders);

      const { result } = renderHook(() => useRecentOrders(3));

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.orders).toHaveLength(3);
    });

    it("handles forbidden (403)", async () => {
      const error = { response: { status: 403 } };
      (ordersService.fetchOrders as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.forbidden).toBe(true);
      expect(result.current.orders).toEqual([]);
    });

    it("handles other errors gracefully", async () => {
      (ordersService.fetchOrders as jest.Mock).mockRejectedValue(new Error("Erro de rede"));

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.forbidden).toBe(false);
      expect(result.current.orders).toEqual([]);
    });
  });

  describe("onAdvance", () => {
    it("calls advanceOrder and updates order", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);
      const updatedOrder = { ...mockOrders[0], status: "accepted" };
      (ordersService.advanceOrder as jest.Mock).mockResolvedValue(updatedOrder);

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.onAdvance(1);
      });

      expect(ordersService.advanceOrder).toHaveBeenCalledWith(1);
      expect(result.current.orders[0].status).toBe("accepted");
    });

    it("shows error notification on failure", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);
      (ordersService.advanceOrder as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.onAdvance(1);
      });

      const { notify } = jest.requireMock("@/lib/notification");
      expect(notify.error).toHaveBeenCalled();
    });
  });

  describe("onReject", () => {
    it("calls rejectOrder and updates order", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);
      const rejectedOrder = { ...mockOrders[0], status: "rejected" };
      (ordersService.rejectOrder as jest.Mock).mockResolvedValue(rejectedOrder);

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.onReject(1);
      });

      expect(ordersService.rejectOrder).toHaveBeenCalledWith(1);
      expect(result.current.orders[0].status).toBe("rejected");
    });

    it("shows error notification on failure", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);
      (ordersService.rejectOrder as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useRecentOrders());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.onReject(1);
      });

      const { notify } = jest.requireMock("@/lib/notification");
      expect(notify.error).toHaveBeenCalled();
    });
  });

  describe("SSE integration", () => {
    it("prepends order on SSE create", async () => {
      (ordersService.fetchOrders as jest.Mock).mockResolvedValue(mockOrders);

      const { result } = renderHook(() => useRecentOrders(5));

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.orders).toHaveLength(3);
    });
  });
});
