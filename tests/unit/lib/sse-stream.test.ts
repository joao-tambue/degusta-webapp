import {
  createSharedSseStream,
  SseStream,
  type EventSourceLike,
  type SseStreamOptions,
} from "@/lib/sse/sse-stream";

class FakeEventSource implements EventSourceLike {
  static instances: FakeEventSource[] = [];
  readyState = 0;
  onopen: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  closed = false;
  private listeners: Record<string, ((e: MessageEvent<string>) => void)[]> = {};

  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: (e: MessageEvent<string>) => void) {
    (this.listeners[type] ??= []).push(listener);
  }

  emit(type: string, data: string, lastEventId = "") {
    (this.listeners[type] ?? []).forEach((l) =>
      l({ data, lastEventId } as MessageEvent<string>),
    );
  }

  open() {
    this.readyState = 1;
    this.onopen?.({} as Event);
  }

  fail(readyState: number) {
    this.readyState = readyState;
    this.onerror?.({} as Event);
  }

  close() {
    this.closed = true;
    this.readyState = 2;
  }
}

const latest = () => FakeEventSource.instances[FakeEventSource.instances.length - 1];

function setup(overrides: Partial<SseStreamOptions> = {}) {
  const onEvent = jest.fn();
  const getTicket = jest.fn().mockResolvedValue({ ticket: "tk-1", expires_in: 600 });
  const stream = new SseStream({
    baseUrl: "https://api.test/api",
    channel: "admin_stats",
    events: ["new_order"],
    getTicket,
    onEvent,
    createEventSource: (url) => new FakeEventSource(url),
    ...overrides,
  });
  return { stream, onEvent, getTicket: (overrides.getTicket as jest.Mock) ?? getTicket };
}

// Deixa resolver as promessas pendentes (pedido de ticket).
const flush = () => Promise.resolve().then(() => Promise.resolve());

beforeEach(() => {
  jest.useFakeTimers();
  FakeEventSource.instances = [];
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("SseStream", () => {
  it("pede um ticket para o canal e abre o stream só com o ticket na URL", async () => {
    const { stream, getTicket } = setup();
    stream.start();
    await flush();

    expect(getTicket).toHaveBeenCalledWith("admin_stats");
    expect(latest().url).toBe("https://api.test/api/sse/admin/stats/?ticket=tk-1");
    expect(latest().url).not.toContain("token");
    stream.stop();
  });

  it("usa o caminho de notificações no canal notifications", async () => {
    const { stream } = setup({ channel: "notifications" });
    stream.start();
    await flush();

    expect(latest().url).toBe("https://api.test/api/sse/notifications/?ticket=tk-1");
    stream.stop();
  });

  it("entrega eventos nomeados já com JSON interpretado", async () => {
    const { stream, onEvent } = setup();
    stream.start();
    await flush();

    latest().emit("new_order", JSON.stringify({ order: { id: 1 } }), "41");

    expect(onEvent).toHaveBeenCalledWith("new_order", { order: { id: 1 } });
    stream.stop();
  });

  it("usa data.event como nome em mensagens sem nome (stats_updated)", async () => {
    const { stream, onEvent } = setup();
    stream.start();
    await flush();

    latest().emit("message", JSON.stringify({ event: "stats_updated" }));

    expect(onEvent).toHaveBeenCalledWith("stats_updated", { event: "stats_updated" });
    stream.stop();
  });

  it("ignora eventos com JSON inválido sem rebentar", async () => {
    const { stream, onEvent } = setup();
    stream.start();
    await flush();

    latest().emit("new_order", "{invalido");

    expect(onEvent).not.toHaveBeenCalled();
    stream.stop();
  });

  it("renova o ticket 30s antes de expirar e retoma com last_id", async () => {
    const getTicket = jest
      .fn()
      .mockResolvedValueOnce({ ticket: "tk-1", expires_in: 600 })
      .mockResolvedValueOnce({ ticket: "tk-2", expires_in: 600 });
    const { stream } = setup({ getTicket });
    stream.start();
    await flush();

    const first = latest();
    first.emit("new_order", "{}", "99");

    jest.advanceTimersByTime(569_000);
    expect(getTicket).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(1_000);
    await flush();

    expect(getTicket).toHaveBeenCalledTimes(2);
    expect(first.closed).toBe(true);
    expect(latest().url).toBe(
      "https://api.test/api/sse/admin/stats/?ticket=tk-2&last_id=99",
    );
    stream.stop();
  });

  it("deixa o browser reconectar sozinho enquanto a ligação está a reconectar", async () => {
    const { stream, getTicket } = setup();
    stream.start();
    await flush();

    latest().fail(0); // CONNECTING: o EventSource tenta de novo com o mesmo ticket
    jest.advanceTimersByTime(60_000);
    await flush();

    expect(getTicket).toHaveBeenCalledTimes(1);
    expect(FakeEventSource.instances).toHaveLength(1);
    expect(stream.getStatus()).toBe("reconnecting");
    stream.stop();
  });

  it("pede ticket novo com backoff quando o browser desiste", async () => {
    const { stream, getTicket } = setup();
    stream.start();
    await flush();

    latest().fail(2); // CLOSED
    jest.advanceTimersByTime(999);
    await flush();
    expect(getTicket).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(1);
    await flush();
    expect(getTicket).toHaveBeenCalledTimes(2);
    expect(FakeEventSource.instances).toHaveLength(2);
    stream.stop();
  });

  it("repete com backoff exponencial se o pedido de ticket falhar", async () => {
    const getTicket = jest
      .fn()
      .mockRejectedValueOnce(new Error("rede"))
      .mockRejectedValueOnce(new Error("rede"))
      .mockResolvedValue({ ticket: "tk", expires_in: 600 });
    const { stream } = setup({ getTicket });
    stream.start();
    await flush();

    jest.advanceTimersByTime(1_000);
    await flush();
    expect(getTicket).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(1_999);
    await flush();
    expect(getTicket).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(1);
    await flush();
    expect(getTicket).toHaveBeenCalledTimes(3);
    expect(FakeEventSource.instances).toHaveLength(1);
    stream.stop();
  });

  it.each([401, 403])("desiste quando o ticket é recusado com %s", async (status) => {
    const getTicket = jest.fn().mockRejectedValue({ response: { status } });
    const { stream } = setup({ getTicket });
    stream.start();
    await flush();

    jest.advanceTimersByTime(120_000);
    await flush();

    expect(getTicket).toHaveBeenCalledTimes(1);
    expect(stream.getStatus()).toBe("closed");
  });

  it("marca a ligação como aberta e repõe o backoff no onopen", async () => {
    const onStatusChange = jest.fn();
    const { stream } = setup({ onStatusChange });
    stream.start();
    await flush();

    latest().open();

    expect(onStatusChange).toHaveBeenLastCalledWith("open");
    stream.stop();
  });

  it("stop fecha o stream, cancela a renovação e ignora tickets em voo", async () => {
    let resolveTicket!: (t: { ticket: string; expires_in: number }) => void;
    const getTicket = jest.fn(
      () => new Promise<{ ticket: string; expires_in: number }>((r) => (resolveTicket = r)),
    );
    const { stream } = setup({ getTicket });
    stream.start();
    stream.stop();

    resolveTicket({ ticket: "tarde", expires_in: 600 });
    await flush();

    expect(FakeEventSource.instances).toHaveLength(0);
  });
});

describe("createSharedSseStream", () => {
  it("abre uma única ligação para vários subscritores e fecha com o último", async () => {
    const getTicket = jest.fn().mockResolvedValue({ ticket: "tk", expires_in: 600 });
    const shared = createSharedSseStream({
      baseUrl: "https://api.test/api",
      channel: "admin_stats",
      events: ["new_order"],
      getTicket,
      createEventSource: (url) => new FakeEventSource(url),
    });

    const a = jest.fn();
    const b = jest.fn();
    const offA = shared.subscribe(a);
    const offB = shared.subscribe(b);
    await flush();

    expect(FakeEventSource.instances).toHaveLength(1);
    latest().emit("new_order", JSON.stringify({ id: 1 }));
    expect(a).toHaveBeenCalledWith("new_order", { id: 1 });
    expect(b).toHaveBeenCalledWith("new_order", { id: 1 });

    offA();
    expect(latest().closed).toBe(false);

    offB();
    expect(latest().closed).toBe(true);
  });
});
