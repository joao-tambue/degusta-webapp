"use client";

import { OrderCard, OrderRow } from "@/components/painel";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import {
  cardTime,
  customerName,
  customerPhone,
  itemsSummary,
  orderDate,
} from "@/utils/orders";
import type { Order } from "./types/recent-order";

type Shared = { desk: OrderDesk; now: number };

type CardProps = Shared & {
  order: Order;
  photos: (order: Order) => (string | null)[];
  className?: string;
};

export function OrderTile({ order, desk, now, photos, className }: CardProps) {
  return (
    <OrderCard
      number={order.id}
      status={order.status ?? ""}
      time={cardTime(order, now)}
      customer={customerName(order)}
      photos={photos(order)}
      items={itemsSummary(order.items)}
      address={order.delivery_address}
      courier={order.assigned_courier_name ?? undefined}
      total={order.total ?? 0}
      onAdvance={() => desk.next(order)}
      onReject={() => desk.start("reject", order)}
      onOpen={() => desk.open(order)}
      busy={desk.isBusy(order)}
      className={className}
    />
  );
}

export function OrdersTable({
  orders,
  desk,
  now,
}: Shared & { orders: Order[] }) {
  return (
    <div className="overflow-x-auto rounded-28 bg-fundo-superficie">
      <div className="min-w-[960px]">
        <div className="estilo-legenda flex h-12 items-center gap-4 px-5 text-texto-secundario">
          <span className="w-[110px] shrink-0">Pedido</span>
          <span className="w-[180px] shrink-0">Cliente</span>
          <span className="min-w-0 flex-1">Morada</span>
          <span className="w-[120px] shrink-0">Estado</span>
          <span className="w-[100px] shrink-0 text-right">Total</span>
          <span className="w-[170px] shrink-0" />
        </div>
        {orders.map((order) => (
          <OrderRow
            key={order.id}
            number={order.id}
            status={order.status ?? ""}
            date={orderDate(order.created_at, now)}
            customer={customerName(order)}
            phone={customerPhone(order)}
            address={order.delivery_address}
            total={order.total ?? 0}
            onAdvance={() => desk.next(order)}
            onReject={() => desk.start("reject", order)}
            onView={() => desk.open(order)}
            onOpen={() => desk.open(order)}
            busy={desk.isBusy(order)}
          />
        ))}
      </div>
    </div>
  );
}
