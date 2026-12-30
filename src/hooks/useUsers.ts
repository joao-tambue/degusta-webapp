"use client";

import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users.service";
import { httpStatus } from "@/utils/http";

export const USERS_KEY = ["users"] as const;

export function useUsers(enabled = true) {
  const query = useQuery({
    queryKey: [...USERS_KEY, "all"],
    queryFn: usersService.getAll,
    staleTime: 60_000,
    enabled,
    retry: (count, error) => count < 2 && httpStatus(error) !== 403,
  });

  return {
    users: query.data ?? [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    forbidden: httpStatus(query.error) === 403,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
  };
}
