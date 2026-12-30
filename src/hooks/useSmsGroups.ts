"use client";

import { useMemo } from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  smsGroupsService,
  type SmsGroup,
  type SmsGroupMember,
} from "@/services/sms-groups.service";

const GROUPS_KEY = ["sms-groups"] as const;
const LIST_KEY = [...GROUPS_KEY, "list"] as const;
const countKey = (id: string) => [...GROUPS_KEY, "count", id] as const;
const membersKey = (id: string) => [...GROUPS_KEY, "members", id] as const;

export type CountedGroup = SmsGroup & { count?: number };

const created = ({ created_at }: SmsGroup): number =>
  created_at ? new Date(created_at).getTime() || 0 : 0;

export function useSmsGroups(enabled = true) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: LIST_KEY,
    queryFn: smsGroupsService.getAll,
    staleTime: 60_000,
    enabled,
  });
  const list = useMemo(
    () => [...(query.data ?? [])].sort((a, b) => created(b) - created(a)),
    [query.data],
  );
  const counts = useQueries({
    queries: list.map(({ id }) => ({
      queryKey: countKey(id),
      queryFn: async () => (await smsGroupsService.getPage(id)).total,
      staleTime: 60_000,
      enabled,
    })),
  });

  const reload = () =>
    queryClient.invalidateQueries({ queryKey: GROUPS_KEY });
  const reloadGroup = (id: string) =>
    Promise.all(
      [countKey(id), membersKey(id)].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );

  return {
    groups: list.map(
      (group, index): CountedGroup => ({ ...group, count: counts[index]?.data }),
    ),
    loading: query.isPending,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    create: async (name: string, userIds: number[]) => {
      const group = await smsGroupsService.create(name);
      try {
        await smsGroupsService.addMembers(group.id, userIds);
      } catch (error) {
        await smsGroupsService.remove(group.id).catch(() => undefined);
        throw error;
      } finally {
        void reload();
      }
    },
    add: async (id: string, userIds: number[]) => {
      await smsGroupsService.addMembers(id, userIds);
      await reloadGroup(id);
    },
    take: async (id: string, member: SmsGroupMember) => {
      await smsGroupsService.removeMember(id, member.id);
      queryClient.setQueryData<SmsGroupMember[]>(membersKey(id), (members) =>
        members?.filter((item) => item.id !== member.id),
      );
      queryClient.setQueryData<number>(countKey(id), (count) =>
        count === undefined ? undefined : Math.max(0, count - 1),
      );
    },
    remove: async (id: string) => {
      await smsGroupsService.remove(id);
      queryClient.setQueryData<SmsGroup[]>(LIST_KEY, (groups) =>
        groups?.filter((group) => group.id !== id),
      );
    },
  };
}

export type SmsGroupList = ReturnType<typeof useSmsGroups>;

export function useSmsGroupMembers(id: string, enabled = true) {
  const query = useQuery({
    queryKey: membersKey(id),
    queryFn: () => smsGroupsService.getMembers(id),
    staleTime: 60_000,
    enabled: enabled && Boolean(id),
  });

  return {
    members: query.data ?? [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    refresh: () => void query.refetch(),
  };
}
