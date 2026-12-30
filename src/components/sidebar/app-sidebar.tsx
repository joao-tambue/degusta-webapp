"use client";

import { useState } from "react";
import { BottomNav, PanelSidebar } from "@/components/painel";
import { ProfileDrawer } from "@/components/profile/ProfileDrawer";
import { usePanelNav } from "@/hooks/usePanelNav";
import { useWindow } from "@/hooks/useWindow";
import { LogoutWindow } from "./logout-window";

export function AppSidebar() {
  const { items, activeHref, mobileItems, mobileActiveHref, user } =
    usePanelNav();
  const [leaving, setLeaving] = useState(false);
  const profile = useWindow();

  return (
    <>
      <PanelSidebar
        items={items}
        activeHref={activeHref}
        user={user}
        onProfile={() => profile.show()}
        onLogout={() => setLeaving(true)}
        className="fixed inset-y-4 left-4 z-30 h-auto max-lg:hidden"
      />
      <BottomNav
        items={mobileItems}
        activeHref={mobileActiveHref}
        className="fixed inset-x-5 bottom-[max(28px,env(safe-area-inset-bottom))] z-40 mx-auto w-auto group-has-[[data-sem-navegacao]]/painel:hidden lg:hidden"
      />
      <ProfileDrawer
        key={profile.key}
        open={profile.open}
        onClose={profile.close}
      />
      <LogoutWindow open={leaving} onClose={() => setLeaving(false)} />
    </>
  );
}
