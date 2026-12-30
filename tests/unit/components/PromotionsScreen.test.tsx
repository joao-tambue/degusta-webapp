import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { PromotionsScreen } from "@/components/promotions/PromotionsScreen";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { toDay } from "@/utils/days";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let search = "";

jest.mock("next/navigation", () => ({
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
const DAY = 86_400_000;
const day = (offset: number) =>
  toDay(Date.now() + offset * DAY)
    .split("-")
    .reverse()
    .join("-");

const makePromotion = (
  id: number,
  title: string,
  from: number,
  to: number,
) => ({
  id,
  title,
  cover: null,
  discount_percent: "10.00",
  start_date: day(from),
  end_date: day(to),
  products: [{ id: 1, name: "Pizza", price: "5900.00", stock: 3, image: null }],
});

let promotions: ReturnType<typeof makePromotion>[];
let coupons: Record<string, unknown>[];

const signIn = (role: string) =>
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", phone: "923", role } as never,
  });

const show = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <PromotionsScreen />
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
  promotions = [
    makePromotion(1, "Acabada", -9, -3),
    makePromotion(2, "A decorrer", -2, 5),
    makePromotion(3, "Desligada", -2, 5),
    makePromotion(4, "Futura", 3, 9),
  ];
  coupons = [
    {
      id: 1,
      code: "BRASA10",
      discount_percent: "10.00",
      max_uses: 100,
      current_uses: 42,
      expires_at: new Date(Date.now() + 5 * DAY).toISOString(),
    },
    {
      id: 2,
      code: "CHEIO",
      discount_percent: "5.00",
      max_uses: 10,
      current_uses: 10,
      expires_at: null,
    },
  ];
  mocked.get.mockImplementation(async (url: string) => {
    if (url.includes("/active/")) return { data: [promotions[1]] };
    if (url === "/admin/marketing/") return { data: promotions };
    if (url === "/admin/coupons/") return { data: coupons };
    if (url === "/search-products/") {
      return {
        data: [
          { id: 1, name: "Pizza", price: "5900.00", stock: 3, image: null },
          { id: 2, name: "Cacusso", price: "6500.00", stock: 3, image: null },
        ],
      };
    }
    return { data: [] };
  });
  mocked.post.mockResolvedValue({ data: {} });
  mocked.patch.mockResolvedValue({ data: {} });
});

describe("Promoções", () => {
  it("mostra em que pé está cada promoção", async () => {
    show();
    expect(await screen.findByText("1 ativa agora")).toBeInTheDocument();
    for (const text of ["Ativa", "Agendada", "Desativada", "Terminada"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(
      screen.queryByRole("button", { name: /ativar Acabada/i }),
    ).not.toBeInTheDocument();
  });

  it("desativa e volta a ativar", async () => {
    show();
    await screen.findByText("A decorrer");
    click("Desativar A decorrer");
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith(
        "/admin/marketing/2/deactivate/",
      ),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Ativar Desligada" }),
      ).toBeEnabled(),
    );
    click("Ativar Desligada");
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/admin/marketing/3/activate/"),
    );
  });

  it("junta e tira pratos da promoção", async () => {
    show();
    await screen.findByText("A decorrer");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Escolher pratos" })[0],
    );
    const drawer = await screen.findByRole("dialog", {
      name: "Escolher pratos",
    });
    const boxes = await within(drawer).findAllByRole("checkbox");
    expect(boxes[0]).toBeChecked();
    expect(
      screen.getByRole("button", { name: "Juntar pratos" }),
    ).toBeDisabled();
    fireEvent.click(boxes[0]);
    expect(screen.getByRole("button", { name: "Tirar 1 prato" })).toBeEnabled();
    fireEvent.click(boxes[1]);
    click("Guardar pratos");
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith(
        "/admin/marketing/2/add-products/",
        { products: [2] },
      ),
    );
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith(
        "/admin/marketing/2/remove-products/",
        { products: [1] },
      ),
    );
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith("1 prato na promoção"),
    );
  });

  it("não cria uma promoção que acaba antes de começar", async () => {
    show();
    await screen.findByText("A decorrer");
    click("Nova promoção");
    type("Título", "Reis");
    type("Desconto em %", "120");
    type("Começa", "2027-01-06");
    type("Acaba", "2027-01-03");
    click("Criar promoção");
    expect(
      screen.getByText("Tem de ser depois do início."),
    ).toBeInTheDocument();
    expect(screen.getByText("Escreve de 1 a 100.")).toBeInTheDocument();
    expect(
      screen.getByText("Faltam 3 coisas para a guardares."),
    ).toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled();
  });

  it("envia o SMS uma só vez e para o endereço certo", async () => {
    mocked.post.mockResolvedValue({ data: { sent: 42 } });
    show();
    await screen.findByText("A decorrer");
    click("Enviar SMS");
    const window = await screen.findByRole("dialog", { name: "Enviar SMS" });
    const send = within(window).getByRole("button", { name: "Enviar SMS" });
    fireEvent.click(send);
    expect(mocked.post).not.toHaveBeenCalled();
    type("Mensagem", "Temos saudades tuas!");
    fireEvent.click(send);
    fireEvent.click(send);
    await waitFor(() =>
      expect(panelToast.success).toHaveBeenCalledWith(
        "SMS enviado a 42 clientes",
      ),
    );
    expect(mocked.post).toHaveBeenCalledTimes(1);
    expect(mocked.post).toHaveBeenCalledWith(
      "/admin/send-massive-sms",
      { message: "Temos saudades tuas!", target: "inactive", days: 30 },
      expect.anything(),
    );
  });

  it("pede cuidado quando não sabe se o SMS seguiu", async () => {
    mocked.post.mockRejectedValue(new Error("timeout"));
    show();
    await screen.findByText("A decorrer");
    click("Enviar SMS");
    type("Mensagem", "Olá");
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Enviar SMS",
      }),
    );
    await waitFor(() =>
      expect(panelToast.error).toHaveBeenCalledWith(
        "Não sabemos se o SMS seguiu todo",
        expect.any(String),
      ),
    );
  });

  it("só mostra o SMS a quem o pode enviar", async () => {
    signIn("MARKETING");
    show();
    await screen.findByText("A decorrer");
    expect(
      screen.queryByRole("button", { name: "Enviar SMS" }),
    ).not.toBeInTheDocument();
  });

  it("convida a criar a primeira promoção", async () => {
    promotions = [];
    show();
    expect(
      await screen.findByText("Ainda não há promoções"),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Nova promoção" }),
    ).toHaveLength(1);
  });
});

describe("Cupões", () => {
  beforeEach(() => {
    search = "vista=cupoes";
  });

  it("separa os ativos dos esgotados", async () => {
    show();
    expect(await screen.findByText("1 cupão ativo")).toBeInTheDocument();
    expect(screen.getByText("Público")).toBeInTheDocument();
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    expect(screen.getByText("Sem prazo")).toBeInTheDocument();
  });

  it("cria um cupão em maiúsculas, sem limite nem prazo", async () => {
    show();
    await screen.findByText("BRASA10");
    click("Novo cupão");
    type("Código", "brasa 10");
    type("Desconto em %", "7,5");
    click("Criar cupão");
    expect(
      screen.getByText("Já tens um cupão com esse código."),
    ).toBeInTheDocument();
    type("Código", "verao");
    click("Criar cupão");
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/admin/coupons/create/", {
        code: "VERAO",
        discount_percent: 7.5,
        max_uses: 0,
        expires_at: null,
      }),
    );
  });

  it("mantém a hora do prazo quando a data não muda", async () => {
    show();
    await screen.findByText("BRASA10");
    click("Editar BRASA10");
    type("Usos máximos", "200");
    click("Guardar");
    await waitFor(() =>
      expect(mocked.patch).toHaveBeenCalledWith(
        "/admin/coupons/1/update/",
        expect.objectContaining({
          max_uses: 200,
          expires_at: coupons[0].expires_at,
        }),
      ),
    );
  });
});
