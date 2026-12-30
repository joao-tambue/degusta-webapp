import { CustomersSkeleton } from "@/components/customers/CustomersSkeleton";
import { PanelPage } from "@/layouts/PanelPage";

export default function CustomersLoading() {
  return (
    <PanelPage>
      <CustomersSkeleton />
    </PanelPage>
  );
}
