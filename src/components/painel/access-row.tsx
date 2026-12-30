import { useId } from "react";
import { cn } from "@/lib/utils";
import { CheckBox } from "./check-box";

type Props = {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

export function AccessRow({
  title,
  description,
  checked,
  onCheckedChange,
  disabled = false,
}: Props) {
  const id = useId();

  return (
    <label
      className={cn(
        "flex min-w-0 items-center gap-3",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          id={`${id}-title`}
          className="estilo-corpo-forte text-texto-principal"
        >
          {title}
        </span>
        <span
          id={`${id}-text`}
          className="estilo-legenda text-texto-secundario"
        >
          {description}
        </span>
      </span>
      <CheckBox
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
    </label>
  );
}
