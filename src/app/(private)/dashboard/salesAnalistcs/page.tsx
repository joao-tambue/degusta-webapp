"use client";

import dynamic from "next/dynamic";
import { SalesSkeleton } from "@/components/sales/SalesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const SalesScreen = dynamic(
  () =>
    import("@/components/sales/SalesScreen").then((m) => ({
      default: m.SalesScreen,
    })),
  { loading: () => <SalesSkeleton />, ssr: false },
);

export default function SalesPage() {
  return (
    <PanelPage>
      <SalesScreen />
    </PanelPage>
  );
}
