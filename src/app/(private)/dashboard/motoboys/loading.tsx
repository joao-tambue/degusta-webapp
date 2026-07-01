import { SkeletonMotoboysTable } from "@/components/motoboy/components/SkeletonMotoboysTable";

export default function MotoboysLoading() {
  return (
    <div className="bg-[#F8F8F8] min-h-screen p-6">
      <div className="h-14 mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="bg-white rounded-lg border p-4">
        <SkeletonMotoboysTable />
      </div>
    </div>
  );
}
