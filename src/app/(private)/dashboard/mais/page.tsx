"use client";

import dynamic from "next/dynamic";
import { PanelPage } from "@/layouts/PanelPage";

const MoreScreen = dynamic(
  () =>
    import("@/components/sidebar/MoreScreen").then((m) => ({
      default: m.MoreScreen,
    })),
  { ssr: false },
);

export default function MorePage() {
  return (
    <PanelPage>
      <MoreScreen />
    </PanelPage>
  );
}
