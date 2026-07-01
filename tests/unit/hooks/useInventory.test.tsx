import { renderHook, act, waitFor } from "@testing-library/react";
import { useInventory } from "@/hooks/useInventory";
import { productsService } from "@/services/products.service";

jest.mock("@/services/products.service", () => ({
  productsService: {
    getAll: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/store/useAuthStore", () => ({
  useAuthStore: {
    getState: jest.fn(),
  },
}));

const mockProducts = [
  { id: 1, name: "Pizza", price: "1500", stock: 10, description: "Pizza grande", image: "pizza.jpg", category: 1 },
  { id: 2, name: "Hambúrguer", price: "800", stock: 20, description: "Hambúrguer artesanal", image: "burguer.jpg", category: 1 },
  { id: 3, name: "Batata Frita", price: "500", stock: 30, description: "Batata crocante", image: null, category: 2 },
  { id: 4, name: "Refrigerante", price: "300", stock: 50, description: "Lata 350ml", image: null, category: 2 },
  { id: 5, name: "Suco Natural", price: "400", stock: 15, description: "Suco de laranja", image: null, category: 2 },
  { id: 6, name: "Bolo", price: "600", stock: 8, description: "Bolo de chocolate", image: null, category: 3 },
  { id: 7, name: "Torta", price: "700", stock: 5, description: "Torta de morango", image: null, category: 3 },
  { id: 8, name: "Sorvete", price: "350", stock: 25, description: "Sorvete de baunilha", image: null, category: 3 },
  { id: 9, name: "Café", price: "200", stock: 100, description: "Café expresso", image: null, category: 4 },
  { id: 10, name: "Chá", price: "250", stock: 40, description: "Chá de camomila", image: null, category: 4 },
];

const { useAuthStore } = jest.requireMock("@/store/useAuthStore");

class MockEventSource {
  static instances: MockEventSource[] = [];
  listeners: Record<string, ((e: MessageEvent) => void)[]> = {};
  onerror: (() => void) | null = null;

  constructor(public url: string) {
    MockEventSource.instances.push(this);
  }

  addEventListener(event: string, handler: (e: MessageEvent) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(handler);
  }

  dispatchEvent(event: string, data: unknown) {
    const handlers = this.listeners[event] || [];
    handlers.forEach((h) => h({ data: JSON.stringify(data) } as MessageEvent));
  }

  close() {
    const idx = MockEventSource.instances.indexOf(this);
    if (idx >= 0) MockEventSource.instances.splice(idx, 1);
  }
}

Object.defineProperty(globalThis, "EventSource", {
  value: MockEventSource,
  writable: true,
});

describe("useInventory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    MockEventSource.instances = [];
    useAuthStore.getState.mockReturnValue({ accessToken: "test-token" });
  });

  describe("initial fetch", () => {
    it("loads products on mount", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.items).toEqual(mockProducts);
      expect(result.current.error).toBeNull();
    });

    it("sets error on fetch failure", async () => {
      (productsService.getAll as jest.Mock).mockRejectedValue(new Error("Erro de rede"));

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBe("Erro de rede");
    });

    it("sets fallback error message for falsy error", async () => {
      (productsService.getAll as jest.Mock).mockRejectedValue("");

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBe("Falha ao carregar produtos.");
    });
  });

  describe("pagination", () => {
    it("paginates items (8 per page)", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.paginated).toHaveLength(8);
      expect(result.current.totalPages).toBe(2);
      expect(result.current.page).toBe(1);
    });

    it("goes to next page", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      act(() => result.current.goToNextPage());

      expect(result.current.page).toBe(2);
      expect(result.current.paginated[0].name).toBe("Café");
    });

    it("goes to prev page", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      act(() => result.current.goToNextPage());
      act(() => result.current.goToPrevPage());

      expect(result.current.page).toBe(1);
    });

    it("does not go below page 1", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      act(() => result.current.goToPrevPage());

      expect(result.current.page).toBe(1);
    });
  });

  describe("updateProduct", () => {
    it("updates product and replaces in list", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);
      (productsService.update as jest.Mock).mockResolvedValue({
        ...mockProducts[0], name: "Pizza Atualizada",
      });

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.updateProduct(1, { name: "Pizza Atualizada" });
      });

      expect(productsService.update).toHaveBeenCalledWith(1, { name: "Pizza Atualizada" });
      expect(result.current.items[0].name).toBe("Pizza Atualizada");
    });
  });

  describe("deleteProduct", () => {
    it("deletes product and removes from list", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);
      (productsService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.deleteProduct(1);
      });

      expect(productsService.delete).toHaveBeenCalledWith(1);
      expect(result.current.items).toHaveLength(9);
      expect(result.current.deletingId).toBeNull();
    });
  });

  describe("modal state", () => {
    it("opens and closes add modal", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      act(() => result.current.handleOpenModal());
      expect(result.current.showModal).toBe(true);

      act(() => result.current.handleCloseModal());
      expect(result.current.showModal).toBe(false);
    });

    it("sets editing product and closes edit", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      act(() => result.current.handleEdit(mockProducts[0]));
      expect(result.current.editingProduct).toEqual(mockProducts[0]);

      act(() => result.current.handleCloseEdit());
      expect(result.current.editingProduct).toBeNull();
    });
  });

  describe("SSE events", () => {
    it("connects EventSource on mount", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      renderHook(() => useInventory());

      await waitFor(() => {
        expect(MockEventSource.instances.length).toBe(1);
      });

      const es = MockEventSource.instances[0];
      expect(es.url).toContain("/sse/notifications/");
    });

    it("handles product_created event", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue([]);
      (productsService.getById as jest.Mock).mockResolvedValue({
        id: 10, name: "Novo Produto", price: "1000", stock: 5, description: "", image: null, category: 1,
      });

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      const es = MockEventSource.instances[0];
      await act(async () => {
        es.dispatchEvent("product_created", { event: "product_created", id: 10 });
      });

      await waitFor(() => {
        expect(productsService.getById).toHaveBeenCalledWith(10);
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(1);
      });
    });

    it("does not add duplicate product on product_created", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue([mockProducts[0]]);
      (productsService.getById as jest.Mock).mockResolvedValue(mockProducts[0]);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      const es = MockEventSource.instances[0];
      await act(async () => {
        es.dispatchEvent("product_created", { event: "product_created", id: 1 });
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(1);
      });
    });

    it("handles product_updated event", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      const es = MockEventSource.instances[0];
      act(() => {
        es.dispatchEvent("product_updated", { event: "product_updated", id: 1, name: "Pizza Nova", price: "2000" });
      });

      await waitFor(() => {
        const updated = result.current.items.find((p) => p.id === 1);
        expect(updated?.name).toBe("Pizza Nova");
        expect(updated?.price).toBe("2000");
      });
    });

    it("handles product_deleted event", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const { result } = renderHook(() => useInventory());

      await waitFor(() => expect(result.current.loading).toBe(false));

      const es = MockEventSource.instances[0];
      act(() => {
        es.dispatchEvent("product_deleted", { event: "product_deleted", id: 1 });
      });

      expect(result.current.items.find((p) => p.id === 1)).toBeUndefined();
      expect(result.current.items).toHaveLength(9);
    });

    it("closes EventSource on unmount", async () => {
      (productsService.getAll as jest.Mock).mockResolvedValue(mockProducts);

      const closeSpy = jest.spyOn(MockEventSource.prototype, "close");

      const { unmount } = renderHook(() => useInventory());

      await waitFor(() => expect(MockEventSource.instances.length).toBe(1));

      unmount();

      expect(closeSpy).toHaveBeenCalled();
    });
  });
});
