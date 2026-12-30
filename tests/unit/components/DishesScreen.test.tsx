import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { DishesScreen } from "@/components/dishes/DishesScreen";
import { EditDishScreen } from "@/components/dishes/EditDishScreen";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

const push = jest.fn();
const replace = jest.fn();
let search = "";

jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "2" }),
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(search),
}));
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
const categories = [
  { id: 1, name: "Grelhados" },
  { id: 2, name: "Arroz" },
];

let dishes: Record<string, unknown>[];

const makeDish = (id: number, name: string, stock: number, category = 1) => ({
  id,
  name,
  description: "",
  price: "6500.00",
  stock,
  category,
  image: null,
});

const show = (ui = <DishesScreen />) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      {ui}
    </QueryClientProvider>,
  );

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const type = (label: string, value: string, scope = screen as never) =>
  fireEvent.change((scope as typeof screen).getByLabelText(label), {
    target: { value },
  });

const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  jest.clearAllMocks();
  search = "";
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role: "ADMIN" } as never,
  });
  dishes = [
    makeDish(1, "Cacusso grelhado", 24),
    makeDish(2, "Arroz de marisco", 3, 2),
    ...Array.from({ length: 7 }, (_, index) =>
      makeDish(index + 3, `Prato ${index + 1}`, 0),
    ),
  ];
  mocked.get.mockImplementation(async (url: string) => {
    if (url === "/categories/") return { data: categories };
    if (url.includes("/extras/")) {
      return {
        data: [
          { id: 5, name: "Camarão extra", price: "800.00", is_active: true },
          { id: 6, name: "Limão", price: "100.00", is_active: false },
        ],
      };
    }
    return { data: [...dishes] };
  });
});

describe("Pratos", () => {
  it("lista os pratos por páginas e avisa do stock", async () => {
    show();
    expect(
      await screen.findByText("9 pratos em 2 categorias"),
    ).toBeInTheDocument();
    expect(screen.getByText("Quase a acabar")).toBeInTheDocument();
    expect(screen.getAllByText("Esgotado")).toHaveLength(5);
    expect(screen.getByText("1 a 7 de 9")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    click("Seguinte");
    expect(screen.getByText("8 a 9 de 9")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Seguinte" })).toBeDisabled();
  });

  it("procura pelo nome ou pela categoria", async () => {
    show();
    await screen.findByText("Arroz de marisco");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "sushi" },
    });
    expect(screen.getByText("Nenhum prato com “sushi”")).toBeInTheDocument();
    click("Limpar pesquisa");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "arroz" },
    });
    expect(screen.getByText("1 de 1")).toBeInTheDocument();
  });

  it("esconde a coluna da categoria quando o servidor não a diz", async () => {
    dishes = dishes.map((dish) => ({ ...dish, category: undefined }));
    show();
    await screen.findByText("Arroz de marisco");
    expect(screen.queryByText("Categoria")).not.toBeInTheDocument();
  });

  it("diz o que falta para guardar um prato novo", async () => {
    show();
    await screen.findByText("Arroz de marisco");
    click("Novo prato");
    const drawer = await screen.findByRole("dialog", { name: "Novo prato" });
    type("Nome", "arroz de MARISCO", within(drawer) as never);
    type("Preço em Kz", "0", within(drawer) as never);
    fireEvent.click(
      within(drawer).getByRole("button", { name: "Guardar prato" }),
    );
    expect(
      within(drawer).getByText("Faltam 5 coisas para o guardares."),
    ).toBeInTheDocument();
    expect(
      within(drawer).getByText("Já tens um prato com esse nome."),
    ).toBeInTheDocument();
    expect(
      within(drawer).getByText("Escreve um preço acima de 0."),
    ).toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled();
  });

  it("cria e remove categorias", async () => {
    search = "vista=categorias";
    mocked.post.mockResolvedValue({ data: {} });
    mocked.delete.mockResolvedValue({ data: {} });
    show();
    await screen.findByText("Grelhados");
    click("Nova categoria");
    const window = await screen.findByRole("dialog", {
      name: "Nova categoria",
    });
    type("Nome", "grelhados", within(window) as never);
    fireEvent.click(
      within(window).getByRole("button", { name: "Criar categoria" }),
    );
    expect(
      within(window).getByText("Já tens uma categoria com esse nome."),
    ).toBeInTheDocument();
    type("Nome", "Sobremesas", within(window) as never);
    fireEvent.click(
      within(window).getByRole("button", { name: "Criar categoria" }),
    );
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/admin/categories/create/", {
        name: "Sobremesas",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    click("Remover Arroz");
    expect(mocked.delete).not.toHaveBeenCalled();
    fireEvent.click(
      await screen.findByRole("button", { name: "Remover categoria" }),
    );
    await waitFor(() =>
      expect(mocked.delete).toHaveBeenCalledWith("/admin/categories/2/delete/"),
    );
  });

  it("explica quando não há acesso", () => {
    useAuthStore.setState({ user: { id: 1, role: "MARKETING" } as never });
    show();
    expect(screen.getByText("Não tens acesso aos pratos")).toBeInTheDocument();
  });
});

describe("Editar prato", () => {
  it("só envia o que mudou", async () => {
    mocked.put.mockResolvedValue({ data: {} });
    show(<EditDishScreen />);
    expect(
      await screen.findByText("Prato da categoria Arroz"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Preço em Kz")).toHaveValue("6.500");
    type("Preço em Kz", "7200,5");
    click("Guardar alterações");
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith("Prato guardado"),
    );
    expect(mocked.put).toHaveBeenCalledWith("/admin/product/2/", {
      price: 7200.5,
    });
  });

  it("mostra também os extras desligados", async () => {
    show(<EditDishScreen />);
    expect(
      await screen.findByRole("switch", { name: "Limão disponível" }),
    ).not.toBeChecked();
    expect(mocked.get).toHaveBeenCalledWith("/products/2/extras/", {
      params: { include_inactive: true },
    });
  });

  it("cria o extra com a fotografia", async () => {
    URL.createObjectURL = jest.fn(() => "blob:foto");
    URL.revokeObjectURL = jest.fn();
    mocked.post.mockResolvedValue({
      data: { id: 9, name: "Banana", price: "500.00", is_active: true },
    });
    show(<EditDishScreen />);
    await screen.findByRole("switch", { name: "Limão disponível" });
    click("Novo extra");
    const window = await screen.findByRole("dialog", { name: "Novo extra" });
    const pick = (file: File) =>
      fireEvent.change(within(window).getByLabelText(/fotografia$/), {
        target: { files: [file] },
      });
    fireEvent.change(within(window).getByLabelText("Nome"), {
      target: { value: "Banana" },
    });
    fireEvent.change(within(window).getByLabelText("Preço em Kz"), {
      target: { value: "500" },
    });
    const save = within(window).getByRole("button", { name: "Juntar extra" });

    pick(new File(["x"], "menu.pdf", { type: "application/pdf" }));
    expect(within(window).getByText("Este ficheiro não dá")).toBeInTheDocument();
    fireEvent.click(save);
    expect(mocked.post).not.toHaveBeenCalled();

    const photo = new File(["x"], "banana.png", { type: "image/png" });
    pick(photo);
    fireEvent.click(save);
    await waitFor(() => expect(mocked.post).toHaveBeenCalledTimes(1));
    const [url, body] = mocked.post.mock.calls[0];
    expect(url).toBe("/products/2/extras/");
    const form = body as FormData;
    expect(form.get("name")).toBe("Banana");
    expect(form.get("price")).toBe("500");
    expect(form.get("is_active")).toBe("true");
    expect(form.get("image")).toEqual(photo);
  });

  it("volta a ligar o extra quando o servidor recusa", async () => {
    let refuse: (error: unknown) => void = () => undefined;
    mocked.patch.mockReturnValue(
      new Promise((_, reject) => {
        refuse = reject;
      }) as never,
    );
    show(<EditDishScreen />);
    const toggle = await screen.findByRole("switch", {
      name: "Camarão extra disponível",
    });
    fireEvent.click(toggle);
    await waitFor(() => expect(toggle).not.toBeChecked());
    await act(async () => refuse({ response: { status: 500 } }));
    await waitFor(() => expect(toggle).toBeChecked());
    expect(panelToast.error).toHaveBeenCalled();
  });

  it("remove o prato depois de confirmar", async () => {
    mocked.delete.mockResolvedValue({ data: {} });
    show(<EditDishScreen />);
    await screen.findByLabelText("Nome");
    click("Remover");
    fireEvent.click(
      await screen.findByRole("button", { name: "Remover prato" }),
    );
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith("/dashboard/produtos"),
    );
    expect(mocked.delete).toHaveBeenCalledWith("/admin/product/2/delete/");
  });
});
