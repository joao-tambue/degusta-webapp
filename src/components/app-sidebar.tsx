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

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, getUser, accessToken } = useAuthStore();

  React.useEffect(() => {
    if (accessToken && !user) {
      getUser();
    }
  }, [accessToken, user, getUser]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.name ?? "Usuário",
              email: user.email ?? "Sem email",
              avatar: "https://github.com/joao-tambue.png",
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
