/**
 * Cliente SSE que segue docs/FRONTEND_SSE.md:
 *  1. troca o JWT por um ticket temporário (POST /sse/tickets/), nunca põe o JWT na URL;
 *  2. abre o stream com ?ticket=...;
 *  3. renova o ticket antes de expirar, fechando o stream antigo e retomando com ?last_id=...;
 *  4. se o browser desistir de reconectar (ticket inválido/expirado), pede um ticket novo com backoff.
 *
 * Não depende de React para poder ser testado e partilhado entre hooks.
 */

export type SseChannel = "notifications" | "admin_stats";

export const SSE_PATHS: Record<SseChannel, string> = {
  notifications: "/sse/notifications/",
  admin_stats: "/sse/admin/stats/",
};

export interface SseTicket {
  ticket: string;
  expires_in: number;
}

export type SseStatus = "idle" | "connecting" | "open" | "reconnecting" | "closed";

/** Subconjunto do EventSource do browser que usamos. */
export interface EventSourceLike {
  readyState: number;
  onopen: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void;
  close(): void;
}

export interface SseStreamOptions {
  baseUrl: string;
  channel: SseChannel;
  /** Eventos nomeados a ouvir; "message" (eventos sem nome) é sempre ouvido. */
  events: readonly string[];
  getTicket: (channel: SseChannel) => Promise<SseTicket>;
  onEvent: (event: string, data: unknown) => void;
  onStatusChange?: (status: SseStatus) => void;
  createEventSource?: (url: string) => EventSourceLike;
  /** Segundos antes da expiração em que o ticket é renovado. */
  renewBeforeSeconds?: number;
  maxBackoffMs?: number;
}

const EVENT_SOURCE_CLOSED = 2;

export const SSE_READY_EVENT = "ready";

/** Eventos sem nome SSE podem trazer o tipo em data.event (ex.: stats_updated). */
function resolveEventName(name: string, data: unknown): string {
  if (name !== "message") return name;
  const typed = data as { event?: unknown } | null;
  return typeof typed?.event === "string" && typed.event ? typed.event : name;
}

function httpStatusOf(error: unknown): number | undefined {
  const err = error as { response?: { status?: number }; status?: number };
  return err?.response?.status ?? err?.status;
}

export class SseStream {
  private source: EventSourceLike | null = null;
  private renewalTimer: ReturnType<typeof setTimeout> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private lastEventId = "";
  private attempts = 0;
  private running = false;
  /** Incrementa a cada ligação para descartar respostas de tickets antigos. */
  private generation = 0;
  private status: SseStatus = "idle";

  constructor(private readonly options: SseStreamOptions) {}

  getStatus() {
    return this.status;
  }

  start() {
    if (this.running) return;
    this.running = true;
    void this.connect();
  }

  stop() {
    this.running = false;
    this.generation++;
    this.clearTimers();
    this.closeSource();
    this.setStatus("closed");
  }

  private async connect() {
    const generation = ++this.generation;
    this.clearTimers();
    this.closeSource();
    this.setStatus(this.attempts === 0 ? "connecting" : "reconnecting");

    let ticket: SseTicket;
    try {
      ticket = await this.options.getTicket(this.options.channel);
    } catch (error) {
      if (!this.isCurrent(generation)) return;
      const status = httpStatusOf(error);
      // Sem sessão ou sem permissão (ex.: não é staff): repetir não resolve.
      if (status === 401 || status === 403) {
        console.warn(`[SSE] Sem acesso ao canal ${this.options.channel} (${status}).`);
        this.stop();
        return;
      }
      this.scheduleRetry();
      return;
    }

    if (!this.isCurrent(generation)) return;
    this.open(ticket, generation);
  }

  private open(ticket: SseTicket, generation: number) {
    const { baseUrl, channel, events } = this.options;
    const url = new URL(`${baseUrl}${SSE_PATHS[channel]}`);
    url.searchParams.set("ticket", ticket.ticket);
    if (this.lastEventId) url.searchParams.set("last_id", this.lastEventId);

    const create =
      this.options.createEventSource ?? ((u: string) => new EventSource(u) as EventSourceLike);
    const source = create(url.toString());
    this.source = source;

    source.onopen = () => {
      if (!this.isCurrent(generation)) return;
      this.attempts = 0;
      this.setStatus("open");
    };

    source.onerror = () => {
      if (!this.isCurrent(generation)) return;
      if (source.readyState === EVENT_SOURCE_CLOSED) {
        // O browser desistiu (ex.: ticket rejeitado). Precisamos de um ticket novo.
        this.scheduleRetry();
      } else {
        // O browser reconecta sozinho com o mesmo ticket e envia Last-Event-ID.
        this.setStatus("reconnecting");
      }
    };

    for (const name of ["message", SSE_READY_EVENT, ...events]) {
      source.addEventListener(name, (event) => {
        if (!this.isCurrent(generation)) return;
        if (event.lastEventId) this.lastEventId = event.lastEventId;

        let data: unknown;
        try {
          data = JSON.parse(event.data);
        } catch {
          console.warn(`[SSE] Evento "${name}" com JSON inválido ignorado.`);
          return;
        }
        this.options.onEvent(resolveEventName(name, data), data);
      });
    }

    const renewBefore = this.options.renewBeforeSeconds ?? 30;
    const renewInMs = Math.max(1, ticket.expires_in - renewBefore) * 1000;
    this.renewalTimer = setTimeout(() => {
      if (this.isCurrent(generation)) void this.connect();
    }, renewInMs);
  }

  private scheduleRetry() {
    this.clearTimers();
    this.closeSource();
    this.setStatus("reconnecting");

    const maxBackoff = this.options.maxBackoffMs ?? 30_000;
    const delay = Math.min(maxBackoff, 1000 * 2 ** this.attempts);
    this.attempts++;

    this.retryTimer = setTimeout(() => {
      if (this.running) void this.connect();
    }, delay);
  }

  private isCurrent(generation: number) {
    return this.running && generation === this.generation;
  }

  private closeSource() {
    if (!this.source) return;
    this.source.onopen = null;
    this.source.onerror = null;
    this.source.close();
    this.source = null;
  }

  private clearTimers() {
    if (this.renewalTimer) clearTimeout(this.renewalTimer);
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.renewalTimer = null;
    this.retryTimer = null;
  }

  private setStatus(status: SseStatus) {
    if (this.status === status) return;
    this.status = status;
    this.options.onStatusChange?.(status);
  }
}

export type SseListener = (event: string, data: unknown) => void;

/**
 * Uma ligação por canal, partilhada por todos os componentes que a usam.
 * Abre com o primeiro subscritor e fecha quando o último sai.
 */
export function createSharedSseStream(options: Omit<SseStreamOptions, "onEvent">) {
  const listeners = new Set<SseListener>();
  let stream: SseStream | null = null;

  return {
    subscribe(listener: SseListener) {
      listeners.add(listener);
      if (!stream) {
        stream = new SseStream({
          ...options,
          onEvent: (event, data) => {
            listeners.forEach((fn) => fn(event, data));
          },
        });
        stream.start();
      }

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && stream) {
          stream.stop();
          stream = null;
        }
      };
    },
  };
}
