import { MotoboysService, OrdersService } from "@/services/motoboys.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("MotoboysService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    it("fetches all motoboys", async () => {
      const mockMotoboys = [
        { id: "1", name: "João", phone: "923456789" },
        { id: "2", name: "Maria", phone: "987654321" },
      ];
      mockedApi.get.mockResolvedValue({ data: mockMotoboys });

      const result = await MotoboysService.getAll();
      expect(result).toEqual(mockMotoboys);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/motoboys/");
    });

    it("wraps single object in array", async () => {
      const single = { id: "1", name: "João", phone: "923456789" };
      mockedApi.get.mockResolvedValue({ data: single });

      const result = await MotoboysService.getAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toEqual([single]);
    });

    it("returns empty array when data is empty object", async () => {
      mockedApi.get.mockResolvedValue({ data: {} });

      const result = await MotoboysService.getAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toEqual([{}]);
    });
  });

  describe("delete", () => {
    it("deletes a motoboy by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await MotoboysService.delete("1");
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/delete-motoboy/1/");
    });
  });
});

describe("OrdersService", () => {
  describe("sendToCourier", () => {
    it("sends order to courier", async () => {
      mockedApi.post.mockResolvedValue({});

      await OrdersService.sendToCourier(101, "2");
      expect(mockedApi.post).toHaveBeenCalledWith("/orders/101/send-to-courier/", {
        courier_id: "2",
      });
    });
  });
});
