"use client"

import * as React from "react"
import {
  AudioWaveform,
  Command,
  GalleryVerticalEnd,
  Home,
  Layout,
  Settings2,
  ShoppingBag,
  TrendingUp,
  Users
} from "lucide-react"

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

// This is sample data.
const data = {
  user: {
    name: "João Tambue",
    email: "joaotambue13@gmail.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Degusta",
      logo: GalleryVerticalEnd,
      plan: "Ao serviços",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Analise de vendas",
      url: "/dashboard/salesAnalistcs",
      icon: Layout,
    },
    {
      title: "Produtos",
      url: "/dashboard/produtos",
      icon: ShoppingBag,
    },
    {
      title: "Motoboy",
      url: "/dashboard/motoboys",
      icon: Users,
    },
    {
      title: "Marketing",
      url: "/dashboard/marketing",
      icon: TrendingUp,
    },
    {
      title: "Definições",
      url: "/dashboard/settings",
      icon: Settings2,
    },
  ],
}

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
