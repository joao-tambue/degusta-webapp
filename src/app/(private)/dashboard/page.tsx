"use client";

import { useState, Suspense, lazy } from "react";
import dynamic from "next/dynamic";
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
import { SkeletonCardsStats } from "@/components/dashboard/components/SkeletonCardsStats";
import { SkeletonRecentOrders } from "@/components/dashboard/components/SkeletonRecentOrders";

const NavActions = dynamic(
  () => import("@/components/nav-actions").then((m) => ({ default: m.NavActions })),
  { ssr: false }
);

const CardsStats = dynamic(
  () =>
    import("@/components/dashboard/components/cards-stats/cards-stats").then(
      (m) => ({ default: m.CardsStats })
    ),
  { loading: () => <SkeletonCardsStats />, ssr: false }
);

const RecentOrders = dynamic(
  () =>
    import("@/components/dashboard/components/Recent-orders").then(
      (m) => ({ default: m.RecentOrders })
    ),
  { loading: () => <SkeletonRecentOrders />, ssr: false }
);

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

      <div className="px-6">
        <section className="flex flex-col gap-5">
          <Suspense fallback={<SkeletonCardsStats />}>
            <CardsStats />
          </Suspense>
          <div className="flex flex-col gap-[32px]">
            <div className="mb-4">
              <Suspense fallback={<SkeletonRecentOrders />}>
                <RecentOrders />
              </Suspense>
            </div>
          </div>
        </section>
      </div>
    </SidebarInset>
  );
}
