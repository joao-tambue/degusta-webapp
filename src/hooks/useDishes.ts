"use client";

import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Product } from "@/components/products/types/product";
import { categoriesService } from "@/services/categories.service";
import {
  productsService,
  type CreateProductPayload,
  type UpdateProductPayload,
} from "@/services/products.service";
import { compareNames } from "@/utils/text";

export const DISHES_KEY = ["dishes"] as const;
export const CATEGORIES_KEY = ["categories"] as const;

const noDishes: Product[] = [];

export function useDishes() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: DISHES_KEY,
    queryFn: productsService.getAll,
    staleTime: 30_000,
  });
  const data = Array.isArray(query.data) ? query.data : noDishes;
  const dishes = useMemo(() => [...data].sort(compareNames), [data]);
  const reload = () => queryClient.invalidateQueries({ queryKey: DISHES_KEY });

  return {
    dishes,
    loading: query.isPending,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    create: async (payload: CreateProductPayload) => {
      await productsService.create(payload);
      await reload();
    },
    update: async (id: number, payload: UpdateProductPayload) => {
      await productsService.update(id, payload);
      await reload();
    },
    remove: async (id: number) => {
      await productsService.delete(id);
      queryClient.setQueryData<Product[]>(DISHES_KEY, (items) =>
        items?.filter((item) => item.id !== id),
      );
    },
  };
}

export function useDishCategories() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: categoriesService.getAll,
  });
  const reload = () =>
    queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });

  return {
    categories: Array.isArray(query.data) ? query.data : [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    create: async (name: string) => {
      await categoriesService.create({ name });
      await reload();
    },
    update: async (id: number, name: string) => {
      await categoriesService.update(id, { name });
      await reload();
    },
    remove: async (id: number) => {
      await categoriesService.delete(id);
      await reload();
      await queryClient.invalidateQueries({ queryKey: DISHES_KEY });
    },
  };
}
