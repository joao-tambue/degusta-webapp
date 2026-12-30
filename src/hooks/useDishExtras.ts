"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  extrasService,
  type DishExtra,
  type DishExtraPayload,
} from "@/services/extras.service";

export function useDishExtras(dishId: number) {
  const queryClient = useQueryClient();
  const queryKey = ["dish-extras", dishId];
  const save = (change: (extras: DishExtra[]) => DishExtra[]) =>
    queryClient.setQueryData<DishExtra[]>(queryKey, (extras) =>
      change(extras ?? []),
    );

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const known = queryClient.getQueryData<DishExtra[]>(queryKey) ?? [];
      const extras = await extrasService.getAll(dishId);
      const missing = known.filter(
        (item) =>
          !item.is_active && !extras.some((extra) => extra.id === item.id),
      );
      return [...extras, ...missing];
    },
    gcTime: Infinity,
  });

  return {
    extras: query.data ?? [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
    create: async (payload: DishExtraPayload) => {
      const extra = await extrasService.create(dishId, payload);
      save((extras) => [...extras, extra]);
    },
    update: async (id: number, payload: Partial<DishExtraPayload>) => {
      const extra = await extrasService.update(id, payload);
      save((extras) =>
        extras.map((item) => (item.id === id ? { ...item, ...extra } : item)),
      );
    },
    setAvailable: async (id: number, available: boolean) => {
      const mark = (value: boolean) =>
        save((extras) =>
          extras.map((item) =>
            item.id === id ? { ...item, is_active: value } : item,
          ),
        );
      mark(available);
      try {
        await extrasService.update(id, { is_active: available });
      } catch (error) {
        mark(!available);
        throw error;
      }
    },
    remove: async (id: number) => {
      await extrasService.delete(id);
      save((extras) => extras.filter((item) => item.id !== id));
    },
  };
}
