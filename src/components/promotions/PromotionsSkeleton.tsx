import {
  PanelHeader,
  Placeholder,
  TablePlaceholder,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export function PromotionCardsSkeleton() {
  return (
    <div
      aria-busy
      className="grid gap-4 lg:grid-cols-[repeat(auto-fill,minmax(310px,1fr))] lg:gap-6"
    >
      {[0, 1, 2].map((index) => (
        <div key={index} className="rounded-28 bg-fundo-superficie p-2">
          <Placeholder className="h-44 w-full rounded-20" />
          <div className="flex flex-col gap-4 px-3 pt-4 pb-3">
            <div className="flex h-[42px] flex-col gap-2">
              <Placeholder className="h-4 w-[180px]" />
              <Placeholder className="h-3.5 w-[130px]" />
            </div>
            <Placeholder className="h-11 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export const CouponsSkeleton = () => (
  <div aria-busy>
    <TablePlaceholder rows={5} />
  </div>
);

export function PromotionsSkeleton() {
  return (
    <>
      <PanelHeader title="Promoções" back={MORE_HREF}>
        <Placeholder className="h-11 w-[96px] rounded-full lg:w-[317px]" />
      </PanelHeader>
      <Placeholder className="h-12 w-[222px] rounded-full" />
      <PromotionCardsSkeleton />
    </>
  );
}
