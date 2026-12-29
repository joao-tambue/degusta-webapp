"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchOrders,
  advanceOrder,
  rejectOrder,
} from "@/services/orders.service";
import { Order, OrderStatus } from "@/components/order/types/recent-order";
import { useOrderSSE } from "./useOrderSSE";
import { notify } from "@/lib/notification";

type UseRecentOrdersResult = {
  orders: Order[];
  loading: boolean;
  forbidden: boolean;
  onAdvance: (orderId: string | number) => Promise<void>;
  onReject: (orderId: string | number) => Promise<void>;
};

// O SSE pode enviar o id como número e a API REST como string (ou vice-versa).
function sameId(a: string | number, b: string | number): boolean {
  return String(a) === String(b);
}

function toTimestamp(date?: string | number): number {
  if (!date) return 0;
  return new Date(date).getTime();
}


export function useRecentOrders(limit = 5): UseRecentOrdersResult {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();

      const sortedOrders = data
        .slice()
        .sort((a, b) => {
          const dateA = a.created_at
            ? new Date(a.created_at).getTime()
            : 0;
          const dateB = b.created_at
            ? new Date(b.created_at).getTime()
            : 0;
          return dateB - dateA;
        })
        .slice(0, limit);

      setOrders(sortedOrders);
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } };
      if (err?.response?.status === 403) {
        setForbidden(true);
      } else {
        console.error("Erro ao carregar pedidos:", error);
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  async function onAdvance(orderId: string | number) {
    const delivering =
      orders.find((o) => sameId(o.id, orderId))?.status === OrderStatus.OnTheWay;
    const toastId = notify.loading(
      delivering ? "A marcar como entregue..." : "A aceitar pedido...",
    );

    try {
      const updatedOrder = await advanceOrder(orderId);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? updatedOrder : order
        )
      );

      notify.success(
        delivering ? "Pedido entregue com sucesso!" : "Pedido aceite com sucesso!",
        { id: toastId },
      );
    } catch (error) {
      notify.error(
        delivering ? "Erro ao marcar como entregue" : "Erro ao aceitar pedido",
        { id: toastId },
      );
      console.error("Erro ao avançar pedido:", error);
    }
  }

  async function onReject(orderId: string | number) {
    const toastId = notify.loading("A rejeitar pedido...");

    try {
      const updatedOrder = await rejectOrder(orderId);

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? updatedOrder : order
        )
      );
      notify.success("Pedido rejeitado", { id: toastId });
    } catch (error) {
      notify.error("Erro ao rejeitar pedido", { id: toastId });
      console.error("Erro ao rejeitar pedido:", error);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useOrderSSE({
    // pedidos feitos antes de o stream abrir não chegam por evento
    onReady: () => void loadOrders(),

    onCreate: (newOrder) => {
      // Payload sem o pedido completo: recarregar é mais seguro do que inventar campos.
      if (!newOrder) {
        void loadOrders();
        return;
      }

      setOrders((prev) => {
        const withoutDuplicate = prev.filter((o) => !sameId(o.id, newOrder.id));

        return [newOrder, ...withoutDuplicate]
          .sort((a, b) => toTimestamp(b.created_at) - toTimestamp(a.created_at))
          .slice(0, limit);
      });
    },

    onUpdate: ({ orderId, status, order }) => {
      setOrders((prev) =>
        prev.map((o) => {
          if (!sameId(o.id, orderId)) return o;
          if (order) return { ...o, ...order };
          return status ? { ...o, status: status as Order["status"] } : o;
        })
      );
    },
  });

  return {
    orders,
    loading,
    forbidden,
    onAdvance,
    onReject,
  };
}
