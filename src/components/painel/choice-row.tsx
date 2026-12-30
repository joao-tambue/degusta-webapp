import { cn } from "@/lib/utils";
import { CheckBox } from "./check-box";
import { formatPrice } from "./format";
import { DishPhoto, ToneCircle } from "./tone-circle";
import type { Tone } from "./tones";

type Props = {
  name: string;
  price: number | string;
  image?: string | null;
  tone?: Tone;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export function ChoiceRow({
  name,
  price,
  image,
  tone,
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
      <ToneCircle size={44} tone={tone}>
        <DishPhoto src={image} size={40} />
      </ToneCircle>
      <span className="estilo-corpo-forte min-w-0 flex-1 truncate text-texto-principal">
        {name}
      </span>
      <span className="estilo-corpo shrink-0 text-texto-secundario">
        {formatPrice(price)}
      </span>
      <CheckBox
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
    </label>
  );
}
