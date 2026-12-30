"use client";

import type { OrderDesk } from "@/hooks/useOrderWindows";
import { CourierWindow } from "./CourierWindow";
import { OrderDetail } from "./OrderDetail";
import { ReceiptWindow } from "./ReceiptWindow";
import { RejectWindow } from "./RejectWindow";
import type { Order } from "./types/recent-order";

type Props = { desk: OrderDesk; orders: Order[] };

export function OrderWindows({ desk, orders }: Props) {
  return (
    <>
      <OrderDetail desk={desk} />
      <CourierWindow desk={desk} orders={orders} />
      <RejectWindow desk={desk} />
      <ReceiptWindow desk={desk} />
    </>
  );
}
