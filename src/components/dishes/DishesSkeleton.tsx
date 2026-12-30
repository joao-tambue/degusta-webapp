import {
  PanelHeader,
  Placeholder,
  TablePlaceholder,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export function DishesSkeleton() {
  return (
    <>
      <PanelHeader title="Pratos" back={MORE_HREF}>
        <Placeholder className="h-11 w-[96px] rounded-full lg:h-12 lg:w-[538px]" />
      </PanelHeader>
      <Placeholder className="h-12 w-[323px] rounded-full" />
      <TablePlaceholder rows={7} />
    </>
  );
}

export function EditDishSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4 lg:gap-6">
      <div className="flex h-10 items-center gap-3 lg:h-[66px] lg:gap-4">
        <Placeholder className="size-10 shrink-0 rounded-full" />
        <Placeholder className="h-8 w-[240px]" />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Placeholder className="h-[640px] rounded-28 bg-fundo-superficie" />
        <Placeholder className="h-[320px] rounded-28 bg-fundo-superficie" />
      </div>
    </div>
  );
}
