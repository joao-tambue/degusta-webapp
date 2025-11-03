import React from "react";

export function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow animate-pulse">
      <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded mb-3"></div>
      <div className="h-6 w-32 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
      <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded"></div>
    </div>
  );
}