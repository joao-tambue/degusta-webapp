import React from "react";
import { SkeletonCard } from "./SkeletonCard";

export function SkeletonCardsStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}