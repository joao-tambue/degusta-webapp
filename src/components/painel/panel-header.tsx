import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Props = {
  title: string;
  subtitle?: string;
  compact?: boolean;
  subtitleOnMobile?: boolean;
  back?: string;
  backOnDesktop?: boolean;
  children?: ReactNode;
};

export function PanelHeader({
  title,
  subtitle,
  compact = false,
  subtitleOnMobile = compact,
  back,
  backOnDesktop = false,
  children,
}: Props) {
  return (
    <header
      className={cn(
        "flex items-center justify-between gap-3 lg:min-h-[66px]",
        backOnDesktop ? "lg:gap-4" : "lg:flex-wrap",
      )}
    >
      {back && (
        <Link
          href={back}
          aria-label="Voltar"
          className={cn(
            "foco-visivel flex size-10 shrink-0 items-center justify-center rounded-full bg-fundo-suave text-texto-principal transition-colors hover:bg-linha-normal",
            !backOnDesktop && "lg:hidden",
          )}
        >
          <Icon name="voltar" size={18} />
        </Link>
      )}
      <div
        className={cn(
          "flex min-w-0 flex-col gap-1",
          !backOnDesktop && "lg:self-start",
          back && (backOnDesktop ? "flex-1" : "max-lg:flex-1 max-lg:gap-0"),
        )}
      >
        <h1
          className={cn(
            "break-words text-texto-principal",
            compact || back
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
              !subtitleOnMobile && "max-lg:hidden",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {children && (
        <div
          className={cn(
            "flex shrink-0 items-center gap-3",
            backOnDesktop ? "lg:gap-4" : "lg:flex-wrap",
          )}
        >
          {children}
        </div>
      )}
    </header>
  );
}
