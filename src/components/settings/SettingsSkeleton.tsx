import {
  PanelHeader,
  Placeholder,
  TablePlaceholder,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";

export const TeamSkeleton = () => (
  <div aria-busy className="grid gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
    {[0, 1, 2].map((index) => (
      <div
        key={index}
        className="flex h-[174px] flex-col gap-4 rounded-28 bg-fundo-superficie p-5"
      >
        <div className="flex items-center gap-3">
          <Placeholder className="size-[52px] shrink-0 rounded-full" />
          <Placeholder className="h-5 w-[140px]" />
        </div>
        <Placeholder className="h-4 w-[180px]" />
        <Placeholder className="h-7 w-[200px] rounded-full" />
      </div>
    ))}
  </div>
);

export const RolesSkeleton = () => (
  <div aria-busy>
    <TablePlaceholder rows={3} />
  </div>
);

export function SettingsSkeleton() {
  return (
    <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
      <PanelHeader title="Definições" back={MORE_HREF}>
        <Placeholder className="h-11 w-[91px] rounded-full lg:w-[152px]" />
      </PanelHeader>
      <Placeholder className="h-12 w-[265px] rounded-full" />
      <TeamSkeleton />
    </div>
  );
}
