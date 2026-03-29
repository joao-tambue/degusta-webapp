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
// import ChartPieDonutText from "@/components/charts/chart-pie-donut-text";


// import SalesOverview from "@/components/ui/Overview";
import {RecentOrders} from "@/modules/general/dashboard/components/Recent-orders";
import { CardsStats } from "@/modules/general/dashboard/components/cards-stats/cards-stats";

export default function Page() {
  const [title] = useState<string>("Dashboard");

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
            <CardsStats />
          <div className="flex flex-col gap-[32px]">
            {/* <div className="flex flex-col md:flex-row lg:flex-row gap-[32px]">
              <SalesOverview />
              <ChartPieDonutText />
            </div> */}
            <div className="mb-4">
              <RecentOrders />
            </div>
          </div>
        </section>
      </div>
    </SidebarInset>
  )
}