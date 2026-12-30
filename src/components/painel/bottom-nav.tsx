import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { MenuItem, type NavItem } from "./menu-item";

type Props = { items: NavItem[]; activeHref: string; className?: string };

export function BottomNav({ items, activeHref, className }: Props) {
  return (
    <nav
      aria-label="Áreas do painel"
      className={cn(
        "h-[68px] w-full max-w-[353px] rounded-full bg-fundo-superficie px-3 shadow-flutuante",
        className,
      )}
    >
      <ul className="flex h-full items-center justify-between">
        {items.map((item) =>
          item.href === activeHref ? (
            <li key={item.href} className="w-[176px] min-w-0">
              <MenuItem {...item} active />
            </li>
          ) : (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-label={
                  item.count ? `${item.label}, ${item.count}` : item.label
                }
                className="foco-visivel flex size-12 items-center justify-center rounded-full text-texto-secundario"
              >
                <Icon name={item.icon} />
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
