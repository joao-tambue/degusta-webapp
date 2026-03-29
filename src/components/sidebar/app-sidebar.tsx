"use client";

import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

import { SkeletonUser } from "../skeletons/SkeletonUser";
import { data } from "@/data/side-bar-data";
import { permissions } from "@/utils/permissions/rbac";
import { can } from "@/utils/permissions/can";
import { navConfig } from "@/data/side-bar-data";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import type { Role } from "@/utils/permissions";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAuthStore((state) => state.user);

  const initials: string =
  user?.name
    ?.split(" ")
    .map((n) => n[0] ?? "")  // ← n[0] pode ser undefined, daí o {}
    .join("")
    .toUpperCase() ?? "";

  const navItems = React.useMemo(() => {
  if (!user?.role) return [];
  return navConfig.filter((item) =>
    can(
      user.role as Role,  // ← cast necessário pois vem da API como number
      permissions[item.permission as keyof typeof permissions],
    ),
  );
}, [user?.role]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.name ?? "Usuário",
              email: user.email ?? "Sem email",
              initials: initials,
            }}
          />
        ) : (
          <SkeletonUser />
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
