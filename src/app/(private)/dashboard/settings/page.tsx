"use client";

import dynamic from "next/dynamic";
import { SettingsSkeleton } from "@/components/settings/SettingsSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

const SettingsScreen = dynamic(
  () =>
    import("@/components/settings/SettingsScreen").then((m) => ({
      default: m.SettingsScreen,
    })),
  { loading: () => <SettingsSkeleton />, ssr: false },
);

export default function SettingsPage() {
  return (
    <PanelPage>
      <SettingsScreen />
    </PanelPage>
  );
}
