import NextTopLoader from "nextjs-toploader";
import type { Metadata } from "next";

import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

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
        <AppSidebar />
        <div className="flex-1 bg-gray-50">
            {children}
          </div>
    </SidebarProvider>
  );
}
