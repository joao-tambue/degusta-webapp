import {
  PanelHeader,
  Placeholder,
  TablePlaceholder,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export const CustomersListSkeleton = () => (
  <div aria-busy>
    <TablePlaceholder rows={7} />
  </div>
);

export function CustomersSkeleton() {
  return (
    <>
      <PanelHeader title="Clientes" back={MORE_HREF}>
        <Placeholder className="h-11 w-[91px] rounded-full lg:h-12 lg:w-[540px]" />
      </PanelHeader>
      <Placeholder className="h-[60px] w-full rounded-full lg:hidden" />
      <Placeholder className="h-11 w-full rounded-full lg:w-[512px]" />
      <CustomersListSkeleton />
    </>
  );
}
