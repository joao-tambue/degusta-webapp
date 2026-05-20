"use client";

import { SidebarInset } from "@/components/ui/sidebar";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <SidebarInset className="bg-[#F8F8F8] min-h-screen">
      {children}
    </SidebarInset>
  );
}
