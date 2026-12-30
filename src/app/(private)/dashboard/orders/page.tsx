"use client";

import dynamic from "next/dynamic";
import { OrdersSkeleton } from "@/components/order/OrdersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const OrdersScreen = dynamic(
  () =>
    import("@/components/order/OrdersScreen").then((m) => ({
      default: m.OrdersScreen,
    })),
  { loading: () => <OrdersSkeleton />, ssr: false },
);

export default function OrdersPage() {
  return (
    <PanelPage>
      <OrdersScreen />
    </PanelPage>
  );
}
