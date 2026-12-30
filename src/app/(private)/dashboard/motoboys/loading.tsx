import { CouriersSkeleton } from "@/components/couriers/CouriersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function CouriersLoading() {
  return (
    <PanelPage>
      <CouriersSkeleton />
    </PanelPage>
  );
}
