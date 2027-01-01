import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { AlertInvite } from "@/components/notices/AlertInvite";
import { AlertSettings } from "@/components/notices/AlertSettings";
import { AdminRealtime } from "@/components/realtime/AdminRealtime";
import { useOrderSSE } from "@/hooks/useOrderSSE";
import { api } from "@/lib/axions";
import { playOrderSound } from "@/lib/order-sound";
import { panelToast } from "@/lib/panel-toast";
import { useAlertStore } from "@/store/useAlertStore";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

const push = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/dashboard",
}));
jest.mock("@/hooks/useOrderSSE", () => ({ useOrderSSE: jest.fn() }));
jest.mock("@/hooks/useAdminRealtimeRefresh", () => ({
  useAdminRealtimeRefresh: jest.fn(),
}));
jest.mock("@/lib/order-sound", () => ({
  playOrderSound: jest.fn().mockResolvedValue(true),
}));
jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));
jest.mock("@/lib/panel-toast", () => ({
  panelToast: { success: jest.fn(), error: jest.fn(), order: jest.fn() },
}));

const showNotification = jest.fn();
const unsubscribe = jest.fn();
const requestPermission = jest.fn();
const worker = {
  showNotification,
  pushManager: { getSubscription: async () => ({ unsubscribe }) },
};
const channel = new EventTarget();

const order = {
  id: 1045,
  status: "pending",
  total: "13000.00",
  created_at: new Date().toISOString(),
  customer: { id: 3, name: "Paulo Sebastião", phone: "923111222" },
  items: [],
};

let allowed: string[];

const signIn = (...permissions: string[]) => {
  allowed = permissions;
  useAuthStore.setState({
    accessToken: "x",
    user: { id: 1, name: "Carla", role: "EQUIPA", permissions } as never,
  });
};

const setPermission = (permission: NotificationPermission) =>
  Object.defineProperty(window, "Notification", {
    configurable: true,
    value: { permission, requestPermission },
  });

const setHidden = (hidden: boolean) =>
  Object.defineProperty(document, "hidden", {
    configurable: true,
    value: hidden,
  });

const show = (view: React.ReactElement) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      {view}
    </QueryClientProvider>,
  );

async function receiveOrder() {
  show(<AdminRealtime />);
  await waitFor(() => expect(api.get).toHaveBeenCalledWith("/auth/me/", expect.anything()));
  await act(async () => undefined);
  const { onCreate } = jest.mocked(useOrderSSE).mock.lastCall![0];
  await act(async () => onCreate(order as never));
}

beforeEach(() => {
  jest.mocked(playOrderSound).mockResolvedValue(true);
  useAlertStore.setState({ sound: true, notices: false, asked: false });
  setPermission("default");
  setHidden(false);
  signIn("view_orders", "view_tickets");
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: Object.assign(channel, {
      register: jest.fn().mockResolvedValue(worker),
      ready: Promise.resolve(worker),
      getRegistration: async () => worker,
    }),
  });
  jest.mocked(api.get).mockImplementation(async (url) => {
    if (url === "/auth/me/")
      return {
        data: { id: 1, name: "Carla", role: "EQUIPA", permissions: allowed },
      };
    const needed = url === "/admin/orders/" ? "view_orders" : "view_tickets";
    if (/orders|tickets/.test(url) && !allowed.includes(needed))
      throw { response: { status: 403 } };
    return { data: [] };
  });
});

describe("avisos de pedidos novos", () => {
  it("toca e mostra o aviso dentro do painel", async () => {
    await receiveOrder();
    expect(playOrderSound).toHaveBeenCalledTimes(1);
    expect(panelToast.order).toHaveBeenCalledTimes(1);
    expect(showNotification).not.toHaveBeenCalled();

    jest.mocked(panelToast.order).mock.calls[0][2]();
    expect(push).toHaveBeenCalledWith("/dashboard/orders?pedido=1045");
  });

  it("mostra também no ecrã quando o painel está escondido", async () => {
    setPermission("granted");
    setHidden(true);
    useAlertStore.setState({ notices: true });
    await receiveOrder();
    expect(showNotification).toHaveBeenCalledWith(
      "Pedido novo",
      expect.objectContaining({
        body: "Pedido 1045, 13.000 Kz",
        tag: "pedido:1045",
        silent: true,
        data: { url: "/dashboard/orders?pedido=1045" },
      }),
    );
  });

  it("não toca com o som desligado", async () => {
    useAlertStore.setState({ sound: false });
    await receiveOrder();
    expect(playOrderSound).not.toHaveBeenCalled();
    expect(panelToast.order).toHaveBeenCalledTimes(1);
  });

  it("leva a cozinha aos talões", async () => {
    signIn("view_tickets");
    await receiveOrder();
    jest.mocked(panelToast.order).mock.calls[0][2]();
    expect(push).toHaveBeenCalledWith("/dashboard/tickets");
  });

  it("não avisa quem não pode ver pedidos", async () => {
    signIn("manage_marketing");
    await receiveOrder();
    expect(playOrderSound).not.toHaveBeenCalled();
    expect(panelToast.order).not.toHaveBeenCalled();
  });

  it("abre a página do aviso em que se carregou", async () => {
    show(<AdminRealtime />);
    await act(async () => undefined);
    act(() => {
      channel.dispatchEvent(
        new MessageEvent("message", {
          data: { type: "degusta:abrir", url: "/dashboard/orders?pedido=7" },
        }),
      );
    });
    expect(push).toHaveBeenCalledWith("/dashboard/orders?pedido=7");
  });

  it("deixa de receber avisos ao sair da conta", async () => {
    show(<AdminRealtime />);
    await act(async () => undefined);
    await act(async () => useAuthStore.getState().logout());
    await waitFor(() => expect(unsubscribe).toHaveBeenCalledTimes(1));
  });
});

describe("ligar os avisos", () => {
  it("convida uma vez e liga depois da autorização", async () => {
    requestPermission.mockImplementation(async () => {
      setPermission("granted");
      return "granted";
    });
    show(<AlertInvite />);
    fireEvent.click(await screen.findByRole("button", { name: "Ativar avisos" }));
    await waitFor(() => expect(useAlertStore.getState().notices).toBe(true));
    expect(screen.queryByText("Não percas nenhum pedido")).toBeNull();
  });

  it("não volta a convidar depois de Agora não", async () => {
    show(<AlertInvite />);
    fireEvent.click(await screen.findByRole("button", { name: "Agora não" }));
    expect(screen.queryByText("Não percas nenhum pedido")).toBeNull();
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it("explica quando o browser bloqueia", async () => {
    requestPermission.mockResolvedValue("denied");
    show(<AlertSettings />);
    fireEvent.click(screen.getByRole("switch", { name: "Avisos no ecrã" }));
    await waitFor(() => expect(panelToast.error).toHaveBeenCalled());
    expect(useAlertStore.getState().notices).toBe(false);
  });

  it("dá o som a ouvir ao ligar", async () => {
    useAlertStore.setState({ sound: false });
    show(<AlertSettings />);
    fireEvent.click(
      screen.getByRole("switch", { name: "Som nos pedidos novos" }),
    );
    expect(playOrderSound).toHaveBeenCalledTimes(1);
    expect(useAlertStore.getState().sound).toBe(true);
  });
});
