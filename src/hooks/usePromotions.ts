"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  couponsService,
  type CreateCouponDTO,
} from "@/services/coupons.service";
import {
  promotionsService,
  type DishChange,
  type PromotionPayload,
} from "@/services/promotions.service";
import { httpStatus } from "@/utils/http";

const PROMOTIONS_KEY = ["promotions"] as const;
const COUPONS_KEY = ["coupons"] as const;

const retry = (count: number, error: unknown) =>
  count < 2 && httpStatus(error) !== 403;

function useList<T>(
  queryKey: readonly string[],
  load: () => Promise<T[]>,
  enabled = true,
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey,
    queryFn: load,
    staleTime: 30_000,
    enabled,
    retry,
  });

  return {
    items: Array.isArray(query.data) ? query.data : [],
    state: {
      loading: query.isPending,
      forbidden: httpStatus(query.error) === 403,
      failed: query.isError && !query.data,
      refresh: () => void query.refetch(),
      refreshing: query.isFetching,
    },
    andReload: async <R>(change: Promise<R>): Promise<R> => {
      const result = await change.catch((error: unknown) => {
        void queryClient.invalidateQueries({ queryKey });
        throw error;
      });
      await queryClient.invalidateQueries({ queryKey });
      return result;
    },
  };
}

export function usePromotions(enabled = true) {
  const { items, state, andReload } = useList(
    PROMOTIONS_KEY,
    promotionsService.getAll,
    enabled,
  );

  return {
    promotions: items,
    ...state,
    create: (payload: PromotionPayload) =>
      andReload(promotionsService.create(payload)),
    update: (id: number, payload: PromotionPayload) =>
      andReload(promotionsService.update(id, payload)),
    setEnabled: (id: number, enabled: boolean) =>
      andReload(promotionsService.setEnabled(id, enabled)),
    changeDishes: (id: number, change: DishChange) =>
      andReload(promotionsService.changeDishes(id, change)),
    remove: (id: number) => andReload(promotionsService.delete(id)),
  };
}

export type PromotionList = ReturnType<typeof usePromotions>;
export type CouponList = ReturnType<typeof useCouponList>;

export function useCouponList() {
  const { items, state, andReload } = useList(
    COUPONS_KEY,
    couponsService.getAll,
  );

  return {
    coupons: items,
    ...state,
    create: (payload: CreateCouponDTO) =>
      andReload(couponsService.create(payload)),
    update: (id: number, payload: Partial<CreateCouponDTO>) =>
      andReload(couponsService.update(id, payload)),
    remove: (id: number) => andReload(couponsService.delete(id)),
  };
}
