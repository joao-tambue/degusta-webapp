"use client";

import { useQuery } from "@tanstack/react-query";
import { MotoboysService } from "@/services/motoboys.service";
import { httpStatus } from "@/utils/http";

export function useCouriers(enabled: boolean) {
  const query = useQuery({
    queryKey: ["couriers"],
    queryFn: MotoboysService.getAll,
    enabled,
    staleTime: 60_000,
    retry: (count, error) => count < 2 && httpStatus(error) !== 403,
  });

  return {
    couriers: query.data ?? [],
    loading: query.isPending,
    failed: query.isError,
    forbidden: httpStatus(query.error) === 403,
    refresh: () => void query.refetch(),
  };
}
