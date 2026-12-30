import { DishesSkeleton } from "@/components/dishes/DishesSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function ProdutosLoading() {
  return (
    <PanelPage>
      <DishesSkeleton />
    </PanelPage>
  );
}
