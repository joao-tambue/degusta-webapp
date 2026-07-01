import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useTickets, useTicketDetail, useMarkTicketPrinted, usePrintTicket } from "@/hooks/useTickets";
import { ticketsService } from "@/services/tickets.service";
import { notify } from "@/lib/notification";
import type { ReactNode } from "react";

jest.mock("@/services/tickets.service", () => ({
  ticketsService: {
    getAll: jest.fn(),
    getById: jest.fn(),
    getPrint: jest.fn(),
    markPrinted: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: jest.fn(),
    error: jest.fn(),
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

  describe("useTicketDetail", () => {
    it("fetches ticket detail when id is provided", async () => {
      const detail = { ...mockTickets[0], delivery_address: "Rua 123", payment_method: "cash" };
      (ticketsService.getById as jest.Mock).mockResolvedValue(detail);

      const { result } = renderHook(() => useTicketDetail(1), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(detail);
    });

    it("does not fetch when id is 0", async () => {
      const { result } = renderHook(() => useTicketDetail(0), {
        wrapper: createWrapper(),
      });

      expect(result.current.isFetching).toBe(false);
    });
  });

  describe("useMarkTicketPrinted", () => {
    it("marks ticket as printed and shows success", async () => {
      (ticketsService.getAll as jest.Mock).mockResolvedValue(mockTickets);
      (ticketsService.markPrinted as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarkTicketPrinted(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate(1);
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(ticketsService.markPrinted).toHaveBeenCalledWith(1);
      expect(notify.success).toHaveBeenCalledWith("Ticket marcado como impresso");
    });

    it("shows error on failure", async () => {
      (ticketsService.getAll as jest.Mock).mockResolvedValue(mockTickets);
      (ticketsService.markPrinted as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useMarkTicketPrinted(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate(1);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(notify.error).toHaveBeenCalledWith("Erro ao marcar ticket como impresso");
    });
  });

  describe("usePrintTicket", () => {
    beforeAll(() => {
      global.URL.createObjectURL = jest.fn(() => "blob:test");
      global.URL.revokeObjectURL = jest.fn();
      global.open = jest.fn() as jest.Mock;
    });

    it("prints ticket by opening blob in new tab", async () => {
      const mockBlob = new Blob(["print-data"], { type: "application/pdf" });
      (ticketsService.getPrint as jest.Mock).mockResolvedValue(mockBlob);

      const { result } = renderHook(() => usePrintTicket(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate(1);
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(ticketsService.getPrint).toHaveBeenCalledWith(1);
      expect(URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
      expect(window.open).toHaveBeenCalledWith("blob:test", "_blank");
    });

    it("shows error on print failure", async () => {
      (ticketsService.getPrint as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => usePrintTicket(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate(1);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(notify.error).toHaveBeenCalledWith("Erro ao imprimir ticket");
    });
  });
});
