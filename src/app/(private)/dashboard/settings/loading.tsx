import { SettingsSkeleton } from "@/components/settings/SettingsSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function SettingsLoading() {
  return (
    <PanelPage>
      <SettingsSkeleton />
    </PanelPage>
  );
}
