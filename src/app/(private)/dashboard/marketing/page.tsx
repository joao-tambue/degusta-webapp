"use client";

import dynamic from "next/dynamic";
import { PromotionsSkeleton } from "@/components/promotions/PromotionsSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const PromotionsScreen = dynamic(
  () =>
    import("@/components/promotions/PromotionsScreen").then((m) => ({
      default: m.PromotionsScreen,
    })),
  { loading: () => <PromotionsSkeleton />, ssr: false },
);

export default function MarketingPage() {
  return (
    <PanelPage>
      <PromotionsScreen />
    </PanelPage>
  );
}
