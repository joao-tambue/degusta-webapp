import NextTopLoader from "nextjs-toploader";
import type { Metadata } from "next";
import "../../globals.css";

import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
// import { AuthProvider } from "@/providers/AuthProvider";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { QueryProvider } from "@/providers/react-query-provider";

export const metadata: Metadata = {
  title: "Degusta - Dashboard",
  description: "Admin dashboard for Degusta application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="flex gap-1">
      <NextTopLoader color="#FF8901" showSpinner={false} />
      <AuthGuard>
        <AppSidebar />
        <div className="flex-1 bg-gray-50">
            {children}
          </div>
      </AuthGuard>
    </SidebarProvider>
  );
}
