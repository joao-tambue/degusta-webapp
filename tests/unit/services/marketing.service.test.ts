import { marketingService } from "@/services/marketing.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("marketingService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    it("fetches and maps marketing posts", async () => {
      const apiResponse = [
        { id: "1", title: "Black Friday", cover: "cover.jpg", description: "Desc", discount_percent: 20, start_date: "2026-11-25", end_date: "2026-11-30" },
        { id: "2", title: "Natal", cover: "natal.jpg", description: "Promo Natal", discount_percent: 15, start_date: "2026-12-20", end_date: "2026-12-25" },
      ];
      mockedApi.get.mockResolvedValue({ data: apiResponse });

      const result = await marketingService.getAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: "1",
        title: "Black Friday",
        cover: "cover.jpg",
        description: "Desc",
        discount: 20,
        startDate: "2026-11-25",
        endDate: "2026-11-30",
      });
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/marketing/");
    });

    it("returns empty array when no posts", async () => {
      mockedApi.get.mockResolvedValue({ data: [] });
      const result = await marketingService.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    it("fetches and maps a single post", async () => {
      mockedApi.get.mockResolvedValue({
        data: { id: "1", title: "Test", cover: "img.jpg", description: "Desc", discount_percent: 10, start_date: "2026-01-01", end_date: "2026-01-31" },
      });

      const result = await marketingService.getById("1");
      expect(result).toEqual({
        id: "1",
        title: "Test",
        cover: "img.jpg",
        description: "Desc",
        discount: 10,
        startDate: "2026-01-01",
        endDate: "2026-01-31",
      });
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/marketing/1/");
    });

    it("falls back to current date when dates are null", async () => {
      mockedApi.get.mockResolvedValue({
        data: { id: "2", title: "No Dates", cover: "", description: "", discount_percent: 5, start_date: null, end_date: null },
      });

      const result = await marketingService.getById("2");
      expect(result.startDate).toBeTruthy();
      expect(result.endDate).toBeTruthy();
    });
  });

  describe("create", () => {
    it("sends form data with all fields", async () => {
      mockedApi.post.mockResolvedValue({});

      const file = new File(["dummy"], "cover.png", { type: "image/png" });
      await marketingService.create({
        title: "Nova Campanha",
        cover: file,
        discount_percent: 25,
        start_date: "2026-07-01",
        end_date: "2026-07-31",
      });

      expect(mockedApi.post).toHaveBeenCalledWith(
        "/admin/marketing/create/",
        expect.any(FormData),
        { headers: { "Content-Type": undefined } },
      );

      const formData = mockedApi.post.mock.calls[0][1] as FormData;
      expect(formData.get("title")).toBe("Nova Campanha");
      expect(formData.get("cover")).toBe(file);
      expect(formData.get("discount_percent")).toBe("25");
      expect(formData.get("start_date")).toBe("01-07-2026");
      expect(formData.get("end_date")).toBe("31-07-2026");
    });

    it("sends form data with only title", async () => {
      mockedApi.post.mockResolvedValue({});

      await marketingService.create({ title: "Minimal" });

      const formData = mockedApi.post.mock.calls[0][1] as FormData;
      expect(formData.get("title")).toBe("Minimal");
      expect(formData.get("cover")).toBeNull();
    });
  });

  describe("update", () => {
    it("sends put request with form data", async () => {
      mockedApi.put.mockResolvedValue({});

      await marketingService.update("1", {
        title: "Updated",
        discount_percent: 30,
      });

      expect(mockedApi.put).toHaveBeenCalledWith(
        "/admin/marketing/1/update/",
        expect.any(FormData),
        { headers: { "Content-Type": undefined } },
      );

      const formData = mockedApi.put.mock.calls[0][1] as FormData;
      expect(formData.get("title")).toBe("Updated");
      expect(formData.get("discount_percent")).toBe("30");
    });
  });

  describe("delete", () => {
    it("deletes a marketing post by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await marketingService.delete("1");
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/marketing/1/delete/");
    });
  });

  describe("deactivate", () => {
    it("deactivates a marketing post", async () => {
      mockedApi.post.mockResolvedValue({});

      await marketingService.deactivate("1");
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/marketing/1/deactivate/");
    });
  });

  describe("addProducts", () => {
    it("adds products to a marketing post", async () => {
      mockedApi.post.mockResolvedValue({});

      await marketingService.addProducts("1", [1, 2, 3]);
      expect(mockedApi.post).toHaveBeenCalledWith(
        "/admin/marketing/1/add-products/",
        { products: [1, 2, 3] },
      );
    });
  });
});
