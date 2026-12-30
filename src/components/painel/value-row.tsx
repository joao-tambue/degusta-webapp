import { cn } from "@/lib/utils";
import { formatPrice } from "./format";

type Props = { label: string; value: number | string; total?: boolean };

export function ValueRow({ label, value, total = false }: Props) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt
        className={cn(
          "min-w-0 break-words",
          total
            ? "estilo-titulo-3 text-texto-principal"
            : "estilo-corpo text-texto-secundario",
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          "shrink-0 text-texto-principal",
          total ? "estilo-preco" : "estilo-corpo-forte",
        )}
      >
        {formatPrice(value)}
      </dd>
    </div>
  );
}
