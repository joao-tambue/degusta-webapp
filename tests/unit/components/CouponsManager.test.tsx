import { render, screen, fireEvent } from "@testing-library/react";
import { CouponsManager } from "@/components/coupons/CouponsManager";

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();
const mockNotifySuccess = jest.fn();

jest.mock("@/hooks/useCoupons", () => ({
  useCoupons: jest.fn(),
}));

jest.mock("@/lib/notification", () => ({
  notify: { success: (...args: unknown[]) => mockNotifySuccess(...args) },
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const { useCoupons } = jest.requireMock("@/hooks/useCoupons");

const baseMock = {
  coupons: [],
  isLoading: false,
  create: mockCreate,
  isCreating: false,
  update: mockUpdate,
  isUpdating: false,
  remove: mockRemove,
  isRemoving: false,
};

function mockUseCoupons(overrides: Partial<typeof baseMock> = {}) {
  useCoupons.mockReturnValue({ ...baseMock, ...overrides });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("CouponsManager", () => {
  describe("loading state", () => {
    it("renders skeletons when isLoading is true", () => {
      mockUseCoupons({ isLoading: true });
      const { container } = render(<CouponsManager />);

      const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
      expect(skeletons.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("empty state", () => {
    it("shows empty message when no coupons", () => {
      mockUseCoupons({ coupons: [] });
      render(<CouponsManager />);

      expect(screen.getByText("Nenhum cupão criado.")).toBeInTheDocument();
    });
  });

  describe("list state", () => {
    const mockCoupons = [
      { id: 1, code: "VERAO10", discount_percent: 10, is_public: true, max_uses: 100, current_uses: 5, expires_at: "2026-12-31T23:59:59Z", products: [] },
      { id: 2, code: "PROMO20", discount_percent: 20, is_public: false, max_uses: 50, current_uses: 0, expires_at: "2026-11-30T23:59:59Z", products: [1] },
    ];

    it("renders coupon codes and discounts", () => {
      mockUseCoupons({ coupons: mockCoupons });
      render(<CouponsManager />);

      expect(screen.getByText("VERAO10")).toBeInTheDocument();
      expect(screen.getByText("PROMO20")).toBeInTheDocument();
      expect(screen.getByText("10%")).toBeInTheDocument();
      expect(screen.getByText("20%")).toBeInTheDocument();
    });

    it("shows Público and Privado status badges", () => {
      mockUseCoupons({ coupons: mockCoupons });
      render(<CouponsManager />);

      const badges = screen.getAllByText(/Público|Privado/);
      expect(badges.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("create dialog", () => {
    it("opens dialog when Novo Cupão button is clicked", () => {
      mockUseCoupons({ coupons: [] });
      render(<CouponsManager />);

      fireEvent.click(screen.getByText("Novo Cupão"));

      expect(screen.getByText("Criar")).toBeInTheDocument();
    });
  });

  describe("copy code", () => {
    beforeAll(() => {
      Object.assign(navigator, {
        clipboard: { writeText: jest.fn() },
      });
    });

    it("copies coupon code to clipboard", () => {
      mockUseCoupons({
        coupons: [{ id: 1, code: "VERAO10", discount_percent: 10, is_public: true, max_uses: 100, current_uses: 5, expires_at: "2026-12-31T23:59:59Z", products: [] }],
      });
      const { container } = render(<CouponsManager />);

      const copyIcon = container.querySelector(".lucide-copy");
      fireEvent.click(copyIcon!.closest("button")!);

      expect(navigator.clipboard.writeText).toHaveBeenCalledWith("VERAO10");
      expect(mockNotifySuccess).toHaveBeenCalledWith("Código copiado!");
    });
  });

  describe("header", () => {
    it("renders title and description", () => {
      mockUseCoupons({ coupons: [] });
      render(<CouponsManager />);

      expect(screen.getByText("Cupões de Desconto")).toBeInTheDocument();
      expect(
        screen.getByText("Gerencie os códigos promocionais"),
      ).toBeInTheDocument();
    });
  });
});
