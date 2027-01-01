import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { HomeScreen } from "@/components/dashboard/HomeScreen";
import { OrdersScreen } from "@/components/order/OrdersScreen";
import { AdminRealtime } from "@/components/realtime/AdminRealtime";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let search = "";
let onEvents: {
  onCreate: (order: unknown) => void;
  onUpdate: (event: { orderId: string; status?: string }) => void;
};

jest.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/orders",
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(search),
}));
jest.mock("@/lib/axions", () => ({

  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));
jest.mock("@/hooks/useOrderSSE", () => ({
  useOrderSSE: (handlers: typeof onEvents) => {
    onEvents = handlers;
  },
}));
jest.mock("@/hooks/useAdminRealtimeRefresh", () => ({
  useAdminRealtimeRefresh: jest.fn(),
}));

const get = api.get as jest.Mock;
const post = api.post as jest.Mock;

const makeOrder = (id: number, status: string, name: string) => ({
  id,
  status,
  created_at: new Date().toISOString(),
  total: "5900.00",
  delivery_address: "Rua 12, Bairro Azul",
  payment_method: "em_mao",
  assigned_courier: null,
  assigned_courier_name: null,
  ticket: { id: 317, ticket_number: "T", printed: false },
  customer: { id: 1, name, phone: "923111222" },
  items: [
    { id: 1, product: 1, product_name: "Pizza", qty: 1, price: "5900.00", extras: [] },
  ],
});

let orders: ReturnType<typeof makeOrder>[];
let ordersError: unknown;

const card = (label: string) =>
  within(screen.getByRole("button", { name: label }).closest("article")!);

function show(ui = <OrdersScreen />) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AdminRealtime />
      {ui}
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  search = "";
  ordersError = undefined;
  useAuthStore.setState({ user: { id: 9, role: "ADMIN" } as never });
  orders = [
    makeOrder(1045, "pending", "Paulo Sebastião"),
    makeOrder(1040, "accepted", "Rita Domingos"),
  ];
  get.mockImplementation(async (url: string) => {
    if (url.includes("/admin/orders")) {
      if (ordersError) throw ordersError;
      return { data: orders };
    }
    if (url.includes("motoboys")) {
      return {
        data: [
          { id: "7", name: "Domingos Paulo", phone_number: "924555001", license_plate: "A" },
        ],
      };
    }
    if (url.includes("/admin/users/")) {
      const person = (id: number, role: string | null, joined: Date) => ({
        id,
        name: `Pessoa ${id}`,
        phone: `92300000${id}`,
        cargo: null,
        role,
        is_active: true,
        is_staff: role !== null,
        data_joined: joined.toISOString(),
      });
      const results = [
        person(1, null, new Date()),
        person(2, null, new Date("2026-01-05T10:00:00Z")),
        person(3, "MARKETING", new Date()),
      ];
      return { data: { count: results.length, results } };
    }
    if (url.includes("stats")) throw { response: { status: 403 } };
    const one = url.match(/\/orders\/(\d+)\//);
    if (one) return { data: orders.find(({ id }) => id === Number(one[1])) };
    return { data: [] };
  });
});

describe("Pedidos", () => {
  it("põe cada pedido na sua coluna e aceita um pedido", async () => {
    post.mockImplementation(async () => {
      orders[0] = { ...orders[0], status: "accepted" };
      return { data: {} };
    });
    show();
    await screen.findByRole("region", { name: "Por aceitar, 1" });
    fireEvent.click(card("Pedido 1045").getByRole("button", { name: "Aceitar" }));
    await screen.findByRole("region", { name: "Na cozinha, 2" });
    expect(post).toHaveBeenCalledTimes(1);
    expect(panelToast.success).toHaveBeenCalledWith("Pedido 1045 aceite", undefined);
  });

  it("só rejeita depois de confirmar", async () => {
    post.mockImplementation(async () => {
      orders[0] = { ...orders[0], status: "rejected" };
      return { data: {} };
    });
    show();
    await screen.findByRole("button", { name: "Pedido 1045" });
    fireEvent.click(card("Pedido 1045").getByRole("button", { name: "Rejeitar" }));
    const dialog = await screen.findByRole("dialog", { name: "Rejeitar o pedido 1045?" });
    expect(post).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: /Rejeitar/ }));
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith("Pedido 1045 rejeitado", undefined),
    );
  });

  it("trata como enviado quando só o SMS falhou", async () => {
    post.mockImplementation(async () => {
      orders[1] = { ...orders[1], status: "on_the_way" };
      throw { response: { status: 500 } };
    });
    show();
    await screen.findByRole("button", { name: "Pedido 1040" });
    fireEvent.click(card("Pedido 1040").getByRole("button", { name: "Enviar" }));
    fireEvent.click(await screen.findByRole("button", { name: /com Domingos/ }));
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith(
        "Pedido 1040 segue com Domingos",
        "O SMS pode não ter chegado ao estafeta.",
      ),
    );
  });

  it("avisa quando não dá para aceitar", async () => {
    post.mockRejectedValue({ response: { status: 400, data: { detail: "Sem stock." } } });
    show();
    await screen.findByRole("button", { name: "Pedido 1045" });
    fireEvent.click(card("Pedido 1045").getByRole("button", { name: "Aceitar" }));
    await waitFor(() =>
      expect(panelToast.error).toHaveBeenCalledWith("Não deu para aceitar o pedido", "Sem stock."),
    );
  });

  it("abre o pedido que vem no endereço da página", async () => {
    search = "pedido=1040";
    show();
    const dialog = await screen.findByRole("dialog", { name: "Pedido 1040" });
    expect(within(dialog).getByText("Rita Domingos")).toBeInTheDocument();
    expect(within(dialog).getByText("Em mão, na entrega")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Imprimir talão" }));
    expect(
      await screen.findByRole("dialog", { name: "Talão do pedido 1040" }),
    ).toBeInTheDocument();
  });

  it("leva do pedido entregue à ficha do cliente, só a quem pode", async () => {
    search = "pedido=1038";
    orders.push(makeOrder(1038, "delivered", "José Kiala"));
    useAuthStore.setState({ user: { id: 9, role: "ADMIN" } as never });
    show();
    await screen.findByRole("dialog");
    expect(
      screen.queryByRole("link", { name: "Ver cliente" }),
    ).not.toBeInTheDocument();
    act(() =>
      useAuthStore.setState({ user: { id: 9, role: "SUPERADMIN" } as never }),
    );
    expect(screen.getByRole("link", { name: "Ver cliente" })).toHaveAttribute(
      "href",
      "/dashboard/clientes?cliente=1",
    );
  });

  it("procura e limpa a pesquisa", async () => {
    show();
    await screen.findByRole("button", { name: "Pedido 1045" });
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Marcelo" } });
    expect(screen.getByText("Nenhum pedido com “Marcelo”")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpar pesquisa" }));
    expect(screen.getByRole("button", { name: "Pedido 1045" })).toBeInTheDocument();
  });

  it("explica quando não há acesso", async () => {
    ordersError = { response: { status: 403 } };
    show();
    expect(await screen.findByText("Não tens acesso aos pedidos")).toBeInTheDocument();
  });

  it("recebe pedidos novos e mudanças de estado em direto", async () => {
    useAuthStore.setState({ user: { id: 9, role: "ADMIN" } as never });
    show();
    await screen.findByRole("region", { name: "Por aceitar, 1" });
    act(() => onEvents.onCreate(makeOrder(1046, "pending", "Nelson Cruz")));
    await screen.findByRole("region", { name: "Por aceitar, 2" });
    expect(panelToast.order).toHaveBeenCalledWith(
      "Pedido novo",
      expect.stringContaining("Nelson Cruz"),
      expect.any(Function),
    );
    orders[1] = { ...orders[1], status: "delivered" };
    act(() => onEvents.onUpdate({ orderId: "1040", status: "delivered" }));
    await screen.findByRole("region", { name: "Entregues hoje, 1" });
  });
});

describe("Início", () => {
  const signIn = (role: string, permissions: string[]) =>
    useAuthStore.setState({ user: { id: 9, role, permissions } as never });
  const asked = (path: string) =>
    get.mock.calls.some(([url]) => String(url).includes(path));

  it("mostra a cada pessoa só as áreas dela, sem ficar a carregar", async () => {
    signIn("MARKETING", ["manage_marketing"]);
    const { container } = show(<HomeScreen />);
    const areas = await screen.findByRole("navigation", {
      name: "As tuas áreas",
    });
    expect(
      within(areas)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Promoções"]);
    expect(container.querySelector("[aria-busy=true]")).toBeNull();
    expect(screen.queryByText("Vendas de hoje")).not.toBeInTheDocument();
    expect(asked("/admin/orders")).toBe(false);
    expect(asked("stats")).toBe(false);
  });

  it("diz à cozinha quantos talões faltam", async () => {
    signIn("COZINHA", ["view_tickets"]);
    get.mockImplementation(async (url: string) => ({
      data: url.includes("ticket")
        ? [{ id: 5, order: 1, ticket_number: "T5", printed: false }]
        : [],
    }));
    show(<HomeScreen />);
    await screen.findByText("1 talão por imprimir");
    expect(asked("/admin/orders")).toBe(false);
  });

  it("explica a quem ainda não tem nenhuma área", async () => {
    signIn("NOVO", []);
    show(<HomeScreen />);
    await screen.findByText(/Ainda não tens nenhuma área/);
  });

  it("mostra os pedidos mesmo sem as estatísticas", async () => {
    show(<HomeScreen />);
    expect(await screen.findByRole("button", { name: "Pedido 1045" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Abrir pedido 1040" })).toBeInTheDocument();
    expect(screen.getByText("Pedidos de hoje")).toBeInTheDocument();
    expect(screen.queryByText("Vendas de hoje")).not.toBeInTheDocument();
  });

  it("conta os clientes para quem tem acesso a eles", async () => {
    useAuthStore.setState({ user: { id: 9, role: "SUPERADMIN" } as never });
    show(<HomeScreen />);
    expect(await screen.findByText("1 novo esta semana")).toBeInTheDocument();
    expect(screen.queryByText("Clientes novos")).not.toBeInTheDocument();
  });

  it("não pede a lista de clientes a quem não tem acesso", async () => {
    useAuthStore.setState({ user: { id: 9, role: "ADMIN" } as never });
    const load = get.getMockImplementation()!;
    get.mockImplementation(async (url: string) => {
      if (url.includes("weekly")) throw { response: { status: 500 } };
      return load(url);
    });
    show(<HomeScreen />);
    expect(await screen.findByText("Clientes novos", undefined, { timeout: 4000 })).toBeInTheDocument();
    expect(get.mock.calls.some(([url]) => url.includes("/admin/users/"))).toBe(false);
  });
});
