"use client";

import { useQuery } from "@tanstack/react-query";
import { AdminStatsService } from "@/services/admin-stats.service";
import { httpStatus } from "@/utils/http";

const retry = (count: number, error: unknown) =>
  count < 2 && httpStatus(error) !== 403;

export function useHomeStats() {
  const daily = useQuery({
    queryKey: ["admin-stats", "home", "daily"],
    queryFn: AdminStatsService.getDaily,
    retry,
  });
  const weekly = useQuery({
    queryKey: ["admin-stats", "home", "weekly"],
    queryFn: AdminStatsService.getWeekly,
    retry,
  });

  return {
    daily: daily.data?.cards,
    weekly: weekly.data?.cards,
    loading: daily.isPending || weekly.isPending,
  };
}
