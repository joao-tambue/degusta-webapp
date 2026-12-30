"use client";

import dynamic from "next/dynamic";
import { CouriersSkeleton } from "@/components/couriers/CouriersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const CouriersScreen = dynamic(
  () =>
    import("@/components/couriers/CouriersScreen").then((m) => ({
      default: m.CouriersScreen,
    })),
  { loading: () => <CouriersSkeleton />, ssr: false },
);

export default function CouriersPage() {
  return (
    <PanelPage>
      <CouriersScreen />
    </PanelPage>
  );
}
