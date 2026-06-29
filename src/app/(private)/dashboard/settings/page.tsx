"use client";

import { useState } from "react";
import { NavActions } from "@/components/nav-actions";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { EmployeeManagement } from '@/components/settings/EmployeeManagement';
import { AppSettings } from '@/components/settings/AppSettings';
import { RolesManager } from '@/components/settings/RolesManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PermissionDenied } from '@/components/permissions/PermissionDenied';
import { useAuthStore } from '@/store/useAuthStore';
import { can } from '@/utils/permissions/rbac';

export default function Setting () {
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
                            <EmployeeManagement />
                        </TabsContent>

                        <TabsContent value="roles" className="space-y-4">
                            <RolesManager />
                        </TabsContent>

                        <TabsContent value="config" className="space-y-4">
                            <AppSettings />
                        </TabsContent>
                    </Tabs>
                </div>

            </SidebarInset>
    )
}