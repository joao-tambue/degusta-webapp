import { PanelHeader, Placeholder } from "@/components/painel";

export function KitchenBodySkeleton() {
  return (
    <div
      aria-busy
      className="grid items-start gap-4 lg:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]"
    >
      {[190, 250, 190, 230].map((height, index) => (
        <div
          key={index}
          className="flex flex-col gap-4 rounded-20 bg-fundo-superficie p-5"
          style={{ height }}
        >
          <Placeholder className="h-[22px] w-[120px]" />
          <Placeholder className="h-4 w-[170px]" />
          <Placeholder className="h-3.5 w-[110px]" />
          <Placeholder className="mt-auto h-11 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function KitchenSkeleton() {
  return (
    <>
      <PanelHeader title="Cozinha">
        <Placeholder className="h-12 w-[330px] rounded-full max-lg:hidden" />
      </PanelHeader>
      <Placeholder className="h-12 w-[330px] rounded-full lg:hidden" />
      <KitchenBodySkeleton />
    </>
  );
}
