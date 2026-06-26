"use client";

import { TrendingUp, TrendingDown, User } from "lucide-react";
import { useActiveUsers } from "@/hooks/useActiveUsers";
import { Skeleton } from "@/components/ui/skeleton";

function ActiveUsersSkeleton() {
  return (
    <div className="bg-white rounded-lg p-5 flex flex-col gap-4">
      <Skeleton className="h-5 w-48" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-7 h-7 rounded-full" />
            <Skeleton className="flex-1 h-4 rounded" />
            <Skeleton className="w-12 h-5 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActiveUsers() {
  const { mostActive, mostActiveLoading, leastActive, leastActiveLoading } = useActiveUsers();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white rounded-lg py-5 px-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-500" />
          <h2 className="text-sm sm:text-base font-semibold">
            Clientes mais ativos
          </h2>
        </div>

        {mostActiveLoading ? (
          <ActiveUsersSkeleton />
        ) : mostActive.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Nenhum dado disponível</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {mostActive.map((user, index) => (
              <li key={user.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-gray-400 w-5 shrink-0 text-center">
                    #{index + 1}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-[#FF8901]" />
                  </div>
                  <span className="font-medium text-gray-800 truncate">{user.name}</span>
                </div>
                <span className="text-xs font-semibold text-green-600 shrink-0 ml-2">
                  {user.total_orders} pedidos
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white rounded-lg py-5 px-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-red-400" />
          <h2 className="text-sm sm:text-base font-semibold">
            Clientes menos ativos
          </h2>
        </div>

        {leastActiveLoading ? (
          <ActiveUsersSkeleton />
        ) : leastActive.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Nenhum dado disponível</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {leastActive.map((user, index) => (
              <li key={user.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-gray-400 w-5 shrink-0 text-center">
                    #{index + 1}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                  <span className="font-medium text-gray-800 truncate">{user.name}</span>
                </div>
                <span className="text-xs font-semibold text-gray-500 shrink-0 ml-2">
                  {user.total_orders} pedidos
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
