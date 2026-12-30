"use client";

import dynamic from "next/dynamic";
import { DishesSkeleton } from "@/components/dishes/DishesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const DishesScreen = dynamic(
  () =>
    import("@/components/dishes/DishesScreen").then((m) => ({
      default: m.DishesScreen,
    })),
  { loading: () => <DishesSkeleton />, ssr: false },
);

export default function ProdutosPage() {
  return (
    <PanelPage>
      <DishesScreen />
    </PanelPage>
  );
}
