import { renderHook, act, waitFor } from "@testing-library/react";
import { useMarketingPosts } from "@/hooks/use-marketing";
import { marketingService } from "@/services/marketing.service";

const mockNotifySuccess = jest.fn();
const mockNotifyError = jest.fn();

jest.mock("@/services/marketing.service", () => ({
  marketingService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deactivate: jest.fn(),
    addProducts: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: (...args: unknown[]) => mockNotifySuccess(...args),
    error: (...args: unknown[]) => mockNotifyError(...args),
  },
}));

const mockPosts = [
  { id: "1", title: "Black Friday", cover: "bf.jpg", discount: 20, startDate: "2026-11-25", endDate: "2026-11-30" },
  { id: "2", title: "Natal", cover: "natal.jpg", discount: 15, startDate: "2026-12-20", endDate: "2026-12-25" },
];

describe("useMarketingPosts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("initial fetch", () => {
    it("loads posts on mount", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.posts).toEqual(mockPosts);
      expect(result.current.error).toBeNull();
    });

    it("sets error on fetch failure", async () => {
      (marketingService.getAll as jest.Mock).mockRejectedValue(
        new Error("Erro de rede"),
      );

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.error).toEqual(new Error("Erro de rede"));
      expect(mockNotifyError).toHaveBeenCalledWith("Erro de rede");
    });

    it("shows default error message for unknown errors", async () => {
      (marketingService.getAll as jest.Mock).mockRejectedValue("string error");

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.error).toEqual(new Error("Erro ao carregar marketing"));
      expect(mockNotifyError).toHaveBeenCalledWith("Erro ao carregar marketing");
    });
  });

  describe("deletePost", () => {
    it("deletes post and removes from list", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);
      (marketingService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.deletePost("1");
      });

      expect(marketingService.delete).toHaveBeenCalledWith("1");
      expect(result.current.posts).toEqual([mockPosts[1]]);
      expect(mockNotifySuccess).toHaveBeenCalledWith("Marketing excluído com sucesso");
    });

    it("shows error toast on delete failure", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);
      (marketingService.delete as jest.Mock).mockRejectedValue(
        new Error("Erro ao excluir"),
      );

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        try {
          await result.current.deletePost("1");
        } catch {
          // expected
        }
      });

      expect(mockNotifyError).toHaveBeenCalled();
    });
  });

  describe("createPost", () => {
    it("creates post and refetches list", async () => {
      (marketingService.getAll as jest.Mock)
        .mockResolvedValueOnce(mockPosts)
        .mockResolvedValueOnce([...mockPosts, { id: "3", title: "Nova", cover: "", discount: 10, startDate: "", endDate: "" }]);
      (marketingService.create as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.createPost({ title: "Nova", discount_percent: 10 });
      });

      expect(marketingService.create).toHaveBeenCalledWith({ title: "Nova", discount_percent: 10 });
      expect(result.current.posts).toHaveLength(3);
      expect(mockNotifySuccess).toHaveBeenCalledWith("Marketing criado com sucesso");
    });

    it("shows error on create failure", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);
      (marketingService.create as jest.Mock).mockRejectedValue(
        new Error("Erro ao criar"),
      );

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        try {
          await result.current.createPost({ title: "Fail" });
        } catch {
          // expected
        }
      });

      expect(mockNotifyError).toHaveBeenCalled();
    });
  });

  describe("updatePost", () => {
    it("updates post and refetches list", async () => {
      (marketingService.getAll as jest.Mock)
        .mockResolvedValueOnce(mockPosts)
        .mockResolvedValueOnce(mockPosts);
      (marketingService.update as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.updatePost("1", { title: "Updated" });
      });

      expect(marketingService.update).toHaveBeenCalledWith("1", { title: "Updated" });
      expect(marketingService.getAll).toHaveBeenCalledTimes(2);
      expect(mockNotifySuccess).toHaveBeenCalledWith("Marketing atualizado com sucesso");
    });
  });

  describe("deactivatePost", () => {
    it("deactivates post and shows success", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);
      (marketingService.deactivate as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.deactivatePost("1");
      });

      expect(marketingService.deactivate).toHaveBeenCalledWith("1");
      expect(mockNotifySuccess).toHaveBeenCalledWith("Marketing desativado com sucesso");
    });
  });

  describe("addProducts", () => {
    it("adds products to post", async () => {
      (marketingService.getAll as jest.Mock).mockResolvedValue(mockPosts);
      (marketingService.addProducts as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useMarketingPosts());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        await result.current.addProducts("1", [1, 2, 3]);
      });

      expect(marketingService.addProducts).toHaveBeenCalledWith("1", [1, 2, 3]);
    });
  });
});
