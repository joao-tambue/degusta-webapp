"use client";

import { Suspense } from "react";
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
import { PermissionDenied } from "@/components/permissions/PermissionDenied";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";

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

const RolesManager = dynamic(
  () =>
    import("@/components/settings/RolesManager").then(
      (m) => ({ default: m.RolesManager })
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
  const user = useAuthStore((s) => s.user);

  if (!can(user?.role ?? null, "SETTINGS")) {
    return <PermissionDenied feature="Configurações" />;
  }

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
                  Definições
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
            <TabsTrigger value="roles">Permissões</TabsTrigger>
            <TabsTrigger value="config">Configurações do App</TabsTrigger>
          </TabsList>

          <TabsContent value="employees" className="space-y-4">
            <Suspense fallback={<div className="bg-white rounded-lg p-5 h-40 animate-pulse" />}>
              <EmployeeManagement />
            </Suspense>
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            <Suspense fallback={<div className="bg-white rounded-lg p-5 h-40 animate-pulse" />}>
              <RolesManager />
            </Suspense>
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <Suspense fallback={<div className="bg-white rounded-lg p-5 h-40 animate-pulse" />}>
              <AppSettings />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarInset>
  );
}
