"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@radix-ui/react-separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { SkeletonCardsStats } from "@/components/dashboard/components/SkeletonCardsStats";
import { ChartSkeleton } from "@/components/sales-analistics/components/chart-skeleton";
import { ChartPieSkeleton } from "@/components/sales-analistics/components/chart-pie-skeleton";

const NavActions = dynamic(
  () => import("@/components/nav-actions").then((m) => ({ default: m.NavActions })),
  { ssr: false }
);

const AnalyticsCardsStats = dynamic(
  () =>
    import(
      "@/components/sales-analistics/components/analytics-cards-stats"
    ).then((m) => ({ default: m.AnalyticsCardsStats })),
  { loading: () => <SkeletonCardsStats />, ssr: false }
);

const ChartItem = dynamic(
  () =>
    import(
      "../../../../components/sales-analistics/components/chart"
    ).then((m) => ({ default: m.ChartItem })),
  { loading: () => <ChartSkeleton />, ssr: false }
);

const ChartPieSources = dynamic(
  () =>
    import(
      "../../../../components/sales-analistics/components/chart-pie-label"
    ).then((m) => ({ default: m.ChartPieSources })),
  { loading: () => <ChartPieSkeleton />, ssr: false }
);

const TopLikedProducts = dynamic(
  () =>
    import(
      "@/components/sales-analistics/components/TopLikedProducts"
    ).then((m) => ({ default: m.TopLikedProducts })),
  { ssr: false }
);

const ActiveUsers = dynamic(
  () =>
    import("@/components/sales-analistics/components/ActiveUsers").then(
      (m) => ({ default: m.ActiveUsers })
    ),
  { ssr: false }
);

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
      <div className="px-6">
        <section className="flex flex-col gap-5">
          <Suspense fallback={<SkeletonCardsStats />}>
            <AnalyticsCardsStats />
          </Suspense>
          <div className="flex flex-col md:flex-row lg:flex-row gap-[16px]">
            <Suspense fallback={<ChartSkeleton />}>
              <ChartItem />
            </Suspense>
            <Suspense fallback={<ChartPieSkeleton />}>
              <ChartPieSources />
            </Suspense>
          </div>

          <Suspense
            fallback={
              <div className="bg-white rounded-lg p-5 h-40 animate-pulse" />
            }
          >
            <TopLikedProducts />
          </Suspense>

          <Suspense
            fallback={
              <div className="bg-white rounded-lg p-5 h-40 animate-pulse" />
            }
          >
            <ActiveUsers />
          </Suspense>
        </section>
      </div>
    </SidebarInset>
  );
}
