import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { KitchenScreen } from "@/components/kitchen/KitchenScreen";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));

const get = api.get as jest.Mock;
const patch = api.patch as jest.Mock;

const makeOrder = (id: number, status: string, printed: boolean) => ({
  id,
  status,
  created_at: new Date().toISOString(),
  total: "5900.00",
  delivery_address: "Rua 12",
  payment_method: "em_mao",
  ticket: { id: id - 723, ticket_number: "T", printed },
  customer: { id: 1, name: `Cliente ${id}`, phone: "923111222" },
  items: [
    {
      id: 1,
      product: 1,
      product_name: "Pizza pepperoni",
      qty: 2,
      price: "5900.00",
      extras: [{ id: 1, name: "Queijo", price: "100.00", qty: 1 }],
    },
  ],
});

const signIn = (role: string) =>
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role } as never,
  });

const show = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <KitchenScreen />
    </QueryClientProvider>,
  );

const tab = (name: string) =>
  fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0 });

describe("Cozinha", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    signIn("ADMIN");
    window.print = jest.fn();
    get.mockResolvedValue({
      data: [
        makeOrder(1045, "pending", false),
        makeOrder(1041, "accepted", false),
        makeOrder(1038, "delivered", true),
        makeOrder(1037, "rejected", false),
      ],
    });
    patch.mockResolvedValue({ data: {} });
  });

  it("mostra só os talões que a cozinha pode fazer", async () => {
    show();
    expect(await screen.findByText("1 talão por imprimir")).toBeInTheDocument();
    expect(screen.getByText("Pedido 1041")).toBeInTheDocument();
    expect(screen.getByText("Pedido 1038")).toBeInTheDocument();
    expect(screen.queryByText("Pedido 1045")).not.toBeInTheDocument();
    expect(screen.queryByText("Pedido 1037")).not.toBeInTheDocument();
    expect(screen.getAllByText("+ 2 × Queijo")).toHaveLength(2);
  });

  it("separa os impressos dos que faltam", async () => {
    show();
    await screen.findByText("Pedido 1041");
    tab("Impressos");
    expect(screen.queryByText("Pedido 1041")).not.toBeInTheDocument();
    expect(screen.getByText("Pedido 1038")).toBeInTheDocument();
  });

  it("imprime e marca o talão", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Imprimir" }));
    await waitFor(() => expect(window.print).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith(
        "Talão 318 marcado como impresso",
      ),
    );
    expect(patch).toHaveBeenCalledWith("/admin/tickets/318/mark-printed/");
    expect(screen.getByText("Nenhum talão por imprimir")).toBeInTheDocument();
  });

  it("não volta a marcar um talão já impresso", async () => {
    show();
    fireEvent.click(
      await screen.findByRole("button", { name: "Imprimir de novo" }),
    );
    await waitFor(() => expect(window.print).toHaveBeenCalledTimes(1));
    expect(patch).not.toHaveBeenCalled();
  });

  it("avisa quando não dá para marcar", async () => {
    patch.mockRejectedValue({ response: { status: 500 } });
    show();
    fireEvent.click(
      await screen.findByRole("button", { name: "Marcar como impresso" }),
    );
    await waitFor(() =>
      expect(panelToast.error).toHaveBeenCalledWith(
        "Não deu para marcar o talão",
        "Tenta outra vez.",
      ),
    );
    expect(screen.getByText("1 talão por imprimir")).toBeInTheDocument();
  });

  it("usa só os talões quando não há acesso aos pedidos", async () => {
    signIn("MARKETING");
    get.mockImplementation(async (url: string) => {
      if (url.includes("orders")) throw { response: { status: 403 } };
      return {
        data: [
          {
            id: 318,
            order: 1041,
            printed: false,
            created_at: new Date().toISOString(),
            items_summary: "1x Pizza - Kz 5900.00\n  + 1x Camarão extra",
          },
        ],
      };
    });
    show();
    expect(await screen.findByText("Pedido 1041")).toBeInTheDocument();
    expect(screen.getByText("1 × Pizza")).toBeInTheDocument();
    expect(screen.getByText("+ Camarão extra")).toBeInTheDocument();
  });
});
