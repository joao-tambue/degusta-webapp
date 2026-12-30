"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import { productsService } from "@/services/products.service";

export function useDishPhotos() {
  const { data } = useQuery({
    queryKey: ["dish-photos"],
    queryFn: productsService.getAll,
    staleTime: 30 * 60_000,
  });
  const images = useMemo(
    () => new Map((data ?? []).map(({ id, image }) => [id, image])),
    [data],
  );

  return useCallback(
    (order: Order) =>
      (order.items ?? []).map(({ product }) => images.get(product) ?? null),
    [images],
  );
}
