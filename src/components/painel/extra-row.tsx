import { cn } from "@/lib/utils";
import { formatPrice } from "./format";
import { RowAction } from "./row-action";
import { DishPhoto, ToneCircle } from "./tone-circle";
import { Toggle } from "./toggle";

type Props = {
  name: string;
  price: number | string;
  image?: string | null;
  available: boolean;
  onAvailableChange: (available: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
  className?: string;
};

export function ExtraRow({
  name,
  price,
  image,
  available,
  onAvailableChange,
  onEdit,
  onDelete,
  className,
}: Props) {
  return (
    <div className={cn("flex h-16 min-w-0 items-center gap-2 lg:gap-3", className)}>
      <ToneCircle size={44} className={cn(!available && "opacity-50")}>
        <DishPhoto src={image} size={40} />
      </ToneCircle>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "estilo-corpo-forte truncate",
            available ? "text-texto-principal" : "text-texto-secundario",
          )}
        >
          {name}
        </p>
        <p className="estilo-legenda text-texto-secundario">
          + {formatPrice(price)}
        </p>
      </div>
      <Toggle
        aria-label={`${name} disponível`}
        checked={available}
        onCheckedChange={onAvailableChange}
      />
      <RowAction icon="editar" label={`Editar ${name}`} onClick={onEdit} />
      <RowAction
        icon="apagar"
        label={`Remover ${name}`}
        danger
        onClick={onDelete}
      />
    </div>
  );
}
