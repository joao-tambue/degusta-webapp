"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import { productsService } from "@/services/products.service";
import { DISHES_KEY } from "./useDishes";

export function useDishPhotos() {
  const { data } = useQuery({
    queryKey: DISHES_KEY,
    queryFn: productsService.getAll,
    staleTime: 30 * 60_000,
  });
  const images = useMemo(
    () => new Map((data ?? []).map(({ id, image }) => [id, image])),
    [data],
  );

  return useCallback(
    (order: Order) =>
      (order.items ?? []).map(({ product }) =>
        product === null ? null : (images.get(product) ?? null),
      ),
    [images],
  );
}
