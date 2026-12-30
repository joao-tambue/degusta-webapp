import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PanelButton } from "./panel-button";

type Column = { label?: string; className: string };

type Props = { columns: Column[]; children: ReactNode; className?: string };

export function DataTable({ columns, children, className }: Props) {
  return (
    <div className="overflow-x-auto rounded-28 bg-fundo-superficie">
      <div className={className}>
        <div className="estilo-legenda flex h-12 items-center gap-4 px-5 text-texto-secundario">
          {columns.map(({ label, className: width }, index) => (
            <span key={index} className={cn("shrink-0", width)}>
              {label}
            </span>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}

type PagerProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Pager({ page, pageSize, total, onPageChange }: PagerProps) {
  const first = page * pageSize + 1;
  const last = Math.min(total, first + pageSize - 1);

  return (
    <div className="flex h-11 items-center justify-between gap-4">
      <p className="estilo-corpo text-texto-secundario" aria-live="polite">
        {first === last ? last : `${first} a ${last}`} de {total}
      </p>
      <div className="flex gap-2">
        <PanelButton
          variant="outline"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </PanelButton>
        <PanelButton
          variant="outline"
          disabled={last >= total}
          onClick={() => onPageChange(page + 1)}
        >
          Seguinte
        </PanelButton>
      </div>
    </div>
  );
}
