"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { HOME_HREF, ORDERS_HREF } from "@/data/side-bar-data";
import {
  alertNewOrder,
  useOrderArea,
  usePushConnection,
} from "@/hooks/useAlerts";
import { useAdminRealtimeRefresh } from "@/hooks/useAdminRealtimeRefresh";
import { DISHES_KEY } from "@/hooks/useDishes";
import { useMeRefresh } from "@/hooks/useMeRefresh";
import { NOTICES_KEY, useDeliveryLog, useReadSync } from "@/hooks/useNotices";
import { ORDERS_KEY, patchOrder, saveOrder } from "@/hooks/useOrders";
import { useOrderSSE } from "@/hooks/useOrderSSE";
import type { Order } from "@/components/order/types/recent-order";
import { panelToast } from "@/lib/panel-toast";
import { fetchOrder } from "@/services/orders.service";
import { toastText } from "@/utils/orders";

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
  const router = useRouter();
  const pathname = usePathname();

  const reloadOrders = () =>
    void queryClient.invalidateQueries({ queryKey: ORDERS_KEY });

  useEffect(() => {
    const refresh = () => {
      void queryClient.invalidateQueries();
    };
    window.addEventListener("online", refresh);
    return () => window.removeEventListener("online", refresh);
  }, [queryClient]);

  useAdminRealtimeRefresh((event) => {
    for (const queryKey of STATS_QUERY_KEYS) {
      void queryClient.invalidateQueries({ queryKey });
    }
    if (event === "user_created") {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    }
  });

  useAdminRealtimeRefresh(
    () => void queryClient.invalidateQueries({ queryKey: DISHES_KEY }),
    {
      channel: "notifications",
      events: ["product_created", "product_updated"],
    },
  );

  useAdminRealtimeRefresh(
    () => void queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
    { channel: "notifications", events: ["notification_created"] },
  );

  useDeliveryLog();
  useReadSync();
  useMeRefresh();
  usePushConnection();
  const area = useOrderArea();

  const orderPage = (order: Order | null) =>
    order && area === ORDERS_HREF
      ? `${ORDERS_HREF}?pedido=${order.id}`
      : (area ?? HOME_HREF);

  function openOrder(order: Order | null) {
    const href = orderPage(order);
    if (order && area === ORDERS_HREF && pathname === ORDERS_HREF) {
      window.history.pushState(null, "", href);
    } else {
      router.push(href);
    }
  }

  useOrderSSE({
    onReady: reloadOrders,
    onCreate: (order) => {
      if (order?.items) saveOrder(queryClient, order);
      else reloadOrders();
      void queryClient.invalidateQueries({ queryKey: DISHES_KEY });
      if (!area) return;
      void alertNewOrder(order, orderPage(order));
      panelToast.order(
        "Pedido novo",
        order?.customer ? toastText(order) : undefined,
        () => openOrder(order),
      );
    },
    onUpdate: ({ orderId, status, order }) => {
      if (order) {
        saveOrder(queryClient, order);
        return;
      }
      if (status) {
        patchOrder(queryClient, orderId, { status: status as Order["status"] });
      }
      fetchOrder(orderId)
        .then((fresh) => saveOrder(queryClient, fresh))
        .catch(() => undefined);
    },
  });

  return null;
}
