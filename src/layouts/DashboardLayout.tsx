"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminRealtime } from "@/components/realtime/AdminRealtime";

const AppSidebar = dynamic(
  () =>
    import("@/components/sidebar/app-sidebar").then((m) => ({
      default: m.AppSidebar,
    })),
  { ssr: false }
);

const noChanges = () => () => undefined;

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const sessionRead = useSyncExternalStore(
    noChanges,
    () => true,
    () => false
  );

  return (
    <SidebarProvider className="group/painel block min-h-svh bg-fundo-ecra">
      <AdminRealtime />
      <AppSidebar />
      <div className="min-w-0 pb-[112px] group-has-[[data-sem-navegacao]]/painel:pb-8 lg:pb-0 lg:group-has-[[data-sem-navegacao]]/painel:pb-0 lg:pl-[264px] [&_[data-slot=sidebar-trigger]]:hidden [&_[data-slot=sidebar-trigger]+[data-slot=separator]]:hidden">
        {sessionRead && children}
      </div>
    </SidebarProvider>
  );
}
