"use client";

import { Icon } from "@/components/painel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { payments } from "@/utils/orders";

type Props = { value: string; onChange: (value: string) => void };

const options = [
  ["", "Todos os pagamentos"],
  ...Object.entries(payments).map(([key, { label }]) => [key, label]),
];

export function PaymentFilter({ value, onChange }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={
          value
            ? `Filtrar por pagamento, ${payments[value]?.label}`
            : "Filtrar por pagamento"
        }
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
          {options.map(([key, label]) => (
            <DropdownMenuRadioItem
              key={key}
              value={key}
              className={cn(
                "estilo-corpo-forte flex h-11 cursor-pointer items-center justify-between gap-6 rounded-full px-4 text-texto-principal focus:bg-fundo-suave focus:text-texto-principal [&>span:first-child]:hidden",
                key === value && "bg-fundo-suave",
              )}
            >
              {label}
              {key === value && <Icon name="confirmar" size={16} />}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
