import { SkeletonOrdersTable } from "@/components/skeletons/SkeletonOrdersTable";

export default function OrdersLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <SkeletonOrdersTable />
    </div>
  );
}
