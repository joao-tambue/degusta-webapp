import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CheckBox } from "./check-box";

type Props = {
  name: string;
  value: string;
  leading: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export function ChoiceRow({
  name,
  value,
  leading,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: Props) {
  return (
    <label
      className={cn(
        "flex h-16 min-w-0 shrink-0 items-center gap-3 rounded-20 pr-4 pl-3 inset-ring",
        checked
          ? "bg-fundo-superficie inset-ring-linha-forte"
          : "inset-ring-linha-normal",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        className,
      )}
    >
      {leading}
      <span className="estilo-corpo-forte min-w-0 flex-1 truncate text-texto-principal">
        {name}
      </span>
      <span className="estilo-corpo shrink-0 text-texto-secundario">
        {value}
      </span>
      <CheckBox
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next === true)}
      />
    </label>
  );
}
