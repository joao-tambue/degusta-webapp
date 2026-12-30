import { OrdersSkeleton } from "@/components/order/OrdersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function OrdersLoading() {
  return (
    <PanelPage>
      <OrdersSkeleton />
    </PanelPage>
  );
}
