import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children?: ReactNode;
  className?: string;
};

export function SearchField({
  label,
  value,
  onChange,
  children,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex h-12 w-[260px] items-center gap-3 rounded-full bg-fundo-superficie px-5 inset-ring inset-ring-linha-normal focus-within:inset-ring-2 focus-within:inset-ring-linha-foco",
        className,
      )}
    >
      <Icon name="pesquisa" className="text-texto-secundario" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="estilo-corpo min-w-0 flex-1 bg-transparent text-texto-principal outline-none placeholder:text-texto-secundario [&::-webkit-search-cancel-button]:hidden"
      />
      {children}
    </div>
  );
}
