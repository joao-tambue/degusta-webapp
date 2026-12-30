"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Motoboy } from "@/components/motoboy/types/motoboy";
import {
  OrderStatus,
  type Order,
} from "@/components/order/types/recent-order";
import { panelToast } from "@/lib/panel-toast";
import { OrdersService } from "@/services/motoboys.service";
import {
  advanceOrder,
  fetchOrder,
  rejectOrder,
} from "@/services/orders.service";
import { errorDetail } from "@/utils/http";
import { saveOrder } from "./useOrders";

type Texts = { done: string; failed: string; warning?: string };

const advanceTexts: Record<string, Texts> = {
  [OrderStatus.Pending]: {
    done: "aceite",
    failed: "Não deu para aceitar o pedido",
  },
  [OrderStatus.Accepted]: {
    done: "a caminho",
    failed: "Não deu para enviar o pedido",
  },
  [OrderStatus.OnTheWay]: {
    done: "entregue",
    failed: "Não deu para marcar como entregue",
  },
};

export function useOrderActions() {
  const queryClient = useQueryClient();
  const [busyIds, setBusyIds] = useState<Order["id"][]>([]);

  async function run(
    order: Order,
    action: () => Promise<Order>,
    { done, failed, warning }: Texts,
  ): Promise<boolean> {
    let updated: Order | null = null;
    let problem: unknown;
    setBusyIds((ids) => [...ids, order.id]);

    try {
      updated = await action();
    } catch (error) {
      problem = error;
      updated = await fetchOrder(order.id).catch(() => null);
    }

    if (updated) saveOrder(queryClient, updated);
    setBusyIds((ids) => ids.filter((id) => id !== order.id));

    if (updated && (!problem || updated.status !== order.status)) {
      panelToast.success(
        `Pedido ${order.id} ${done}`,
        problem ? warning : undefined,
      );
      return true;
    }
    panelToast.error(failed, errorDetail(problem, "Tenta outra vez."));
    return false;
  }

  return {
    isBusy: (order: Order) => busyIds.includes(order.id),
    advance: (order: Order) =>
      run(
        order,
        () => advanceOrder(order.id),
        advanceTexts[order.status ?? ""] ?? advanceTexts.pending,
      ),
    reject: (order: Order) =>
      run(order, () => rejectOrder(order.id), {
        done: "rejeitado",
        failed: "Não deu para rejeitar o pedido",
      }),
    send: (order: Order, courier: Motoboy) =>
      run(
        order,
        async () => {
          await OrdersService.sendToCourier(order.id, courier.id);
          return fetchOrder(order.id);
        },
        {
          done: `segue com ${courier.name.split(" ")[0]}`,
          failed: "Não deu para enviar o pedido",
          warning: "O SMS pode não ter chegado ao estafeta.",
        },
      ),
  };
}
