import NextTopLoader from "nextjs-toploader";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider className="flex min-h-screen gap-1">
      <NextTopLoader color="#FF8901" showSpinner={false} />
      <AppSidebar />
      <div className="flex-1 bg-gray-50 min-h-screen">{children}</div>
    </SidebarProvider>
  );
}
