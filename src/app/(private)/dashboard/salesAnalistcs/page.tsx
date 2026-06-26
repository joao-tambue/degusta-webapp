'use client'

import { useState } from 'react';
import { NavActions } from '@/components/nav-actions';
import { ChartItem } from '../../../../components/sales-analistics/components/chart';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@radix-ui/react-separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '@/components/ui/breadcrumb';
import { AnalyticsCardsStats } from '@/components/sales-analistics/components/analytics-cards-stats';
import { ChartPieSources } from '../../../../components/sales-analistics/components/chart-pie-label';
import { TopLikedProducts } from '@/components/sales-analistics/components/TopLikedProducts';
import { ActiveUsers } from '@/components/sales-analistics/components/ActiveUsers';

export default function SalesAnalyticsPage() {

  const [title] = useState<string>("Analise de Vendas");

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
        {/* the section of  cards with analitics and charts */}
       <section className='flex flex-col gap-5'>
          <AnalyticsCardsStats />
          <div className="flex flex-col md:flex-row lg:flex-row gap-[16px]">
            <ChartItem />
            <ChartPieSources />
          </div>

          <TopLikedProducts />

          <ActiveUsers />
       </section>
      </div>
    </SidebarInset>
  );
}
