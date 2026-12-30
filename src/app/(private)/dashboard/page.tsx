"use client";

import dynamic from "next/dynamic";
import { HomeSkeleton } from "@/components/dashboard/HomeSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const HomeScreen = dynamic(
  () =>
    import("@/components/dashboard/HomeScreen").then((m) => ({
      default: m.HomeScreen,
    })),
  { loading: () => <HomeSkeleton />, ssr: false },
);

export default function HomePage() {
  return (
    <PanelPage className="lg:gap-8">
      <HomeScreen />
    </PanelPage>
  );
}
