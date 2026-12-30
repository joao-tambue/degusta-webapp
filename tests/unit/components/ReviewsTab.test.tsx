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
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let search = "vista=avaliacoes";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(search),
}));
jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn(), patch: jest.fn() },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));

const mocked = jest.mocked(api);
const PATH = "/admin/reviews/";

const makeReview = (id: number, changes = {}) => ({
  id,
  product: { id: 1, name: "Pizza pepperoni", image: null, category: 1 },
  user: {
    id: 40 + id,
    name: `Cliente ${id}`,
    email: `cliente${id}@exemplo.com`,
    phone: "934208117",
  },
  rating: 4.5,
  comment: `Comentário ${id}`,
  is_visible: true,
  moderated_by: null,
  moderated_at: null,
  moderation_reason: "",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...changes,
});

let reviews: ReturnType<typeof makeReview>[];
let reviewsError: unknown;

type Params = {
  page: number;
  page_size: number;
  q?: string;
  is_visible?: boolean;
};

const show = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <DishesScreen />
    </QueryClientProvider>,
  );

const click = (name: string | RegExp, scope: HTMLElement = document.body) =>
  fireEvent.click(within(scope).getByRole("button", { name }));

const lastParams = () =>
  mocked.get.mock.calls.filter(([url]) => url === PATH).at(-1)?.[1]?.params;

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeEach(() => {
  jest.clearAllMocks();
  search = "vista=avaliacoes";
  reviewsError = undefined;
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role: "SUPERADMIN" } as never,
  });
  reviews = Array.from({ length: 9 }, (_, index) => makeReview(index + 1));
  mocked.get.mockImplementation(async (url: string, config) => {
    if (url !== PATH) return { data: [] };
    if (reviewsError) throw reviewsError;
    const { page, page_size, q, is_visible } = config?.params as Params;
    const found = reviews.filter(
      (review) =>
        (!q || review.user.name.includes(q)) &&
        (is_visible === undefined || review.is_visible === is_visible),
    );
    return {
      data: {
        count: found.length,
        results: found.slice((page - 1) * page_size, page * page_size),
      },
    };
  });
  mocked.patch.mockImplementation(async (url, body) => {
    const id = Number(String(url).split("/")[3]);
    const { is_visible, reason } = body as {
      is_visible: boolean;
      reason: string;
    };
    reviews = reviews.map((review) =>
      review.id === id
        ? { ...review, is_visible, moderation_reason: reason }
        : review,
    );
    return { data: {} };
  });
});

describe("Avaliações", () => {
  it("lista por páginas, pedindo cada página ao servidor", async () => {
    show();
    expect(await screen.findByText("Comentário 1")).toBeInTheDocument();
    expect(screen.getByText("9 avaliações dos clientes")).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "4,5 estrelas" })).toHaveLength(
      7,
    );
    expect(lastParams()).toEqual({ page: 1, page_size: 7 });
    click("Seguinte");
    expect(await screen.findByText("Comentário 9")).toBeInTheDocument();
    expect(screen.getByText("8 a 9 de 9")).toBeInTheDocument();
    expect(lastParams()).toEqual({ page: 2, page_size: 7 });
  });

  it("filtra e pesquisa no servidor, e volta à primeira página", async () => {
    show();
    await screen.findByText("Comentário 1");
    click("Seguinte");
    await screen.findByText("Comentário 9");
    click("Até 3 estrelas");
    await waitFor(() =>
      expect(lastParams()).toEqual({ page: 1, page_size: 7, max_rating: 3 }),
    );
    click("Com comentário");
    await waitFor(() =>
      expect(lastParams()).toEqual({
        page: 1,
        page_size: 7,
        has_comment: true,
      }),
    );
    click("Todas");
    fireEvent.change(screen.getByLabelText("Prato ou cliente"), {
      target: { value: "Zé" },
    });
    expect(
      await screen.findByText("Nenhuma avaliação com “Zé”"),
    ).toBeInTheDocument();
    click("Limpar pesquisa");
    expect(await screen.findByText("Comentário 1")).toBeInTheDocument();
  });

  it("oculta com motivo e volta a mostrar", async () => {
    reviews = [makeReview(1, { rating: 1 })];
    show();
    await screen.findByText("Comentário 1");
    click("Ver a avaliação de Cliente 1 a Pizza pepperoni");
    const drawer = await screen.findByRole("dialog", { name: "Avaliação" });
    expect(within(drawer).getByText("Muito mau")).toBeInTheDocument();
    expect(
      within(drawer).getByRole("link", { name: "Ver cliente" }),
    ).toHaveAttribute("href", "/dashboard/clientes?cliente=41");
    click("Ocultar da app", drawer);

    const hide = await screen.findByRole("dialog", {
      name: "Ocultar avaliação?",
    });
    fireEvent.change(within(hide).getByLabelText(/^Motivo/), {
      target: { value: " Publicidade " },
    });
    await act(async () => click("Ocultar avaliação", hide));
    expect(mocked.patch).toHaveBeenCalledWith("/admin/reviews/1/moderation/", {
      is_visible: false,
      reason: "Publicidade",
    });
    expect(panelToast.success).toHaveBeenCalledWith("Avaliação oculta");
    expect(await screen.findByText("Oculta")).toBeInTheDocument();

    click("Ver a avaliação de Cliente 1 a Pizza pepperoni");
    const hidden = await screen.findByRole("dialog", { name: "Avaliação" });
    expect(within(hidden).getByText("Publicidade")).toBeInTheDocument();
    await act(async () => click("Mostrar na app", hidden));
    expect(mocked.patch).toHaveBeenLastCalledWith(
      "/admin/reviews/1/moderation/",
      { is_visible: true, reason: "" },
    );
    await waitFor(() =>
      expect(screen.queryByText("Oculta")).not.toBeInTheDocument(),
    );
  });

  it("deixa a janela aberta quando o servidor falha", async () => {
    reviews = [makeReview(1)];
    mocked.patch.mockRejectedValue(new Error("rede"));
    show();
    await screen.findByText("Comentário 1");
    click(/^Ver a avaliação/);
    click("Ocultar da app", await screen.findByRole("dialog"));
    const hide = await screen.findByRole("dialog", {
      name: "Ocultar avaliação?",
    });
    await act(async () => click("Ocultar avaliação", hide));
    expect(panelToast.error).toHaveBeenCalled();
    expect(hide).toBeInTheDocument();
  });

  it("sem avaliações não mostra pesquisa nem filtros", async () => {
    reviews = [];
    show();
    expect(
      await screen.findByText("Ainda não há avaliações"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Ocultas" }),
    ).not.toBeInTheDocument();
  });

  it("explica a falta de acesso", async () => {
    reviewsError = { response: { status: 403 } };
    show();
    expect(
      await screen.findByText("Não tens acesso às avaliações"),
    ).toBeInTheDocument();
  });

  it("segue o endereço quando se chega por um aviso", async () => {
    search = "";
    const client = createTestQueryClient();
    const ui = () => (
      <QueryClientProvider client={client}>
        <DishesScreen />
      </QueryClientProvider>
    );
    const { rerender } = render(ui());
    expect(screen.getByRole("tab", { name: "Pratos" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    search = "vista=avaliacoes";
    rerender(ui());
    expect(await screen.findByText("Comentário 1")).toBeInTheDocument();
  });
});
