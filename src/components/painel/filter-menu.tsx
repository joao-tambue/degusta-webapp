"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

export function FilterMenu({ label, value, onChange, options }: Props) {
  const chosen = options.find((option) => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={value && chosen ? `${label}, ${chosen.label}` : label}
        className="foco-visivel relative -mr-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-texto-secundario transition-colors hover:bg-fundo-suave data-[state=open]:bg-fundo-suave"
      >
        <Icon name="filtro" />
        {value && (
          <span className="absolute top-1 right-1 size-2 rounded-full bg-acao-principal" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="rounded-28 border-0 bg-fundo-superficie p-2 shadow-flutuante"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className={cn(
                "estilo-corpo-forte flex h-11 cursor-pointer items-center justify-between gap-6 rounded-full px-4 text-texto-principal focus:bg-fundo-suave focus:text-texto-principal [&>span:first-child]:hidden",
                option.value === value && "bg-fundo-suave",
              )}
            >
              {option.label}
              {option.value === value && <Icon name="confirmar" size={16} />}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
