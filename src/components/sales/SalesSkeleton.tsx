import { PanelHeader, Placeholder, StatPlaceholder } from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export const SalesBodySkeleton = () => (
  <div aria-busy className="flex flex-col gap-4">
    <div className="grid gap-4 lg:grid-cols-3">
      {[0, 1, 2].map((index) => (
        <StatPlaceholder key={index} className="max-lg:h-[120px]" />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,728fr)_minmax(0,368fr)]">
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex h-[377px] flex-col gap-4 rounded-28 bg-fundo-superficie p-6 lg:h-[401px]"
        >
          <Placeholder className="h-6 w-[160px]" />
          <Placeholder className="h-4 w-[220px]" />
          <Placeholder className="mt-auto h-[200px] w-full" />
        </div>
      ))}
    </div>
  </div>
);

export function SalesSkeleton() {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PanelHeader title="Vendas" back={MORE_HREF}>
        <Placeholder className="h-12 w-[307px] rounded-full max-lg:hidden" />
      </PanelHeader>
      <Placeholder className="h-12 w-[307px] rounded-full lg:hidden" />
      <SalesBodySkeleton />
    </div>
  );
}
