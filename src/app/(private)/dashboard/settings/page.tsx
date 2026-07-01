"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { AppConfig } from "@/types/interfaces";
import { initialConfig } from "@/config/initialConfig";

const NavActions = dynamic(
  () => import("@/components/nav-actions").then((m) => ({ default: m.NavActions })),
  { ssr: false }
);

const EmployeeManagement = dynamic(
  () =>
    import("@/components/settings/EmployeeManagement").then(
      (m) => ({ default: m.EmployeeManagement })
    ),
  { ssr: false }
);

const AppSettings = dynamic(
  () =>
    import("@/components/settings/AppSettings").then(
      (m) => ({ default: m.AppSettings })
    ),
  { ssr: false }
);

export default function Setting() {
  const [title] = useState<string>("Definições");

  const [config, setConfig] = useState<AppConfig>(initialConfig);

  const handleUpdateConfig = (updates: Partial<AppConfig>) => {
    setConfig({ ...config, ...updates });
  };

  return (
    <SidebarInset className="bg-[#F8F8F8]">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="ml-auto px-3">
          <NavActions />
        </div>
      </header>

      <div className="space-y-6 px-5 mb-5">
        <Tabs defaultValue="employees" className="w-full">
          <TabsList>
            <TabsTrigger value="employees">Funcionários</TabsTrigger>
            <TabsTrigger value="config">
              Configurações do App
            </TabsTrigger>
          </TabsList>

          <TabsContent value="employees" className="space-y-4">
            <Suspense
              fallback={
                <div className="bg-white rounded-lg p-5 h-40 animate-pulse" />
              }
            >
              <EmployeeManagement />
            </Suspense>
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <Suspense
              fallback={
                <div className="bg-white rounded-lg p-5 h-40 animate-pulse" />
              }
            >
              <AppSettings
                config={config}
                onUpdate={handleUpdateConfig}
              />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarInset>
  );
}
