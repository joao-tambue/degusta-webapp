import { cn } from "@/lib/utils";

export function Placeholder({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block max-w-full animate-pulse rounded-12 bg-linha-normal motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export function StatPlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[136px] flex-col justify-between rounded-28 bg-fundo-suave p-5",
        className,
      )}
    >
      <Placeholder className="h-4 w-[110px]" />
      <Placeholder className="h-10 w-[150px] max-lg:w-20" />
    </div>
  );
}

export function OrderCardPlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-20 bg-fundo-superficie p-4",
        className,
      )}
    >
      <Placeholder className="h-[18px] w-[120px]" />
      <Placeholder className="h-3.5 w-[170px]" />
      <div className="flex gap-2">
        <Placeholder className="size-11 rounded-full" />
        <Placeholder className="size-11 rounded-full" />
      </div>
      <Placeholder className="h-3.5 w-[210px]" />
      <Placeholder className="mt-auto h-11 w-full rounded-full" />
    </div>
  );
}

export function TablePlaceholder({ rows = 3 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-28 bg-fundo-superficie">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex h-[72px] items-center justify-between gap-4 px-5"
        >
          <Placeholder className="h-4 w-[60px]" />
          <Placeholder className="h-4 w-[150px]" />
          <Placeholder className="h-4 w-[260px] max-lg:hidden" />
          <Placeholder className="h-7 w-[90px] rounded-full max-lg:hidden" />
          <Placeholder className="h-4 w-20 max-lg:hidden" />
          <Placeholder className="h-11 w-[90px] rounded-full" />
        </div>
      ))}
    </div>
  );
}
