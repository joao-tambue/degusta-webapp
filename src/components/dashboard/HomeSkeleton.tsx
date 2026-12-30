import {
  OrderCardPlaceholder,
  Placeholder,
  StatPlaceholder,
  TablePlaceholder,
} from "@/components/painel";

export function HomeSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4 lg:gap-8">
      <div className="flex min-h-[60px] flex-col gap-2 lg:min-h-[66px]">
        <Placeholder className="h-9 w-[260px]" />
        <Placeholder className="h-4 w-[180px]" />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 max-lg:order-1 lg:gap-4 xl:grid-cols-4">
        <StatPlaceholder className="max-lg:col-span-2 max-lg:[&>:last-child]:w-[150px]" />
        <StatPlaceholder />
        <StatPlaceholder />
        <StatPlaceholder className="max-lg:hidden" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <OrderCardPlaceholder className="min-h-[230px]" />
        <OrderCardPlaceholder className="min-h-[230px] max-md:hidden" />
        <OrderCardPlaceholder className="min-h-[230px] max-xl:hidden" />
      </div>
      <div className="max-lg:hidden">
        <TablePlaceholder />
      </div>
    </div>
  );
}
