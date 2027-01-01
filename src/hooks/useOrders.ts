"use client";

import { useQuery, type QueryClient } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import { fetchOrders } from "@/services/orders.service";
import { httpStatus, isRefused } from "@/utils/http";
import { useCan } from "./useCan";
import { useConnection } from "./useConnection";

export const ORDERS_KEY = ["orders"] as const;

const NO_ORDERS: Order[] = [];

const sameId = (a: Order["id"], b: Order["id"]) => String(a) === String(b);

const newestFirst = (orders: Order[]): Order[] =>
  [...orders].sort(
    (a, b) =>
      new Date(b.created_at ?? 0).getTime() -
      new Date(a.created_at ?? 0).getTime(),
  );

export function saveOrder(client: QueryClient, order: Order) {
  client.setQueryData<Order[]>(ORDERS_KEY, (orders) => {
    if (!orders) return orders;
    const known = orders.find(({ id }) => sameId(id, order.id));
    return known
      ? orders.map((item) => (item === known ? { ...item, ...order } : item))
      : newestFirst([order, ...orders]);
  });
}

export function patchOrder(
  client: QueryClient,
  id: Order["id"],
  change: Partial<Order>,
) {
  client.setQueryData<Order[]>(ORDERS_KEY, (orders) =>
    orders?.map((order) =>
      sameId(order.id, id) ? { ...order, ...change } : order,
    ),
  );
}

export function useOrders() {
  const allowed = useCan("ORDERS");
  const query = useQuery({
    queryKey: ORDERS_KEY,
    queryFn: async () => newestFirst(await fetchOrders()),
    enabled: ({ state }) => allowed && !isRefused(state.error),
    retry: (count, error) => count < 2 && !isRefused(error),
    refetchInterval: ({ state }) =>
      state.status === "error" && !isRefused(state.error) ? 15_000 : false,
  });
  const forbidden = !allowed || isRefused(query.error);
  const unreachable =
    allowed && query.isError && httpStatus(query.error) === undefined;

  return {
    orders: (allowed && query.data) || NO_ORDERS,
    loading: allowed && query.isPending,
    forbidden,
    failed: query.isError && !query.data && !forbidden,
    updatedAt: query.dataUpdatedAt,
    refreshing: query.isFetching,
    refresh: () => void query.refetch(),
    connection: useConnection(unreachable),
  };
}
