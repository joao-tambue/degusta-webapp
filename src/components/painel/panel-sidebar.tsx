import Image from "next/image";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { MenuItem, type NavItem } from "./menu-item";
import { PersonAvatar } from "./tone-circle";

type Props = {
  items: NavItem[];
  activeHref: string;
  user: { name: string; photo?: string | null; role: string };
  onProfile: () => void;
  onLogout: () => void;
  className?: string;
};

export function PanelSidebar({
  items,
  activeHref,
  user,
  onProfile,
  onLogout,
  className,
}: Props) {
  return (
    <aside
      className={cn(
        "flex h-full w-[248px] shrink-0 flex-col justify-between gap-4 rounded-36 bg-fundo-superficie p-4",
        className,
      )}
    >
      <div className="flex min-h-0 flex-col gap-8">
        <div className="shrink-0 px-2 pt-2">
          <Image
            src="/painel/logotipo.svg"
            alt="Degusta"
            width={63}
            height={64}
            priority
            className="h-16 w-auto"
          />
        </div>
        <nav
          aria-label="Áreas do painel"
          className="-m-1 min-h-0 overflow-y-auto p-1"
        >
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <MenuItem {...item} active={item.href === activeHref} />
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex h-14 shrink-0 items-center gap-3 rounded-full bg-fundo-suave pr-1 pl-2">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Os meus dados, ${user.name}`}
          title="Os meus dados"
          onClick={onProfile}
          className="foco-visivel group flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-full text-left"
        >
          <PersonAvatar name={user.name} photo={user.photo} size={40} />
          <span className="min-w-0 flex-1">
            <span className="estilo-corpo-forte block truncate text-texto-principal underline-offset-2 group-hover:underline">
              {user.name}
            </span>
            <span className="estilo-legenda block truncate text-texto-secundario">
              {user.role}
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label="Sair"
          onClick={onLogout}
          className="foco-visivel -ml-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-texto-secundario transition-colors hover:text-texto-principal"
        >
          <Icon name="sair" size={20} />
        </button>
      </div>
    </aside>
  );
}
