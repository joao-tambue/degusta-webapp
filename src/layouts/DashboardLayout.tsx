"use client";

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

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider className="flex min-h-screen gap-1">
      <AdminRealtime />
      <AppSidebar />
      <div className="flex-1 bg-gray-50 min-h-screen">{children}</div>
    </SidebarProvider>
  );
}
