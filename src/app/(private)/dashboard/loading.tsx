import { SkeletonCardsStats } from "@/components/dashboard/components/SkeletonCardsStats";
import { SkeletonRecentOrders } from "@/components/dashboard/components/SkeletonRecentOrders";

export default function DashboardLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <section className="flex flex-col gap-5">
        <SkeletonCardsStats />
        <SkeletonRecentOrders />
      </section>
    </div>
  );
}
