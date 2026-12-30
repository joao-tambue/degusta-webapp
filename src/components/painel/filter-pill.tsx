import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Props = ComponentProps<"button"> & { active?: boolean };

export function FilterPill({ active = false, className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "foco-visivel estilo-corpo-forte flex h-11 shrink-0 cursor-pointer items-center rounded-full px-4 whitespace-nowrap transition-colors",
        active
          ? "bg-fundo-inverso text-texto-inverso"
          : "bg-fundo-superficie text-texto-principal inset-ring inset-ring-linha-normal hover:bg-fundo-suave",
        className,
      )}
      {...props}
    />
  );
}

export function FilterPills({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      className={cn(
        "flex gap-2 overflow-x-auto [scrollbar-width:none] max-lg:-mx-5 max-lg:-my-1 max-lg:px-5 max-lg:py-1 lg:flex-wrap lg:overflow-visible [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    />
  );
}
