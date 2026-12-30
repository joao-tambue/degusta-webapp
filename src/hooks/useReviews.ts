"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { reviewsService, type Review } from "@/services/reviews.service";
import { httpStatus } from "@/utils/http";
import { filterParams, type ReviewFilter } from "@/utils/reviews";
import { useSettled } from "./useSettled";

export const REVIEWS_KEY = ["reviews"] as const;
export const REVIEWS_PAGE_SIZE = 7;

const MOBILE_PAGE_SIZE = 20;

const retry = (count: number, error: unknown) =>
  count < 2 && ![403, 404].includes(httpStatus(error) ?? 0);

export function useReviews(desktop: boolean, enabled: boolean) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [page, setPage] = useState(0);
  const text = useSettled(search.trim());
  const params = { ...filterParams[filter], ...(text && { q: text }) };

  const paged = useQuery({
    queryKey: [...REVIEWS_KEY, "page", params, page],
    queryFn: () =>
      reviewsService.getPage({
        ...params,
        page: page + 1,
        page_size: REVIEWS_PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: enabled && desktop,
    retry,
  });
  const scrolled = useInfiniteQuery({
    queryKey: [...REVIEWS_KEY, "scroll", params],
    queryFn: ({ pageParam }) =>
      reviewsService.getPage({
        ...params,
        page: pageParam,
        page_size: MOBILE_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      pages.length * MOBILE_PAGE_SIZE < last.count
        ? pages.length + 1
        : undefined,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    enabled: enabled && !desktop,
    retry,
  });

  const query = desktop ? paged : scrolled;
  const pages = desktop
    ? paged.data && [paged.data]
    : scrolled.data && scrolled.data.pages;
  const found = new Map(
    pages?.flatMap(({ results }) => results).map((item) => [item.id, item]),
  );
  const reviews = [...found.values()];

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };
  const changeFilter = (value: ReviewFilter) => {
    setFilter(value);
    setPage(0);
  };

  return {
    reviews,
    total: pages?.[0]?.count ?? 0,
    page,
    setPage,
    search,
    text,
    setSearch: changeSearch,
    filter,
    setFilter: changeFilter,
    filtered: filter !== "all" || text !== "",
    clear: () => {
      changeSearch("");
      changeFilter("all");
    },
    loading: query.isPending,
    updating: query.isPlaceholderData || text !== search.trim(),
    failed: query.isError && !query.data,
    forbidden: httpStatus(query.error) === 403,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    hasMore: !desktop && scrolled.hasNextPage,
    loadingMore: scrolled.isFetchingNextPage,
    loadMore: () => void scrolled.fetchNextPage(),
    setVisible: async (review: Review, visible: boolean, reason?: string) => {
      await reviewsService.setVisible(review.id, visible, reason);
      const leaves = filter === "hidden" && visible;
      if (leaves && page > 0 && reviews.length === 1) setPage(page - 1);
      void queryClient.invalidateQueries({ queryKey: REVIEWS_KEY });
    },
  };
}

export type ReviewList = ReturnType<typeof useReviews>;
