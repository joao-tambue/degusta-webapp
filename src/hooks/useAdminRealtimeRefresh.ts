"use client";

import { useEffect, useRef } from "react";
import type { SseChannel } from "@/lib/sse/sse-stream";
import { useSSE } from "./useSSE";

/** Eventos do canal admin_stats que tornam as estatísticas desatualizadas. */
export const STATS_CHANGING_EVENTS = [
  "new_order",
  "order_status_changed",
  "user_created",
  "stats_updated",
] as const;

/**
 * Chama `refresh` quando chega um evento que altera estatísticas.
 * Vários eventos seguidos geram um único refresh (debounce).
 */
export function useAdminRealtimeRefresh(
  refresh: (event: string) => void,
  {
    channel = "admin_stats",
    events = STATS_CHANGING_EVENTS,
    debounceMs = 1000,
  }: {
    channel?: SseChannel;
    events?: readonly string[];
    debounceMs?: number;
  } = {},
) {
  const refreshRef = useRef(refresh);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    refreshRef.current = refresh;
  });

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  useSSE({
    channel,
    events,
    onEvent: (event) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        refreshRef.current(event);
      }, debounceMs);
    },
  });
}
