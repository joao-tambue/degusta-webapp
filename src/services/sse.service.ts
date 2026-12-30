import { api } from "@/lib/axions";
import { BASE_URL } from "@/constants/api";
import {
  createSharedSseStream,
  type SseChannel,
  type SseTicket,
} from "@/lib/sse/sse-stream";

/**
 * Troca o JWT (enviado no header pelo interceptor do axios) por um ticket SSE.
 * O ticket dura `expires_in` segundos: trate-o como credencial e não o registe.
 */
export async function createSseTicket(channel: SseChannel): Promise<SseTicket> {
  const { data } = await api.post<SseTicket>("/sse/tickets/", { channel });
  return data;
}

export const ADMIN_STATS_EVENTS = [
  "new_order",
  "order_status_changed",
  "user_created",
  "stats_updated",
  "product_created",
] as const;

export const NOTIFICATION_EVENTS = [
  "order_created",
  "order_updated",
  "notification_created",
  "product_created",
  "product_updated",
] as const;

export const sseStreams: Record<SseChannel, ReturnType<typeof createSharedSseStream>> = {
  admin_stats: createSharedSseStream({
    baseUrl: BASE_URL,
    channel: "admin_stats",
    events: ADMIN_STATS_EVENTS,
    getTicket: createSseTicket,
  }),
  notifications: createSharedSseStream({
    baseUrl: BASE_URL,
    channel: "notifications",
    events: NOTIFICATION_EVENTS,
    getTicket: createSseTicket,
  }),
};
