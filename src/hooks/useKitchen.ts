"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import { panelToast } from "@/lib/panel-toast";
import { ticketsService, type Ticket } from "@/services/tickets.service";
import { useAuthStore } from "@/store/useAuthStore";
import { errorDetail, httpStatus } from "@/utils/http";
import {
  slipsFromOrders,
  slipsFromTickets,
  type KitchenSlip,
} from "@/utils/kitchen";
import { can } from "@/utils/permissions/rbac";
import { ORDERS_KEY, useOrders } from "./useOrders";
import { useTickets } from "./useTickets";

export function useKitchenSlips() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "TICKETS"),
  );
  const orders = useOrders();
  const onlyTickets = orders.forbidden;
  const tickets = useTickets(allowed && onlyTickets);

  const slips = useMemo(
    () =>
      onlyTickets
        ? slipsFromTickets(Array.isArray(tickets.data) ? tickets.data : [])
        : slipsFromOrders(orders.orders),
    [onlyTickets, tickets.data, orders.orders],
  );

  return {
    slips: allowed ? slips : [],
    forbidden: !allowed || (onlyTickets && httpStatus(tickets.error) === 403),
    loading: onlyTickets ? tickets.isPending : orders.loading,
    failed: onlyTickets ? tickets.isError && !tickets.data : orders.failed,
    connection: orders.connection,
    refreshing: onlyTickets ? tickets.isFetching : orders.refreshing,
    refresh: () => {
      if (onlyTickets) void tickets.refetch();
      else orders.refresh();
    },
  };
}

export function useMarkPrinted() {
  const queryClient = useQueryClient();
  const [busyIds, setBusyIds] = useState<number[]>([]);

  async function markPrinted({ id }: KitchenSlip) {
    setBusyIds((ids) => [...ids, id]);
    try {
      await ticketsService.markPrinted(id);
      queryClient.setQueryData<Order[]>(ORDERS_KEY, (orders) =>
        orders?.map((order) =>
          order.ticket?.id === id
            ? { ...order, ticket: { ...order.ticket, printed: true } }
            : order,
        ),
      );
      queryClient.setQueryData<Ticket[]>(["tickets"], (tickets) =>
        tickets?.map((ticket) =>
          ticket.id === id ? { ...ticket, printed: true } : ticket,
        ),
      );
      panelToast.success(`Talão ${id} marcado como impresso`);
    } catch (error) {
      panelToast.error(
        "Não deu para marcar o talão",
        errorDetail(error, "Tenta outra vez."),
      );
    } finally {
      setBusyIds((ids) => ids.filter((item) => item !== id));
    }
  }

  return { markPrinted, isBusy: ({ id }: KitchenSlip) => busyIds.includes(id) };
}
