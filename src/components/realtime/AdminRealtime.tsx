"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useAdminRealtimeRefresh } from "@/hooks/useAdminRealtimeRefresh";
import { useSSE } from "@/hooks/useSSE";
import { notify } from "@/lib/notification";

// Caches do React Query alimentados por dados que os eventos alteram.
const STATS_QUERY_KEYS = [
  ["admin-stats"],
  ["admin-stats-cards"],
  ["admin-sources"],
  ["tickets"],
] as const;

/**
 * Mantém o painel atualizado em tempo real enquanto o utilizador está na área
 * privada. Não renderiza nada.
 */
export function AdminRealtime() {
  const queryClient = useQueryClient();

  useAdminRealtimeRefresh((event) => {
    for (const queryKey of STATS_QUERY_KEYS) {
      void queryClient.invalidateQueries({ queryKey });
    }
    if (event === "user_created") {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    }
  });

  useSSE({
    channel: "admin_stats",
    events: ["new_order"],
    onEvent: (_event, data) => {
      const payload = (data ?? {}) as { order?: { id?: unknown }; order_id?: unknown };
      const id = payload.order?.id ?? payload.order_id;
      notify.info(id !== undefined ? `Novo pedido #${String(id)}` : "Novo pedido recebido");
    },
  });

  return null;
}
