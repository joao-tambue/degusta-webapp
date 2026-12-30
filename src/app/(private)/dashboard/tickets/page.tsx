"use client";

import dynamic from "next/dynamic";
import { KitchenSkeleton } from "@/components/kitchen/KitchenSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const KitchenScreen = dynamic(
  () =>
    import("@/components/kitchen/KitchenScreen").then((m) => ({
      default: m.KitchenScreen,
    })),
  { loading: () => <KitchenSkeleton />, ssr: false },
);

export default function TicketsPage() {
  return (
    <PanelPage>
      <KitchenScreen />
    </PanelPage>
  );
}
