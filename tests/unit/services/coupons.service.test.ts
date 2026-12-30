import { couponsService } from "@/services/coupons.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("couponsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    it("fetches all coupons", async () => {
      const mockCoupons = [
        { id: 1, code: "VERAO10", discount_percent: 10, is_public: true, max_uses: 100, current_uses: 5, expires_at: "2026-12-31T23:59:59Z", products: [1, 2] },
      ];
      mockedApi.get.mockResolvedValue({ data: mockCoupons });

      const result = await couponsService.getAll();
      expect(result).toEqual(mockCoupons);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/coupons/");
    });

    it("returns empty array when no coupons", async () => {
      mockedApi.get.mockResolvedValue({ data: [] });
      const result = await couponsService.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("create", () => {
    it("creates a coupon", async () => {
      mockedApi.post.mockResolvedValue({});

      const payload = {
        code: "VERAO10",
        discount_percent: 10,
        expires_at: "2026-12-31T23:59:59Z",
        max_uses: 100,
      };

      await couponsService.create(payload);
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/coupons/create/", payload);
    });

    it("creates a coupon with optional fields", async () => {
      mockedApi.post.mockResolvedValue({});

      const payload = {
        code: "PROMO20",
        discount_percent: 20,
        expires_at: "2026-12-31T23:59:59Z",
        is_public: true,
        max_uses: 50,
        products: [1, 3],
      };

      await couponsService.create(payload);
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/coupons/create/", payload);
    });
  });

  describe("update", () => {
    it("updates a coupon", async () => {
      mockedApi.patch.mockResolvedValue({});

      await couponsService.update(1, { discount_percent: 15 });
      expect(mockedApi.patch).toHaveBeenCalledWith("/admin/coupons/1/update/", {
        discount_percent: 15,
      });
    });
  });

  describe("delete", () => {
    it("deletes a coupon by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await couponsService.delete(1);
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/coupons/1/delete/");
    });
  });
});
