import type { ReactElement } from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { NoticesDrawer } from "@/components/notices/NoticesDrawer";
import { NoticeButton } from "@/components/painel";
import { ProfileDrawer } from "@/components/profile/ProfileDrawer";
import { useNotices, useReadSync } from "@/hooks/useNotices";
import { api } from "@/lib/axions";
import { panelToast } from "@/lib/panel-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { useNoticeStore } from "@/store/useNoticeStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

const push = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/hooks/useIsDesktop", () => ({ useIsDesktop: () => true }));
jest.mock("@/hooks/useConnection", () => ({
  useConnection: () => ({ online: true, since: null }),
}));
jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));

const mocked = jest.mocked(api);
const refused = (status: number, data = {}) =>
  Object.assign(new Error(String(status)), { response: { status, data } });

let answers: Record<string, unknown>;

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
  useNoticeStore.setState({ noticedAt: {}, readBy: {} });
  useAuthStore.setState({
    accessToken: "x",
    user: {
      id: 1,
      name: "Carla Neto",
      email: "carla@degusta.ao",
      phone: "923456748",
      cargo: null,
      role: "ADMIN",
    } as never,
  });
  const created_at = new Date().toISOString();
  answers = {
    "/admin/orders/": [
      {
        id: 1045,
        status: "pending",
        total: "9800.00",
        created_at,
        customer: { id: 3, name: "Paulo Sebastião", phone: "923111222" },
        delivery_address: "Rua 12",
        items: [],
      },
    ],
    "/search-products/": [{ id: 7, name: "Arroz de marisco", stock: 3 }],
    "/my-notifications/": [
      {
        id: 9,
        title: "Nova avaliação",
        content: "Ana avaliou Pizza com 5 estrela(s).",
        is_read: false,
        created_at,
      },
    ],
  };
  mocked.get.mockImplementation(async (url: string) => {
    const answer = answers[url];
    if (answer instanceof Error) throw answer;
    return { data: answer ?? [] };
  });
  mocked.post.mockResolvedValue({ data: {} });
});

const now = Date.now();

const READ_URL = "/admin/notices/read/";

function Notices() {
  useReadSync();
  const list = useNotices(now);
  return (
    <>
      <NoticeButton count={list.unread} onOpen={() => undefined} />
      <NoticesDrawer open onClose={() => undefined} list={list} now={now} />
    </>
  );
}

const unread = () => screen.queryAllByLabelText("Por ler").length;

describe("Avisos", () => {
  it("junta pedidos, stock e avaliações e marca tudo como lido", async () => {
    show(<Notices />);
    expect(await screen.findByText("3 por ler")).toBeInTheDocument();
    expect(screen.getByText("Pedido novo, 1045")).toBeInTheDocument();
    expect(
      screen.getByText("Arroz de marisco quase a acabar"),
    ).toBeInTheDocument();

    click("Marcar lidos");
    expect(await screen.findByText("Nenhum por ler")).toBeInTheDocument();
    expect(mocked.post).toHaveBeenCalledWith("/mark-all-notifications-read/");
    expect(unread()).toBe(0);
  });

  it("abre o pedido e marca só esse aviso", async () => {
    show(<Notices />);
    await screen.findByText("3 por ler");
    click(/Pedido novo, 1045/);
    expect(push).toHaveBeenCalledWith("/dashboard/orders?pedido=1045");
    expect(await screen.findByText("2 por ler")).toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled();
  });

  it("mantém os avisos por ler quando o servidor recusa", async () => {
    show(<Notices />);
    await screen.findByText("3 por ler");
    mocked.post.mockRejectedValue(refused(500));
    click("Marcar lidos");
    await waitFor(() => expect(panelToast.error).toHaveBeenCalled());
    expect(unread()).toBe(3);
  });

  it("traz e guarda no servidor o que a pessoa já leu", async () => {
    answers[READ_URL] = { keys: ["pedido:1045"] };
    mocked.post.mockImplementation(async (_url, body) => ({
      data: { keys: ["pedido:1045", ...(body as { keys: string[] }).keys] },
    }));
    show(<Notices />);
    expect(await screen.findByText("2 por ler")).toBeInTheDocument();
    click(/Arroz de marisco quase a acabar/);
    expect(await screen.findByText("1 por ler")).toBeInTheDocument();
    await waitFor(() => expect(useNoticeStore.getState().readBy).toEqual({}));
    expect(mocked.post).toHaveBeenCalledTimes(1);
    expect(mocked.post).toHaveBeenCalledWith(READ_URL, {
      keys: ["stock:7:pouco"],
    });
    expect(screen.getByText("1 por ler")).toBeInTheDocument();
  });

  it("não perde o que foi lido quando o servidor falha a guardar", async () => {
    answers[READ_URL] = { keys: [] };
    mocked.post.mockRejectedValue(refused(500));
    show(<Notices />);
    await screen.findByText("3 por ler");
    click(/Pedido novo, 1045/);
    expect(await screen.findByText("2 por ler")).toBeInTheDocument();
    await waitFor(() => expect(mocked.post).toHaveBeenCalledTimes(1));
    expect(useNoticeStore.getState().readBy).toEqual({ "pedido:1045": [1] });
  });

  it("não mostra stock a quem não gere pratos", async () => {
    useAuthStore.setState({ user: { id: 2, role: "MARKETING" } as never });
    show(<Notices />);
    expect(await screen.findByText("2 por ler")).toBeInTheDocument();
    expect(screen.queryByText(/quase a acabar/)).not.toBeInTheDocument();
  });

  it("não leva às avaliações quem não tem acesso aos pratos", async () => {
    useAuthStore.setState({ user: { id: 2, role: "MARKETING" } as never });
    show(<Notices />);
    await screen.findByText("2 por ler");
    click(/Nova avaliação/);
    expect(push).not.toHaveBeenCalled();
  });

  it("diz quando ainda não há nada", async () => {
    answers = {};
    show(<Notices />);
    expect(await screen.findByText("Ainda sem avisos")).toBeInTheDocument();
  });
});

describe("Os meus dados", () => {
  const save = () => click("Guardar alterações");

  it("envia só o que mudou e atualiza o nome no painel", async () => {
    const onClose = jest.fn();
    mocked.patch.mockResolvedValue({
      data: {
        id: 1,
        name: "Carla Dias",
        email: "carla@degusta.ao",
        phone: "923456748",
        role: "ADMIN",
      },
    });
    show(<ProfileDrawer open onClose={onClose} />);
    expect(screen.getByText("Administração")).toBeInTheDocument();
    type("Nome completo", "Carla Dias");
    expect(screen.queryByLabelText("Senha atual")).not.toBeInTheDocument();
    type("Nova senha (opcional)", "teste-novo-1");
    save();
    expect(screen.getByText("Escreve a senha que usas agora.")).toBeVisible();
    expect(mocked.patch).not.toHaveBeenCalled();
    type("Senha atual", "teste-antigo-1");
    save();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocked.patch).toHaveBeenCalledWith("/auth/user/update/1/", {
      name: "Carla Dias",
      password: "teste-novo-1",
      current_password: "teste-antigo-1",
    });
    expect(useAuthStore.getState().user).toMatchObject({
      name: "Carla Dias",
      role: "ADMIN",
    });
  });

  it("fecha sem pedir nada quando não há mudanças", () => {
    const onClose = jest.fn();
    show(<ProfileDrawer open onClose={onClose} />);
    save();
    expect(onClose).toHaveBeenCalled();
    expect(mocked.patch).not.toHaveBeenCalled();
  });

  it("explica quando a senha atual não está certa", async () => {
    show(<ProfileDrawer open onClose={() => undefined} />);
    type("Nova senha (opcional)", "teste-novo-1");
    type("Senha atual", "errada");
    mocked.patch.mockRejectedValue(refused(400, { current_password: "x" }));
    save();
    expect(
      await screen.findByText("Esta não é a tua senha atual."),
    ).toBeInTheDocument();
    mocked.patch.mockRejectedValue(refused(429));
    save();
    expect(
      await screen.findByText("Demasiadas tentativas. Tenta mais tarde."),
    ).toBeInTheDocument();
    expect(panelToast.error).not.toHaveBeenCalled();
  });

  it("explica o que falta e o que o servidor recusou", async () => {
    show(<ProfileDrawer open onClose={() => undefined} />);
    const form = within(screen.getByRole("dialog"));
    type("Número de telefone", "923");
    type("Nova senha (opcional)", "123");
    save();
    expect(form.getByText("O número tem 9 algarismos.")).toBeInTheDocument();
    expect(form.getByText("Usa pelo menos 8 caracteres.")).toBeInTheDocument();
    expect(mocked.patch).not.toHaveBeenCalled();

    mocked.patch.mockRejectedValue(refused(400, { phone: ["existe"] }));
    type("Número de telefone", "923000009");
    type("Nova senha (opcional)", "");
    save();
    expect(
      await form.findByText("Já há uma conta com este número."),
    ).toBeInTheDocument();
    expect(panelToast.error).not.toHaveBeenCalled();
  });
});
