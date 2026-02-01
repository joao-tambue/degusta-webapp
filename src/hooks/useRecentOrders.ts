"use client";

import { useEffect, useState } from "react";
import { fetchOrders } from "@/services/orders.service";
import { Order } from "@/types/recent-order";

type UseRecentOrdersResult = {
  orders: Order[];
  loading: boolean;
};

export function useRecentOrders(limit = 5): UseRecentOrdersResult {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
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
      } catch (error) {
        console.error("Erro ao carregar pedidos:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [limit]);

  return { orders, loading };
}
