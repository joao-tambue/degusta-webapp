import { renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useTickets } from "@/hooks/useTickets";
import { ticketsService } from "@/services/tickets.service";
import type { ReactNode } from "react";

jest.mock("@/services/tickets.service", () => ({
  ticketsService: {
    getAll: jest.fn(),
  },
}));

const mockTickets = [
  { id: 1, order: 101, customer_name: "João Silva", status: "pending", items: [{ id: 1, product: 1, product_name: "Pizza", qty: 2, notes: "" }], printed: false, created_at: "2026-07-01T10:00:00Z" },
  { id: 2, order: 102, customer_name: "Maria Santos", status: "ready", items: [{ id: 2, product: 2, product_name: "Hambúrguer", qty: 1, notes: "Sem queijo" }], printed: true, created_at: "2026-07-01T10:30:00Z" },
];

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useTickets", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("useTickets (list)", () => {
    it("fetches and returns all tickets", async () => {
      (ticketsService.getAll as jest.Mock).mockResolvedValue(mockTickets);

      const { result } = renderHook(() => useTickets(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockTickets);
    });

    it("returns empty array when no tickets", async () => {
      (ticketsService.getAll as jest.Mock).mockResolvedValue([]);

      const { result } = renderHook(() => useTickets(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual([]);
    });
  });
});
