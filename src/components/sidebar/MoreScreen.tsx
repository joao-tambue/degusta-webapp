"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Icon,
  PanelButton,
  PanelHeader,
  PersonAvatar,
} from "@/components/painel";
import { ProfileDrawer } from "@/components/profile/ProfileDrawer";
import { usePanelNav } from "@/hooks/usePanelNav";
import { useWindow } from "@/hooks/useWindow";
import { LogoutWindow } from "./logout-window";

export function MoreScreen() {
  const { moreItems, user } = usePanelNav();
  const [leaving, setLeaving] = useState(false);
  const profile = useWindow();

  return (
    <div className="flex max-w-[480px] flex-col gap-4">
      <PanelHeader title="Mais" />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Os meus dados, ${user.name}`}
        onClick={() => profile.show()}
        className="foco-visivel flex w-full cursor-pointer items-center gap-4 rounded-28 bg-fundo-superficie px-5 py-4 text-left text-texto-principal"
      >
        <PersonAvatar name={user.name} photo={user.photo} size={56} />
        <span className="min-w-0 flex-1">
          <span className="estilo-titulo-3 block truncate">{user.name}</span>
          <span className="estilo-corpo block truncate text-texto-secundario">
            Ver os meus dados
          </span>
        </span>
        <Icon name="avancar" size={16} className="text-texto-secundario" />
      </button>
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
      <ProfileDrawer
        key={profile.key}
        open={profile.open}
        onClose={profile.close}
      />
      <LogoutWindow open={leaving} onClose={() => setLeaving(false)} />
    </div>
  );
}
