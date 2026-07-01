import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useCoupons, COUPONS_KEY } from "@/hooks/useCoupons";
import { couponsService } from "@/services/coupons.service";
import { notify } from "@/lib/notification";
import type { ReactNode } from "react";

jest.mock("@/services/coupons.service", () => ({
  couponsService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockCoupons = [
  { id: 1, code: "VERAO10", discount_percent: 10, is_public: true, max_uses: 100, current_uses: 5, expires_at: "2026-12-31T23:59:59Z", products: [] },
  { id: 2, code: "PROMO20", discount_percent: 20, is_public: false, max_uses: 50, current_uses: 0, expires_at: "2026-11-30T23:59:59Z", products: [1] },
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

describe("useCoupons", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("query", () => {
    it("returns coupons list", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue(mockCoupons);

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.coupons).toEqual(mockCoupons);
    });

    it("returns empty array when no coupons", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue([]);

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.coupons).toEqual([]);
    });
  });

  describe("create mutation", () => {
    it("creates coupon and invalidates query", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue(mockCoupons);
      (couponsService.create as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      const newCoupon = {
        code: "NOVO10",
        discount_percent: 10,
        expires_at: "2026-12-31T23:59:59Z",
      };

      await act(async () => {
        await result.current.create(newCoupon);
      });

      expect(couponsService.create).toHaveBeenCalledWith(newCoupon);
      expect(notify.success).toHaveBeenCalledWith("Cupão criado com sucesso!");
    });

    it("shows error toast on create failure", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue(mockCoupons);
      (couponsService.create as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        try {
          await result.current.create({
            code: "FAIL",
            discount_percent: 10,
            expires_at: "2026-12-31T23:59:59Z",
          });
        } catch {
          // expected
        }
      });

      expect(notify.error).toHaveBeenCalledWith("Erro ao criar cupão.");
    });
  });

  describe("update mutation", () => {
    it("updates coupon and shows success", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue(mockCoupons);
      (couponsService.update as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await result.current.update({ id: 1, payload: { discount_percent: 15 } });
      });

      expect(couponsService.update).toHaveBeenCalledWith(1, { discount_percent: 15 });
      expect(notify.success).toHaveBeenCalledWith("Cupão atualizado!");
    });
  });

  describe("delete mutation", () => {
    it("removes coupon and shows success", async () => {
      (couponsService.getAll as jest.Mock).mockResolvedValue(mockCoupons);
      (couponsService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCoupons(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.remove(1);
      });

      await waitFor(() => expect(result.current.isRemoving).toBe(false));

      expect(couponsService.delete).toHaveBeenCalledWith(1);
      expect(notify.success).toHaveBeenCalledWith("Cupão removido.");
    });
  });
});
