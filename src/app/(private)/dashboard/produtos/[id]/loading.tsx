import { EditDishSkeleton } from "@/components/dishes/DishesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function EditDishLoading() {
  return (
    <PanelPage>
      <EditDishSkeleton />
    </PanelPage>
  );
}
