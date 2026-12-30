import { productsService } from "@/services/products.service";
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

describe("productsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAll", () => {
    it("fetches all products", async () => {
      const mockProducts = [
        { id: 1, name: "Pizza", price: "2500.00", stock: 10, category: "Pizzas", image: null },
      ];
      mockedApi.get.mockResolvedValue({ data: mockProducts });

      const result = await productsService.getAll();
      expect(result).toEqual(mockProducts);
      expect(mockedApi.get).toHaveBeenCalledWith("/search-products/");
    });
  });

  describe("getById", () => {
    it("fetches a product by id", async () => {
      const mockProduct = { id: 1, name: "Pizza", price: "2500.00", stock: 10, category: "Pizzas" };
      mockedApi.get.mockResolvedValue({ data: mockProduct });

      const result = await productsService.getById(1);
      expect(result).toEqual(mockProduct);
      expect(mockedApi.get).toHaveBeenCalledWith("/products/1/");
    });
  });

  describe("create", () => {
    it("sends form data to create product", async () => {
      const mockFile = new File(["fake-image"], "pizza.jpg", { type: "image/jpeg" });
      const payload = {
        name: "Pizza Nova",
        description: "Pizza deliciosa",
        price: "3000.00",
        stock: "15",
        category: "Pizzas",
        image: mockFile,
      };
      const mockResponse = { id: 3, ...payload, price: "3000.00", stock: 15 };
      mockedApi.post.mockResolvedValue({ data: mockResponse });

      const result = await productsService.create(payload);
      expect(result).toEqual(mockResponse);

      expect(mockedApi.post).toHaveBeenCalledWith(
        "/admin/product/",
        expect.any(FormData),
        expect.objectContaining({
          headers: { "Content-Type": "multipart/form-data" },
        }),
      );

      const formData = mockedApi.post.mock.calls[0][1] as FormData;
      expect(formData.get("name")).toBe("Pizza Nova");
      expect(formData.get("image")).toBe(mockFile);
    });
  });

  describe("update", () => {
    it("sends partial data to update product", async () => {
      const updateData = { name: "Pizza Atualizada", price: "3500.00" };
      const mockResponse = { id: 1, name: "Pizza Atualizada", price: "3500.00", stock: 10, category: "Pizzas" };
      mockedApi.put.mockResolvedValue({ data: mockResponse });

      const result = await productsService.update(1, updateData);
      expect(result).toEqual(mockResponse);
      expect(mockedApi.put).toHaveBeenCalledWith("/admin/product/1/", {
        name: "Pizza Atualizada",
        price: 3500,
      });
    });
  });

  describe("delete", () => {
    it("deletes a product by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await productsService.delete(1);
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/product/1/delete/");
    });
  });
});
