"use client";

import { Flame, TrendingUp } from "lucide-react";
import { useLikedProducts } from "@/hooks/use-liked-products";
import { Skeleton } from "@/components/ui/skeleton";

function TopLikedProductsSkeleton() {
  return (
    <div className="bg-white rounded-lg p-5 flex flex-col gap-4">
      <Skeleton className="h-5 w-48" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-7 h-5 rounded" />
            <Skeleton className="flex-1 h-4 rounded" />
            <Skeleton className="w-16 h-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopLikedProducts() {
  const { data, isLoading, error } = useLikedProducts();

  if (isLoading) return <TopLikedProductsSkeleton />;

  if (error || !data.length) {
    return (
      <div className="bg-white rounded-lg p-5 flex items-center justify-center h-40">
        <p className="text-sm text-gray-400">
          {error ? "Não foi possível carregar os dados." : "Nenhum produto encontrado."}
        </p>
      </div>
    );
  }

  const max = data[0].total;

  return (
    <div className="bg-white rounded-lg py-5 px-5 flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <h2 className="text-sm sm:text-base font-semibold">
            Pratos mais requisitados
          </h2>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
          <TrendingUp className="w-4 h-4" />
          <span>Top {data.length}</span>
        </div>
      </div>

      <ul className="flex flex-col gap-3">
        {data.map((item, index) => {
          const barWidth = Math.round((item.total / max) * 100);
          const isTop = index === 0;

          return (
            <li key={item.product_id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-xs font-bold w-5 text-center shrink-0 ${
                      isTop ? "text-[#FF8901]" : "text-gray-400"
                    }`}
                  >
                    #{index + 1}
                  </span>

                  <span className="font-medium text-gray-800 truncate">
                    {item.name}
                  </span>

                  {isTop && (
                    <Flame className="w-4 h-4 text-[#FF8901] shrink-0" />
                  )}
                </div>

                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                    isTop
                      ? "bg-orange-100 text-[#FF8901]"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {item.total}x
                </span>
              </div>

              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden ml-7">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isTop ? "bg-[#FF8901]" : "bg-gray-300"
                  }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-gray-400 text-right">
        Baseado no total de pedidos acumulados
      </p>
    </div>
  );
}