import { renderHook, act, waitFor } from "@testing-library/react";
import { useMotoboys } from "@/hooks/useMotoboys";
import { MotoboysService, OrdersService } from "@/services/motoboys.service";

const mockNotifySuccess = jest.fn();
const mockNotifyError = jest.fn();

jest.mock("@/services/motoboys.service", () => ({
  MotoboysService: {
    getAll: jest.fn(),
    delete: jest.fn(),
  },
  OrdersService: {
    sendToCourier: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: (...args: unknown[]) => mockNotifySuccess(...args),
    error: (...args: unknown[]) => mockNotifyError(...args),
  },
}));

const mockMotoboys = [
  { id: "1", name: "João Silva", phone: "923456789", is_active: true },
  { id: "2", name: "Maria Santos", phone: "987654321", is_active: true },
];

describe("useMotoboys", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("initial fetch", () => {
    it("loads motoboys on mount", async () => {
      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.motoboys).toEqual(mockMotoboys);
    });

    it("sets error when fetch fails with non-403", async () => {
      (MotoboysService.getAll as jest.Mock).mockRejectedValue(
        new Error("Erro de rede"),
      );

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBe("Falha ao carregar lista de motoboys");
    });

    it("does not set error on 403 response", async () => {
      (MotoboysService.getAll as jest.Mock).mockRejectedValue({
        response: { status: 403 },
      });

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
    });
  });

  describe("refetch", () => {
    it("refetches motoboys", async () => {
      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      (MotoboysService.getAll as jest.Mock).mockResolvedValue([mockMotoboys[0]]);

      act(() => {
        result.current.refetch();
      });

      await waitFor(() => expect(result.current.motoboys).toEqual([mockMotoboys[0]]));
    });
  });

  describe("deleteMotoboy", () => {
    beforeAll(() => {
      jest.spyOn(window, "confirm").mockReturnValue(true);
    });

    afterAll(() => {
      jest.restoreAllMocks();
    });

    it("deletes motoboy and removes from list", async () => {
      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);
      (MotoboysService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.deleteMotoboy("1");
      });

      expect(MotoboysService.delete).toHaveBeenCalledWith("1");
      expect(result.current.motoboys).toEqual([mockMotoboys[1]]);
    });

    it("does not delete when confirm is false", async () => {
      jest.spyOn(window, "confirm").mockReturnValue(false);

      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);

      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.deleteMotoboy("1");
      });

      expect(MotoboysService.delete).not.toHaveBeenCalled();
    });
  });

  describe("sendOrderToMotoboy", () => {
    it("sends order and shows success", async () => {
      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);
      (OrdersService.sendToCourier as jest.Mock).mockResolvedValue(undefined);

      const onSuccess = jest.fn();
      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.sendOrderToMotoboy("2", onSuccess);
      });

      expect(OrdersService.sendToCourier).toHaveBeenCalledWith(101, "2");
      expect(mockNotifySuccess).toHaveBeenCalled();
      expect(onSuccess).toHaveBeenCalled();
    });

    it("shows error when send fails", async () => {
      (MotoboysService.getAll as jest.Mock).mockResolvedValue(mockMotoboys);
      (OrdersService.sendToCourier as jest.Mock).mockRejectedValue(
        new Error("Erro"),
      );

      const onSuccess = jest.fn();
      const { result } = renderHook(() => useMotoboys(101));

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.sendOrderToMotoboy("2", onSuccess);
      });

      expect(mockNotifyError).toHaveBeenCalled();
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });
});
