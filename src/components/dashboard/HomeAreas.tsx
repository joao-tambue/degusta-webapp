import Link from "next/link";
import { Icon } from "@/components/painel";
import { HOME_HREF, KITCHEN_HREF } from "@/data/side-bar-data";
import { usePanelNav } from "@/hooks/usePanelNav";

export function HomeAreas() {
  const areas = usePanelNav().items.filter(({ href }) => href !== HOME_HREF);

  if (areas.length === 0) {
    return (
      <p className="estilo-corpo rounded-28 bg-fundo-superficie p-5 text-texto-secundario">
        Ainda não tens nenhuma área atribuída. Pede acesso a quem gere o painel.
      </p>
    );
  }

  return (
    <nav aria-label="As tuas áreas">
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {areas.map(({ label, href, icon, count = 0 }) => (
          <li key={href}>
            <Link
              href={href}
              className="foco-visivel flex items-center gap-4 rounded-28 bg-fundo-superficie p-5 text-texto-principal"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-fundo-suave">
                <Icon name={icon} size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="estilo-titulo-3 block truncate">{label}</span>
                {href === KITCHEN_HREF && (
                  <span className="estilo-corpo block truncate text-texto-secundario">
                    {count > 0
                      ? `${count} ${count === 1 ? "talão" : "talões"} por imprimir`
                      : "Nenhum talão por imprimir"}
                  </span>
                )}
              </span>
              <Icon
                name="avancar"
                size={16}
                className="text-texto-secundario"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
