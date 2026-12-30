import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RowAction } from "./row-action";

type Props = {
  name: string;
  detail?: string;
  leading: ReactNode;
  removeLabel: string;
  onRemove: () => void;
  disabled?: boolean;
  className?: string;
};

export function MemberRow({
  name,
  detail,
  leading,
  removeLabel,
  onRemove,
  disabled,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-3 border-b border-linha-normal py-3 pr-3 pl-4 last:border-b-0",
        className,
      )}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <p className="estilo-corpo-forte truncate">{name}</p>
        {detail && (
          <p className="estilo-legenda truncate text-texto-secundario">
            {detail}
          </p>
        )}
      </div>
      <RowAction
        icon="fechar"
        label={removeLabel}
        onClick={onRemove}
        disabled={disabled}
      />
    </div>
  );
}
