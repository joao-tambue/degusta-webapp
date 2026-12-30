import { OrderCardPlaceholder, Placeholder } from "@/components/painel";

export function OrdersBodySkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <div className="flex gap-2 overflow-hidden lg:hidden">
        <Placeholder className="h-11 w-[121px] shrink-0 rounded-full" />
        <Placeholder className="h-11 w-[125px] shrink-0 rounded-full" />
        <Placeholder className="h-11 w-[121px] shrink-0 rounded-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((column) => (
          <div
            key={column}
            className="flex flex-col gap-2 max-lg:[&:nth-child(n+3)]:hidden lg:min-h-[calc(100svh-200px)] lg:rounded-28 lg:bg-fundo-suave lg:p-2"
          >
            <div className="px-2 pt-2 pb-1 max-lg:hidden">
              <Placeholder className="h-[22px] w-[110px]" />
            </div>
            <OrderCardPlaceholder className="min-h-[230px]" />
            {column < 2 && (
              <OrderCardPlaceholder className="min-h-[230px] max-lg:hidden" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <div className="flex items-center lg:min-h-[66px]">
        <h1 className="estilo-destaque text-texto-principal">Pedidos</h1>
      </div>
      <OrdersBodySkeleton />
    </div>
  );
}
