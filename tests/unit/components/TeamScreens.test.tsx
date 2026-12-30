import type { ReactElement } from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { CouriersScreen } from "@/components/couriers/CouriersScreen";
import { CustomersScreen } from "@/components/customers/CustomersScreen";
import { SalesScreen } from "@/components/sales/SalesScreen";
import { SettingsScreen } from "@/components/settings/SettingsScreen";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let search = "";
const replace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(search),
}));
jest.mock("@/hooks/useIsDesktop", () => ({ useIsDesktop: () => true }));
jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));

const mocked = jest.mocked(api);

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
const refused = (status: number, data = {}) =>
  Object.assign(new Error(String(status)), { response: { status, data } });

const person = (id: number, name: string, role: string | null) => ({
  id,
  name,
  email: `p${id}@degusta.ao`,
  phone: `92300000${id}`,
  cargo: null,
  role,
  is_active: true,
  is_staff: role !== null,
  data_joined: "2026-03-04T10:00:00Z",
  orders_count: 1,
});

let answers: Record<string, unknown>;

const signIn = (role: string) =>
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role } as never,
  });

const show = (view: ReactElement) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      {view}
    </QueryClientProvider>,
  );

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => {
  jest.clearAllMocks();
  search = "";
  signIn("SUPERADMIN");
  const users = [
    person(1, "Carla Neto", "SUPERADMIN"),
    person(2, "Marta Joaquim", "MARKETING"),
    person(3, "Ana Manuel", null),
  ];
  answers = {
    "/admin/motoboys/": [
      {
        id: 1,
        name: "Domingos Paulo",
        phone_number: "924555001",
        license_plate: "LD-1",
      },
      {
        id: 3,
        name: "Mateus João",
        phone_number: "924555010",
        license_plate: "LD-3",
      },
    ],
    "/admin/orders/": [
      {
        id: 10,
        status: "on_the_way",
        total: "12330.00",
        created_at: new Date().toISOString(),
        customer: { id: 3, name: "Ana Manuel", phone: "923000003" },
        delivery_address: "Rua da Samba 24",
        assigned_courier: 3,
        items: [],
      },
    ],
    "/admin/liked-products/": { products: [] },
    "/admin/users/": { count: 3, results: users },
    "/admin/roles/": [
      { id: 1, name: "SUPERADMIN", permissions: [] },
      { id: 3, name: "MARKETING", permissions: [] },
      { id: 4, name: "ENTREGAS", permissions: [] },
    ],
    "/admin/permissions/": [
      { id: 8, codename: "manage_motoboys", name: "", description: "" },
    ],
  };
  mocked.get.mockImplementation(async (url: string) => {
    const answer = answers[url];
    if (answer instanceof Error) throw answer;
    return { data: answer ?? [] };
  });
  for (const method of [mocked.post, mocked.put, mocked.delete]) {
    method.mockResolvedValue({ data: {} });
  }
});

describe("Estafetas", () => {
  it("põe primeiro quem está na rua", async () => {
    show(<CouriersScreen />);
    expect(await screen.findByText("1 pedido na rua")).toBeInTheDocument();
    expect(screen.getByText("2 estafetas, 1 na rua")).toBeInTheDocument();
    const names = screen
      .getAllByRole("button", { name: /^Editar/ })
      .map((button) => button.getAttribute("aria-label"));
    expect(names).toEqual(["Editar Mateus João", "Editar Domingos Paulo"]);
  });

  it("cria um estafeta e avisa quando a matrícula já existe", async () => {
    show(<CouriersScreen />);
    await screen.findByText("Mateus João");
    click("Novo estafeta");
    click("Guardar estafeta");
    expect(screen.getByText("Escreve o nome.")).toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled();

    type("Nome", "João Pedro");
    expect(screen.queryByText("Escreve o nome.")).not.toBeInTheDocument();
    type("Telefone", "912 345 678");
    type("Matrícula", "ld-3");
    mocked.post.mockRejectedValueOnce(refused(400, { license_plate: ["x"] }));
    click("Guardar estafeta");
    expect(
      await screen.findByText("Já há um estafeta com esta matrícula."),
    ).toBeInTheDocument();

    type("Matrícula", "ld-9");
    click("Guardar estafeta");
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith("Estafeta criado"),
    );
    expect(mocked.post).toHaveBeenLastCalledWith("/admin/motoboys/", {
      name: "João Pedro",
      phone_number: "912345678",
      license_plate: "LD-9",
    });
  });

  it("não abre a quem não pode", () => {
    signIn("MARKETING");
    show(<CouriersScreen />);
    expect(
      screen.getByText("Não tens acesso aos estafetas"),
    ).toBeInTheDocument();
    expect(mocked.get).not.toHaveBeenCalledWith("/admin/motoboys/");
  });
});

describe("Clientes", () => {
  it("mostra só clientes e abre a ficha", async () => {
    show(<CustomersScreen />);
    expect(await screen.findByText("Ana Manuel")).toBeInTheDocument();
    expect(screen.queryByText("Marta Joaquim")).not.toBeInTheDocument();
    expect(screen.getByText("1 cliente")).toBeInTheDocument();
    click(/^Ver/);
    const drawer = await screen.findByRole("dialog");
    expect(
      within(drawer).getByText("Cliente desde março de 2026"),
    ).toBeInTheDocument();
    expect(within(drawer).getByText("Rua da Samba 24")).toBeInTheDocument();
    expect(
      within(drawer).getByRole("link", { name: "Ver todos os pedidos" }),
    ).toHaveAttribute("href", "/dashboard/orders?vista=lista&cliente=3");
    expect(within(drawer).getByRole("link", { name: "Ligar" })).toHaveAttribute(
      "href",
      "tel:+244923000003",
    );
  });

  it("abre a ficha de quem vem no endereço e limpa-o ao fechar", async () => {
    search = "cliente=3";
    show(<CustomersScreen />);
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByText("Ana Manuel")).toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole("button", { name: "Fechar" }));
    expect(replace).toHaveBeenCalledWith("/dashboard/clientes", {
      scroll: false,
    });
  });

  it("mostra a ficha mesmo quando o pedido é de alguém da equipa", async () => {
    search = "cliente=2";
    show(<CustomersScreen />);
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByText("Marta Joaquim")).toBeInTheDocument();
  });

  it("diz que não há acesso quando o servidor recusa", async () => {
    answers["/admin/users/"] = refused(403);
    show(<CustomersScreen />);
    expect(
      await screen.findByText("Não tens acesso aos clientes"),
    ).toBeInTheDocument();
  });
});

describe("Vendas", () => {
  it("mostra a semana e esconde o que o servidor recusa", async () => {
    answers["/admin/sources/"] = refused(403);
    show(<SalesScreen />);
    expect(await screen.findByText("Total de vendas")).toBeInTheDocument();
    expect(screen.getAllByText("12.330 Kz").length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(screen.queryByText("Como nos conhecem")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Clientes mais ativos")).toBeInTheDocument();
  });

  it("abre no mês pedido no endereço", async () => {
    search = "vista=mes";
    show(<SalesScreen />);
    expect(await screen.findByText("Pedidos por semana")).toBeInTheDocument();
    expect(await screen.findByText("Clientes novos")).toBeInTheDocument();
  });
});

describe("Definições", () => {
  it("não deixa remover quem tem acesso total", async () => {
    show(<SettingsScreen />);
    expect(await screen.findByText("Marta Joaquim")).toBeInTheDocument();
    expect(
      screen.getByText("2 pessoas com acesso ao painel"),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Remover Carla Neto")).toBeNull();
    click("Remover Marta Joaquim");
    click("Remover pessoa");
    await waitFor(() =>
      expect(mocked.delete).toHaveBeenCalledWith("/admin/delete/2/"),
    );
  });

  it("cria uma função com as áreas escolhidas", async () => {
    search = "vista=funcoes";
    show(<SettingsScreen />);
    await screen.findByText("Entregas");
    click("Nova função");
    type("Nome da função", "entregas");
    click("Criar função");
    expect(
      screen.getByText("Já há uma função com esse nome."),
    ).toBeInTheDocument();
    type("Nome da função", "Noite");
    fireEvent.click(screen.getByRole("checkbox", { name: "Estafetas" }));
    expect(screen.getByRole("checkbox", { name: "Definições" })).toBeDisabled();
    click("Criar função");
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/admin/create-role/", {
        name: "NOITE",
        permission_ids: [8],
      }),
    );
  });

  it("só remove funções que ninguém usa", async () => {
    search = "vista=funcoes";
    show(<SettingsScreen />);
    await screen.findByText("Entregas");
    expect(
      screen.getByRole("button", { name: "Editar Acesso total" }),
    ).toBeDisabled();
    click("Remover Marketing");
    expect(panelToast.error).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    click("Remover Entregas");
    click("Remover função");
    await waitFor(() =>
      expect(mocked.delete).toHaveBeenCalledWith("/admin/roles/4/delete/"),
    );
  });

  it("deixa a app só para ver", async () => {
    search = "vista=app";
    show(<SettingsScreen />);
    expect(
      screen.getByRole("button", { name: "Guardar alterações" }),
    ).toBeDisabled();
    for (const toggle of screen.getAllByRole("switch")) {
      expect(toggle).toBeDisabled();
    }
  });
});
