"use client";

import { useQuery } from "@tanstack/react-query";
import { AdminStatsService } from "@/services/admin-stats.service";
import { likedProductsService } from "@/services/liked-products.service";
import { usersService } from "@/services/users.service";
import { httpStatus } from "@/utils/http";

function useOptionalList<T>(name: string, load: () => Promise<T[]>) {
  const query = useQuery({
    queryKey: ["admin-stats", "sales", name],
    queryFn: load,
    staleTime: 60_000,
    retry: (count, error) => count < 2 && httpStatus(error) !== 403,
  });

  return {
    items: Array.isArray(query.data) ? query.data : undefined,
    hidden: query.isError && !query.data && httpStatus(query.error) === 403,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
  };
}

export type OptionalList<T> = ReturnType<typeof useOptionalList<T>>;

export function useSalesLists() {
  return {
    sources: useOptionalList("sources", AdminStatsService.getSources),
    dishes: useOptionalList("dishes", likedProductsService.getAll),
    active: useOptionalList("active", usersService.getMostActive),
    quiet: useOptionalList("quiet", usersService.getLeastActive),
  };
}
