import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

export type NavItem = {
  label: string;
  icon: IconName;
  href: string;
  count?: number;
};

type Props = NavItem & { active?: boolean; className?: string };

export function MenuItem({
  label,
  icon,
  href,
  count = 0,
  active = false,
  className,
}: Props) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "foco-visivel flex h-12 w-full items-center gap-3 rounded-full pr-3 pl-4 transition-colors",
        active
          ? "bg-fundo-inverso text-texto-inverso"
          : "text-texto-secundario hover:bg-fundo-suave",
        className,
      )}
    >
      <Icon name={icon} size={22} />
      <span
        className={cn(
          "estilo-corpo-forte min-w-0 flex-1 truncate",
          !active && "text-texto-principal",
        )}
      >
        {label}
      </span>
      {count > 0 && (
        <span className="estilo-micro flex h-[22px] shrink-0 items-center justify-center rounded-full bg-acao-principal px-2 text-texto-inverso">
          {count}
        </span>
      )}
    </Link>
  );
}
