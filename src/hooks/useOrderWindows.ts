"use client";

import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  OrderStatus,
  type Order,
} from "@/components/order/types/recent-order";
import { useOrderActions } from "./useOrderActions";

export type OrderTask = "courier" | "reject" | "receipt";

export function useOrderWindows(orders: Order[]) {
  const pathname = usePathname();
  const openId = useSearchParams().get("pedido");
  const [task, setTask] = useState<{ kind: OrderTask; id: string } | null>(
    null,
  );
  const actions = useOrderActions();

  const find = (id: string | null | undefined) =>
    id ? orders.find((order) => String(order.id) === id) : undefined;

  const start = (kind: OrderTask, order: Order) =>
    setTask({ kind, id: String(order.id) });

  return {
    ...actions,
    detail: find(openId),
    task: task?.kind,
    taskOrder: find(task?.id),
    open: (order: Order) =>
      window.history.pushState(null, "", `${pathname}?pedido=${order.id}`),
    close: () => window.history.replaceState(null, "", pathname),
    start,
    endTask: () => setTask(null),
    next: (order: Order) => {
      if (order.status === OrderStatus.Accepted) start("courier", order);
      else void actions.advance(order);
    },
  };
}

export type OrderDesk = ReturnType<typeof useOrderWindows>;
