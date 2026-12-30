"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Icon,
  PanelButton,
  PanelHeader,
  PersonAvatar,
} from "@/components/painel";
import { usePanelNav } from "@/hooks/usePanelNav";
import { LogoutWindow } from "./logout-window";

export function MoreScreen() {
  const { moreItems, user } = usePanelNav();
  const [leaving, setLeaving] = useState(false);

  return (
    <div className="flex max-w-[480px] flex-col gap-4">
      <PanelHeader title="Mais" />
      <div className="flex items-center gap-4 rounded-28 bg-fundo-superficie px-5 py-4 text-texto-principal">
        <PersonAvatar name={user.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="estilo-titulo-3 truncate">{user.name}</p>
          <p className="estilo-corpo truncate text-texto-secundario">
            {user.role}
          </p>
        </div>
      </div>
      {moreItems.length > 0 && (
        <nav aria-label="Outras áreas">
          <ul className="overflow-hidden rounded-28 bg-fundo-superficie">
            {moreItems.map(({ label, href, icon }) => (
              <li
                key={href}
                className="shadow-[inset_0_-1px_0_var(--color-linha-normal)] last:shadow-none"
              >
                <Link
                  href={href}
                  className="flex h-14 items-center gap-4 px-5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-linha-foco"
                >
                  <Icon
                    name={icon}
                    size={20}
                    className="text-texto-secundario"
                  />
                  <span className="estilo-corpo-forte min-w-0 flex-1 truncate text-texto-principal">
                    {label}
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
      )}
      <PanelButton
        variant="outline"
        icon="sair"
        className="w-full"
        onClick={() => setLeaving(true)}
      >
        Sair do painel
      </PanelButton>
      <LogoutWindow open={leaving} onClose={() => setLeaving(false)} />
    </div>
  );
}
