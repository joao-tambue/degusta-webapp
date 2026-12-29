import { fetchOrders, advanceOrder, rejectOrder } from "@/services/orders.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("Orders Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("fetchOrders", () => {
    it("fetches orders list", async () => {
      const mockOrders = [
        { id: 1, client: "Cliente Teste", status: "pending", total: "1500.00" },
      ];
      mockedApi.get.mockResolvedValue({ data: mockOrders });

      const result = await fetchOrders();
      expect(result).toEqual(mockOrders);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/orders/");
    });

    it("returns empty array when response is not an array", async () => {
      mockedApi.get.mockResolvedValue({ data: { id: 1 } });
      const result = await fetchOrders();
      expect(result).toEqual([]);
    });
  });

  describe("advanceOrder", () => {
    it("advances an order by id", async () => {
      const mockOrder = { id: 1, client: "Teste", status: "preparing", total: "1500.00" };
      mockedApi.post.mockResolvedValue({ data: { detail: "ok" } });
      mockedApi.get.mockResolvedValue({ data: mockOrder });

      const result = await advanceOrder(1);
      expect(mockedApi.get).toHaveBeenCalledWith("/orders/1/");
      expect(result).toEqual(mockOrder);
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/order/1/advance/");
    });
  });

  describe("rejectOrder", () => {
    it("rejects an order by id", async () => {
      const mockOrder = { id: 1, client: "Teste", status: "rejected", total: "1500.00" };
      mockedApi.post.mockResolvedValue({ data: { detail: "ok" } });
      mockedApi.get.mockResolvedValue({ data: mockOrder });

      const result = await rejectOrder(1);
      expect(mockedApi.get).toHaveBeenCalledWith("/orders/1/");
      expect(result).toEqual(mockOrder);
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/order/1/reject/");
    });
  });
});
