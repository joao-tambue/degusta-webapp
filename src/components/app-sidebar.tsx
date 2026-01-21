"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore";
import { SkeletonUser } from "./skeletons/SkeletonUser"
import { data } from "@/data/side-bar-data"
import { permissions } from "@/utils/permissions/rbac";
import { can } from "@/utils/permissions/can";
import { navConfig } from "@/data/side-bar-data";
import When from "./When"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, getUser, accessToken, isAuthInitialized } = useAuthStore();

  React.useEffect(() => {
    if (accessToken && !user) {
      getUser();
    }
  }, [accessToken, user, getUser]);

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "";

  const role = user?.role;

  const filteredNav = React.useMemo(() => {
    if (!user?.role) return [];
    return navConfig.filter(item =>
      can(user.role, permissions[item.permission as keyof typeof permissions])
    );
  }, [user?.role]);


  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        {!isAuthInitialized ? (
          <SkeletonUser />
        ) : (
          <NavMain items={filteredNav} />
        )}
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
  )
}
