"use client";

import type { OrderDesk } from "@/hooks/useOrderWindows";
import { inStage, isToday, type StageKey } from "@/utils/orders";
import { OrderTile } from "./OrderPieces";
import type { Order } from "./types/recent-order";

const columns: { stage: StageKey; title: string }[] = [
  { stage: "pending", title: "Por aceitar" },
  { stage: "accepted", title: "Na cozinha" },
  { stage: "on_the_way", title: "A caminho" },
  { stage: "delivered", title: "Entregues hoje" },
];

type Props = {
  orders: Order[];
  desk: OrderDesk;
  now: number;
  photos: (order: Order) => (string | null)[];
};

export function OrdersBoard({ orders, ...shared }: Props) {
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <div className="grid min-w-[912px] grid-cols-4 items-start gap-4">
        {columns.map(({ stage, title }) => {
          const list = orders.filter(
            (order) =>
              inStage(order, stage) &&
              (stage !== "delivered" || isToday(order.created_at, shared.now)),
          );
          return (
            <section
              key={stage}
              aria-label={`${title}, ${list.length}`}
              className="flex min-h-[calc(100svh-200px)] min-w-0 flex-col gap-2 rounded-28 bg-fundo-suave p-2"
            >
              <header className="flex items-center justify-between gap-2 px-2 pt-2 pb-1">
                <h2 className="estilo-titulo-3 truncate text-texto-principal">
                  {title}
                </h2>
                <span className="estilo-corpo text-texto-secundario">
                  {list.length}
                </span>
              </header>
              {list.map((order) => (
                <OrderTile key={order.id} order={order} {...shared} />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
