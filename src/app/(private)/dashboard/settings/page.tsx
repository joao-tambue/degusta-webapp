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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { useAuthStore } from "@/store/useAuthStore";
import { PrivateRoute } from "@/components/routes/private-route";
import { canAccessConfig } from "@/utils/permissions";
import type { AppConfig, Employee } from "@/types/interfaces";
import { initialEmployees } from "@/data/initialsEmployees";
import { initialConfig } from "@/config/initialConfig";

export default function Setting () {
    const { user } = useAuthStore();
    const [title] = useState<string>("Marketing");

    const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [config, setConfig] = useState<AppConfig>(initialConfig);

    const handleAddEmployee = (employee: Omit<Employee, 'id'>) => {
        const newEmployee: Employee = {
        ...employee,
        id: Date.now().toString()
        };
        setEmployees([...employees, newEmployee]);
    };

    const handleUpdateEmployee = (id: string, updates: Partial<Employee>) => {
        setEmployees(employees.map(emp => 
        emp.id === id ? { ...emp, ...updates } : emp
        ));
    };

    const handleDeleteEmployee = (id: string) => {
        setEmployees(employees.filter(emp => emp.id !== id));
    };

    const handleUpdateConfig = (updates: Partial<AppConfig>) => {
        setConfig({ ...config, ...updates });
    };

    return (
        <PrivateRoute requireSuperAdmin>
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

                <div>
                    {canAccessConfig(user!.role) && (
                        <div>
                        <h2>Configurações (apenas SUPER_ADMIN)</h2>
                        {/* Formulário de cadastro de novos usuários */}
                        </div>
                    )}

                    {!canAccessConfig(user!.role) && <p>Você não tem acesso à configuração.</p>}
                </div>

                <div className="space-y-6 px-5 mb-5">
                    <Tabs defaultValue="employees" className="w-full">
                        <TabsList>
                            <TabsTrigger value="employees">Funcionários</TabsTrigger>
                            <TabsTrigger value="config">Configurações do App</TabsTrigger>
                        </TabsList>

                        <TabsContent value="employees" className="space-y-4">
                        <EmployeeManagement
                            employees={employees}
                            onAdd={handleAddEmployee}
                            onUpdate={handleUpdateEmployee}
                            onDelete={handleDeleteEmployee}
                        />
                        </TabsContent>

                        <TabsContent value="config" className="space-y-4">
                        <AppSettings
                            config={config}
                            onUpdate={handleUpdateConfig}
                        />
                        </TabsContent>
                    </Tabs>
                </div>

            </SidebarInset>
        </PrivateRoute>
    )
}