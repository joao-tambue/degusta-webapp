import { SkeletonCardsStats } from "@/components/dashboard/components/SkeletonCardsStats";

export default function SalesAnalyticsLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <section className="flex flex-col gap-5">
        <SkeletonCardsStats />
        <div className="flex flex-col md:flex-row gap-4">
          <div className="bg-white rounded-lg w-full h-[300px] animate-pulse" />
          <div className="bg-white rounded-lg w-full max-w-[360px] h-[300px] animate-pulse" />
        </div>
        <div className="bg-white rounded-lg h-64 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg h-48 animate-pulse" />
          <div className="bg-white rounded-lg h-48 animate-pulse" />
        </div>
      </section>
    </div>
  );
}
