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

import { data, navConfig } from "@/data/side-bar-data";
import { useAuthStore } from "@/store/useAuthStore";
import {
  can,
  Role,
  roleMap,
  type PermissionKey,
} from "@/utils/permissions/rbac";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAuthStore((s) => s.user);

  const userRole = roleMap[user?.role as number];

  const allowedNavItems = navConfig.filter((item) =>
    can(userRole, item.permission as PermissionKey),
  );

  console.log("Usuario com o contrle depermição", userRole);
  console.log("Item renderizado", allowedNavItems);
  console.log("USER COMPLETO", user);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={allowedNavItems} />
      </SidebarContent>

      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.name ?? "Utilizador",
              email: user.email ?? "Sem email",
              initials: getInitials(user.name ?? "U"),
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