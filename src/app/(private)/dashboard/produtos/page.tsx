'use client'

import { useState } from 'react';
import { NavActions } from '@/components/nav-actions';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@radix-ui/react-separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import InventoryTable from '@/components/products/components/Inventory-table';
import { PermissionDenied } from '@/components/permissions/PermissionDenied';
import { useAuthStore } from '@/store/useAuthStore';
import { can } from '@/utils/permissions/rbac';

export default function Produtos () {
    const user = useAuthStore((s) => s.user);
    if (!can(user?.role ?? null, "PRODUCTS")) {
      return <PermissionDenied feature="Produtos" />;
    }

    const [title] = useState<string>("Produtos");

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
            <div className='px-6'>
              <section className='flex flex-col gap-5'>
                <div className="mb-4">
                  <InventoryTable />
                </div>
              </section>
            </div>
              
        </SidebarInset>
    )
}