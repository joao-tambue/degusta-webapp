import { categoriesService } from "@/services/categories.service";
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

describe("categoriesService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    it("fetches all categories", async () => {
      const mockCategories = [{ id: 1, name: "Pizza" }, { id: 2, name: "Bebidas" }];
      mockedApi.get.mockResolvedValue({ data: mockCategories });

      const result = await categoriesService.getAll();
      expect(result).toEqual(mockCategories);
      expect(mockedApi.get).toHaveBeenCalledWith("/categories/");
    });

    it("returns empty array when no categories", async () => {
      mockedApi.get.mockResolvedValue({ data: [] });
      const result = await categoriesService.getAll();
      expect(result).toEqual([]);
    });
  });

  describe("create", () => {
    it("creates a category", async () => {
      mockedApi.post.mockResolvedValue({ data: { id: 1, name: "Sobremesas" } });

      const result = await categoriesService.create({ name: "Sobremesas" });
      expect(result).toEqual({ id: 1, name: "Sobremesas" });
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/categories/create/", { name: "Sobremesas" });
    });
  });

  describe("update", () => {
    it("updates a category by id", async () => {
      mockedApi.put.mockResolvedValue({ data: { id: 1, name: "Pizzas" } });

      const result = await categoriesService.update(1, { name: "Pizzas" });
      expect(result).toEqual({ id: 1, name: "Pizzas" });
      expect(mockedApi.put).toHaveBeenCalledWith("/admin/categories/1/update/", { name: "Pizzas" });
    });
  });

  describe("delete", () => {
    it("deletes a category by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await categoriesService.delete(1);
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/categories/1/delete/");
    });
  });
});
