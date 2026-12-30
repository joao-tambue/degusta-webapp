"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MotoboysService,
  type CourierPayload,
} from "@/services/motoboys.service";
import { httpStatus } from "@/utils/http";

const COURIERS_KEY = ["couriers"] as const;

export function useCouriers(enabled = true) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: COURIERS_KEY,
    queryFn: MotoboysService.getAll,
    enabled,
    staleTime: 60_000,
    retry: (count, error) => count < 2 && httpStatus(error) !== 403,
  });
  const andReload = async (change: Promise<unknown>) => {
    await change;
    await queryClient.invalidateQueries({ queryKey: COURIERS_KEY });
  };

  return {
    couriers: query.data ?? [],
    loading: query.isPending,
    failed: query.isError,
    forbidden: httpStatus(query.error) === 403,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    create: (payload: CourierPayload) =>
      andReload(MotoboysService.create(payload)),
    update: (id: string, payload: CourierPayload) =>
      andReload(MotoboysService.update(id, payload)),
    remove: (id: string) => andReload(MotoboysService.delete(id)),
  };
}
