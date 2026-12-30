import { SalesSkeleton } from "@/components/sales/SalesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function SalesLoading() {
  return (
    <PanelPage>
      <SalesSkeleton />
    </PanelPage>
  );
}
