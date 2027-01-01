import { readFileSync } from "node:fs";
import { join } from "node:path";

type Handler = (event: Record<string, unknown>) => void;

const source = readFileSync(join(process.cwd(), "public/avisos-sw.js"), "utf8");

function startWorker(panels: object[]) {
  const handlers: Record<string, Handler> = {};
  const showNotification = jest.fn().mockResolvedValue(undefined);
  const openWindow = jest.fn().mockResolvedValue(undefined);
  const self = {
    clients: { matchAll: async () => panels, openWindow, claim: jest.fn() },
    registration: { showNotification },
    skipWaiting: jest.fn(),
    addEventListener: (name: string, handler: Handler) => {
      handlers[name] = handler;
    },
  };
  new Function("self", source)(self);

  const fire = async (name: string, event: Record<string, unknown>) => {
    let work: unknown;
    handlers[name]({ ...event, waitUntil: (job: unknown) => (work = job) });
    await work;
  };
  return {
    showNotification,
    openWindow,
    receive: (message: unknown) =>
      fire("push", { data: { json: () => message } }),
    click: (url: string) =>
      fire("notificationclick", {
        notification: { close: jest.fn(), data: { url } },
      }),
  };
}

const message = (screen: string) => ({
  notification: { title: "Pedido novo", body: "Pedido 1045, 13.000 Kz" },
  data: { type: "new_order", order_id: "1045", screen },
});

describe("avisos com o painel fechado", () => {
  it.each([
    ["orders", "/dashboard/orders?pedido=1045"],
    ["kitchen", "/dashboard/tickets"],
  ])("mostra o pedido novo (%s)", async (screen, url) => {
    const worker = startWorker([]);
    await worker.receive(message(screen));
    expect(worker.showNotification).toHaveBeenCalledWith(
      "Pedido novo",
      expect.objectContaining({
        body: "Pedido 1045, 13.000 Kz",
        tag: "pedido:1045",
        data: { url },
      }),
    );
  });

  it("fica calado com o painel à vista", async () => {
    const worker = startWorker([{ visibilityState: "visible" }]);
    await worker.receive(message("orders"));
    expect(worker.showNotification).not.toHaveBeenCalled();
  });

  it("abre o painel, ou usa o que já está aberto", async () => {
    const closed = startWorker([]);
    await closed.click("/dashboard/tickets");
    expect(closed.openWindow).toHaveBeenCalledWith("/dashboard/tickets");

    const panel = {
      url: "https://degusta-admin.vercel.app/dashboard/orders",
      focus: jest.fn(),
      postMessage: jest.fn(),
    };
    const open = startWorker([panel]);
    await open.click("/dashboard/tickets");
    expect(panel.focus).toHaveBeenCalled();
    expect(panel.postMessage).toHaveBeenCalledWith({
      type: "degusta:abrir",
      url: "/dashboard/tickets",
    });
    expect(open.openWindow).not.toHaveBeenCalled();
  });
});
