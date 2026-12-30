import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle?: string;
  compact?: boolean;
  children?: ReactNode;
};

export function PanelHeader({
  title,
  subtitle,
  compact = false,
  children,
}: Props) {
  return (
    <header className="flex items-center justify-between gap-3 lg:min-h-[66px] lg:flex-wrap">
      <div className="flex min-w-0 flex-col gap-1">
        <h1
          className={cn(
            "break-words text-texto-principal",
            compact
              ? "estilo-titulo-1 lg:estilo-destaque"
              : "estilo-destaque",
          )}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className={cn(
              "estilo-corpo text-texto-secundario",
              !compact && "max-lg:hidden",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {children && (
        <div className="flex shrink-0 items-center gap-3 lg:flex-wrap">
          {children}
        </div>
      )}
    </header>
  );
}
