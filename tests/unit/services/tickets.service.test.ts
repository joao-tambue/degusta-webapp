import { ticketsService } from "@/services/tickets.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("ticketsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockTicket = {
    id: 1,
    order: 101,
    customer_name: "João Silva",
    status: "pending",
    items: [
      { id: 1, product: 1, product_name: "Pizza Margherita", qty: 2, notes: "Sem cebola" },
    ],
    printed: false,
    created_at: "2026-07-01T10:00:00Z",
  };

  describe("getAll", () => {
    it("fetches all tickets", async () => {
      mockedApi.get.mockResolvedValue({ data: [mockTicket] });

      const result = await ticketsService.getAll();
      expect(result).toEqual([mockTicket]);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/tickets/");
    });
  });

  describe("getById", () => {
    it("fetches a single ticket with details", async () => {
      const detailTicket = {
        ...mockTicket,
        delivery_address: "Rua Principal, 123",
        payment_method: "cash",
        notes: "Sem troco",
      };
      mockedApi.get.mockResolvedValue({ data: detailTicket });

      const result = await ticketsService.getById(1);
      expect(result).toEqual(detailTicket);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/tickets/1/");
    });
  });

  describe("getPreview", () => {
    it("fetches ticket preview as blob", async () => {
      const mockBlob = new Blob(["preview-data"], { type: "application/pdf" });
      mockedApi.get.mockResolvedValue({ data: mockBlob });

      const result = await ticketsService.getPreview(1);
      expect(result).toBe(mockBlob);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/tickets/1/preview/", {
        responseType: "blob",
      });
    });
  });

  describe("getPrint", () => {
    it("fetches ticket print as blob", async () => {
      const mockBlob = new Blob(["print-data"], { type: "application/pdf" });
      mockedApi.get.mockResolvedValue({ data: mockBlob });

      const result = await ticketsService.getPrint(1);
      expect(result).toBe(mockBlob);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/tickets/1/print/", {
        responseType: "blob",
      });
    });
  });

  describe("markPrinted", () => {
    it("marks ticket as printed", async () => {
      mockedApi.patch.mockResolvedValue({});

      await ticketsService.markPrinted(1);
      expect(mockedApi.patch).toHaveBeenCalledWith("/admin/tickets/1/mark-printed/");
    });
  });
});
