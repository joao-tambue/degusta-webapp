import { HomeSkeleton } from "@/components/dashboard/HomeSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function HomeLoading() {
  return (
    <PanelPage className="lg:gap-8">
      <HomeSkeleton />
    </PanelPage>
  );
}
