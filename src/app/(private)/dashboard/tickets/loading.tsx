import { KitchenSkeleton } from "@/components/kitchen/KitchenSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function TicketsLoading() {
  return (
    <PanelPage>
      <KitchenSkeleton />
    </PanelPage>
  );
}
