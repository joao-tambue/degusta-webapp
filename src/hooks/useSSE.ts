"use client";

import { useEffect, useRef } from "react";
import type { SseChannel } from "@/lib/sse/sse-stream";
import { sseStreams } from "@/services/sse.service";
import { selectIsAuthenticated, useAuthStore } from "@/store/useAuthStore";

type SSEOptions = {
  channel: SseChannel;
  /** Filtra os eventos entregues; vazio entrega todos. */
  events?: readonly string[];
  onEvent: (event: string, data: unknown) => void;
  enabled?: boolean;
};

/**
 * Subscreve um canal SSE. Todos os componentes no mesmo canal partilham uma
 * única ligação. O handler mais recente é sempre usado, por isso não é preciso
 * memoizá-lo e mudá-lo não reabre a ligação. Só liga com sessão iniciada e
 * desliga ao terminar sessão.
 */
export function useSSE({ channel, events, onEvent, enabled = true }: SSEOptions) {
  const handlerRef = useRef(onEvent);
  const eventsRef = useRef(events);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const active = enabled && isAuthenticated;

  useEffect(() => {
    handlerRef.current = onEvent;
    eventsRef.current = events;
  });

  useEffect(() => {
    if (!active) return;

    return sseStreams[channel].subscribe((event, data) => {
      const filter = eventsRef.current;
      if (filter && filter.length > 0 && !filter.includes(event)) return;
      handlerRef.current(event, data);
    });
  }, [channel, active]);
}
