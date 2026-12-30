import {
  PanelHeader,
  Placeholder,
  TablePlaceholder,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export const CouriersListSkeleton = () => (
  <div aria-busy>
    <TablePlaceholder rows={4} />
  </div>
);

export function CouriersSkeleton() {
  return (
    <>
      <PanelHeader title="Estafetas" back={MORE_HREF}>
        <Placeholder className="h-11 w-[95px] rounded-full lg:w-[153px]" />
      </PanelHeader>
      <CouriersListSkeleton />
    </>
  );
}
