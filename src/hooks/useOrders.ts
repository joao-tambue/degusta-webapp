"use client";

import { useQuery, type QueryClient } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import { fetchOrders } from "@/services/orders.service";
import { httpStatus } from "@/utils/http";
import { useConnection } from "./useConnection";

export const ORDERS_KEY = ["orders"] as const;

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

const forbidden = (error: unknown) => httpStatus(error) === 403;

export function useOrders() {
  const query = useQuery({
    queryKey: ORDERS_KEY,
    queryFn: async () => newestFirst(await fetchOrders()),
    retry: (count, error) => count < 2 && !forbidden(error),
    refetchInterval: ({ state }) =>
      state.status === "error" && !forbidden(state.error) ? 15_000 : false,
  });
  const unreachable =
    query.isError && httpStatus(query.error) === undefined;

  return {
    orders: query.data ?? [],
    loading: query.isPending,
    forbidden: forbidden(query.error),
    failed: query.isError && !query.data && !forbidden(query.error),
    updatedAt: query.dataUpdatedAt,
    refreshing: query.isFetching,
    refresh: () => void query.refetch(),
    connection: useConnection(unreachable),
  };
}
