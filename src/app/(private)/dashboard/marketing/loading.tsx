import { PromotionsSkeleton } from "@/components/promotions/PromotionsSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function MarketingLoading() {
  return (
    <PanelPage>
      <PromotionsSkeleton />
    </PanelPage>
  );
}
