"use client";

import { useQuery } from "@tanstack/react-query";
import { AdminStatsService } from "@/services/admin-stats.service";
import { isRefused } from "@/utils/http";
import { useCan } from "./useCan";

const retry = (count: number, error: unknown) => count < 2 && !isRefused(error);

export function useHomeStats() {
  const seesDay = useCan("DAY_STATS");
  const seesWeek = useCan("WEEK_STATS");
  const daily = useQuery({
    queryKey: ["admin-stats", "home", "daily"],
    queryFn: AdminStatsService.getDaily,
    enabled: ({ state }) => seesDay && !isRefused(state.error),
    retry,
  });
  const weekly = useQuery({
    queryKey: ["admin-stats", "home", "weekly"],
    queryFn: AdminStatsService.getWeekly,
    enabled: ({ state }) => seesWeek && !isRefused(state.error),
    retry,
  });

  return {
    daily: seesDay ? daily.data?.cards : undefined,
    weekly: seesWeek ? weekly.data?.cards : undefined,
    seesDay: seesDay && !isRefused(daily.error),
    seesWeek: seesWeek && !isRefused(weekly.error),
    loading: (seesDay && daily.isPending) || (seesWeek && weekly.isPending),
  };
}
