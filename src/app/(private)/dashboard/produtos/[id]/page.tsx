"use client";

import dynamic from "next/dynamic";
import { EditDishSkeleton } from "@/components/dishes/DishesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const EditDishScreen = dynamic(
  () =>
    import("@/components/dishes/EditDishScreen").then((m) => ({
      default: m.EditDishScreen,
    })),
  { loading: () => <EditDishSkeleton />, ssr: false },
);

export default function EditDishPage() {
  return (
    <PanelPage>
      <EditDishScreen />
    </PanelPage>
  );
}
