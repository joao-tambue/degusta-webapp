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
        <Placeholder className="h-12 w-[540px] rounded-full max-lg:hidden" />
      </PanelHeader>
      <div className="flex items-center justify-between gap-3">
        <Placeholder className="h-12 w-[198px] rounded-full" />
        <Placeholder className="h-11 w-[91px] rounded-full lg:w-[512px]" />
      </div>
      <Placeholder className="h-[60px] w-full rounded-full lg:hidden" />
      <Placeholder className="h-11 w-full rounded-full lg:hidden" />
      <CustomersListSkeleton />
    </>
  );
}
