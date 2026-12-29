"use client";

import { Order } from "@/components/order/types/recent-order";
import { SSE_READY_EVENT } from "@/lib/sse/sse-stream";
import { useSSE } from "./useSSE";

export type OrderStatusChange = {
  orderId: string | number;
  status?: string;
  /** Pedido completo, quando o backend o envia. */
  order?: Order;
};

type Props = {
  /** Recebe o pedido completo, ou `null` se o payload não o trouxer (deve recarregar). */
  onCreate: (order: Order | null) => void;
  onUpdate: (change: OrderStatusChange) => void;
  onReady?: () => void;
};

type RawOrderEvent = {
  order?: Partial<Order>;
  order_id?: string | number;
  id?: string | number;
  status?: string;
};

function extractOrder(data: RawOrderEvent): Order | null {
  const candidate = data.order ?? data;
  return candidate && candidate.id !== undefined && candidate.id !== null
    ? (candidate as Order)
    : null;
}

const ORDER_EVENTS = ["new_order", "order_status_changed", SSE_READY_EVENT] as const;

/** Pedidos em tempo real no canal admin_stats (exige is_staff). */
export function useOrderSSE({ onCreate, onUpdate, onReady }: Props) {
  useSSE({
    channel: "admin_stats",
    events: ORDER_EVENTS,
    onEvent: (event, payload) => {
      const data = (payload ?? {}) as RawOrderEvent;

      if (event === SSE_READY_EVENT) {
        onReady?.();
        return;
      }

      if (event === "new_order") {
        onCreate(extractOrder(data));
        return;
      }

      const order = data.order && data.order.id !== undefined ? (data.order as Order) : undefined;
      const orderId = data.order_id ?? order?.id ?? data.id;
      if (orderId === undefined || orderId === null) return;

      onUpdate({ orderId, status: data.status ?? order?.status, order });
    },
  });
}
