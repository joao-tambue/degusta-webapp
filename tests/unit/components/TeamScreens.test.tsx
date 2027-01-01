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
Element.prototype.scrollIntoView ??= () => undefined;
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

const signIn = (role: string, permissions?: string[]) =>
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role, permissions } as never,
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
    expect(
      within(drawer).queryByRole("link", { name: "Ligar" }),
    ).not.toBeInTheDocument();
  });

  it("envia uma mensagem só a esse cliente", async () => {
    show(<CustomersScreen />);
    await screen.findByText("Ana Manuel");
    click(/^Ver/);
    const drawer = await screen.findByRole("dialog");
    const send = within(drawer).getByRole("button", { name: "Enviar SMS" });
    expect(send).toBeDisabled();
    expect(
      within(drawer).getByPlaceholderText("Escreve a mensagem para Ana"),
    ).toBeInTheDocument();
    type("Enviar mensagem", "Olá Ana");
    expect(
      within(drawer).getByText("7 de 160 caracteres"),
    ).toBeInTheDocument();
    fireEvent.click(send);
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith(
        "SMS enviado a Ana Manuel",
      ),
    );
    expect(mocked.post).toHaveBeenCalledTimes(1);
    expect(mocked.post).toHaveBeenCalledWith("/admin/send-sms/", {
      user_id: 3,
      message: "Olá Ana",
    });
    expect(screen.getByLabelText("Enviar mensagem")).toHaveValue("");
  });

  it("não mostra os SMS a quem não os pode enviar", async () => {
    signIn("SALA", ["view_users", "view_orders"]);
    show(<CustomersScreen />);
    await screen.findByText("Ana Manuel");
    expect(screen.queryByRole("button", { name: /SMS/ })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Grupos" })).toBeNull();
    click(/^Ver/);
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).queryByLabelText("Enviar mensagem")).toBeNull();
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

describe("Grupos de clientes", () => {
  const groups = [
    { id: "g1", name: "Clientes da Samba", created_at: "2026-12-12T10:00:00Z" },
    { id: "g2", name: "Aniversários", created_at: "2026-12-01T10:00:00Z" },
  ];
  const page = (members: object[]) => ({
    members,
    pagination: {
      total_itens: members.length,
      page: 0,
      items_per_page: 20,
      last_page: 0,
    },
  });

  beforeEach(() => {
    search = "vista=grupos";
    answers["/admin/users/"] = {
      count: 3,
      results: [
        person(1, "Carla Neto", "SUPERADMIN"),
        person(3, "Ana Manuel", null),
        person(4, "Bruno Dias", null),
        { ...person(5, "Sem Telefone", null), phone: "" },
      ],
    };
    answers["/admin/sms/groups/"] = groups;
    answers["/admin/sms/groups/g1/"] = page([
      { id: "m1", phone_number: "244923000003", name: "Ana" },
    ]);
    answers["/admin/sms/groups/g2/"] = page([]);
  });

  it("mostra os grupos com o número de clientes", async () => {
    show(<CustomersScreen />);
    expect(await screen.findByText("Clientes da Samba")).toBeInTheDocument();
    expect(
      screen.getByText("2 grupos, para enviares SMS de uma vez"),
    ).toBeInTheDocument();
    expect(await screen.findByText("1 cliente")).toBeInTheDocument();
    type("Nome do grupo", "aniver");
    expect(screen.queryByText("Clientes da Samba")).not.toBeInTheDocument();
  });

  it("cria um grupo só com quem tem telefone", async () => {
    mocked.post.mockImplementation(async (url: string) => ({
      data: url === "/admin/sms/groups/" ? { id: "g3", name: "Novo" } : {},
    }));
    show(<CustomersScreen />);
    await screen.findByText("Clientes da Samba");
    click("Novo grupo");
    const drawer = await screen.findByRole("dialog");
    expect(await within(drawer).findByText("Bruno Dias")).toBeInTheDocument();
    expect(within(drawer).queryByText("Sem Telefone")).not.toBeInTheDocument();
    expect(
      within(drawer).getByRole("button", { name: "Criar grupo" }),
    ).toBeDisabled();
    fireEvent.click(
      within(drawer).getByRole("button", { name: "Escolher todos" }),
    );
    const save = within(drawer).getByRole("button", { name: "Criar com 2" });
    fireEvent.click(save);
    expect(screen.getByText("Escreve o nome do grupo.")).toBeInTheDocument();
    fireEvent.change(within(drawer).getByLabelText("Nome do grupo"), {
      target: { value: "clientes da samba" },
    });
    fireEvent.click(save);
    expect(
      screen.getByText("Já tens um grupo com esse nome."),
    ).toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled();
    fireEvent.change(within(drawer).getByLabelText("Nome do grupo"), {
      target: { value: "Novo" },
    });
    fireEvent.click(save);
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith(
        "Grupo criado com 2 clientes",
      ),
    );
    expect(mocked.post).toHaveBeenNthCalledWith(1, "/admin/sms/groups/", {
      name: "Novo",
    });
    expect(mocked.post).toHaveBeenNthCalledWith(
      2,
      "/admin/sms/groups/g3/members/",
      { user_ids: [3, 4] },
      expect.anything(),
    );
  });

  it("não deixa um grupo vazio quando os clientes falham", async () => {
    mocked.post.mockImplementation(async (url: string) => {
      if (url !== "/admin/sms/groups/") {
        throw refused(400, { detail: "Telefone inválido." });
      }
      return { data: { id: "g3", name: "Novo" } };
    });
    show(<CustomersScreen />);
    await screen.findByText("Clientes da Samba");
    click("Novo grupo");
    const drawer = await screen.findByRole("dialog");
    await within(drawer).findByText("Bruno Dias");
    fireEvent.change(within(drawer).getByLabelText("Nome do grupo"), {
      target: { value: "Novo" },
    });
    fireEvent.click(
      within(drawer).getByRole("button", { name: "Escolher todos" }),
    );
    fireEvent.click(
      within(drawer).getByRole("button", { name: "Criar com 2" }),
    );
    await waitFor(() =>
      expect(panelToast.error).toHaveBeenCalledWith(
        "Não deu para criar o grupo",
        "Telefone inválido.",
      ),
    );
    expect(mocked.delete).toHaveBeenCalledWith("/admin/sms/groups/g3/");
  });

  it("junta quem falta, tira um cliente e apaga o grupo", async () => {
    show(<CustomersScreen />);
    await screen.findByText("Clientes da Samba");
    click("Ver Clientes da Samba");
    const drawer = await screen.findByRole("dialog");
    expect(await within(drawer).findByText("Ana Manuel")).toBeInTheDocument();
    expect(
      within(drawer).getByText("1 cliente, criado a 12 de dezembro"),
    ).toBeInTheDocument();

    fireEvent.click(
      within(drawer).getByRole("button", { name: "Juntar clientes" }),
    );
    const chooser = await screen.findByRole("dialog", {
      name: "Juntar clientes",
    });
    expect(within(chooser).queryByText("Ana Manuel")).not.toBeInTheDocument();
    fireEvent.click(within(chooser).getByText("Bruno Dias"));
    fireEvent.click(within(chooser).getByRole("button", { name: "Juntar 1" }));
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith(
        "/admin/sms/groups/g1/members/",
        { user_ids: [4] },
        expect.anything(),
      ),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Juntar clientes" }),
      ).not.toBeInTheDocument(),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Tirar Ana Manuel do grupo" }),
    );
    await waitFor(() =>
      expect(mocked.delete).toHaveBeenCalledWith(
        "/admin/sms/groups/g1/members/m1/",
      ),
    );
    await waitFor(() =>
      expect(
        screen.getByText("Este grupo ainda não tem clientes."),
      ).toBeInTheDocument(),
    );

    click("Apagar grupo");
    const confirm = await screen.findByRole("dialog", {
      name: "Apagar Clientes da Samba?",
    });
    fireEvent.click(
      within(confirm).getByRole("button", { name: "Apagar grupo" }),
    );
    await waitFor(() =>
      expect(mocked.delete).toHaveBeenLastCalledWith("/admin/sms/groups/g1/"),
    );
    await waitFor(() =>
      expect(screen.queryByText("Clientes da Samba")).not.toBeInTheDocument(),
    );
  });

  it("convida a criar o primeiro grupo", async () => {
    answers["/admin/sms/groups/"] = [];
    show(<CustomersScreen />);
    expect(await screen.findByText("Ainda não há grupos")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Novo grupo" })).toHaveLength(
      1,
    );
    expect(screen.queryByLabelText("Nome do grupo")).not.toBeInTheDocument();
  });

  it("envia SMS só ao grupo escolhido", async () => {
    show(<CustomersScreen />);
    await screen.findByText("Clientes da Samba");
    click("Enviar SMS");
    const window = await screen.findByRole("dialog", { name: "Enviar SMS" });
    type("Mensagem", "Hoje há cacusso");
    expect(
      within(window).getByRole("button", { name: "Enviar SMS" }),
    ).toBeDisabled();
    fireEvent.keyDown(within(window).getByRole("combobox"), { key: "Enter" });
    fireEvent.click(
      await screen.findByRole("option", { name: /Clientes da Samba/ }),
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "Enviar a 1 cliente" }),
    );
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith(
        "/admin/sms/groups/g1/send/",
        { message: "Hoje há cacusso" },
      ),
    );
    expect(panelToast.success).toHaveBeenCalledWith("SMS enviado a 1 cliente");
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
