import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

type Props = {
  icon: IconName;
  title: string;
  detail: string;
  name: string;
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
};

export function OptionRow({
  icon,
  title,
  detail,
  name,
  checked,
  onSelect,
  disabled = false,
}: Props) {
  return (
    <label
      className={cn(
        "flex min-w-0 cursor-pointer items-center gap-3 rounded-28 border-linha-normal bg-fundo-superficie py-3 pr-4 pl-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-linha-foco has-disabled:cursor-not-allowed has-disabled:opacity-60",
        checked ? "border-2 border-linha-forte" : "border",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        disabled={disabled}
        className="sr-only"
      />
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-fundo-suave text-texto-principal">
        <Icon name={icon} size={22} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="estilo-titulo-3 truncate text-texto-principal">
          {title}
        </span>
        <span className="estilo-legenda truncate text-texto-secundario">
          {detail}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full",
          checked
            ? "bg-fundo-inverso text-texto-inverso"
            : "shadow-[inset_0_0_0_1.5px_var(--color-texto-apagado)]",
        )}
      >
        {checked && <Icon name="confirmar" size={14} />}
      </span>
    </label>
  );
}
