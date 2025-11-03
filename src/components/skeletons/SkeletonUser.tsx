import React from "react";

export function SkeletonUser() {
  return (
    <div className="flex items-center gap-3 p-4 animate-pulse">
      {/* Avatar Skeleton */}
      <div className="w-10 h-10 rounded-full bg-gray-200"></div>

      {/* Nome e email Skeleton */}
      <div className="flex flex-col space-y-2">
        <div className="h-4 w-24 bg-gray-200 rounded"></div>
        <div className="h-3 w-32 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
}