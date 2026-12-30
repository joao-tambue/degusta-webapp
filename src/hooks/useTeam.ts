"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminService, type RegisterAdminData } from "@/services/admin.service";
import { rolesService, type CreateRoleDTO } from "@/services/roles.service";
import { httpStatus } from "@/utils/http";
import { USERS_KEY, useUsers } from "./useUsers";

const ROLES_KEY = ["roles"] as const;

async function loadRoles() {
  const [roles, permissions] = await Promise.all([
    rolesService.getAll(),
    rolesService.getPermissions(),
  ]);
  return { roles, permissions };
}

export function useTeam() {
  const queryClient = useQueryClient();
  const list = useUsers();
  const andReload = async (change: Promise<unknown>) => {
    await change;
    await queryClient.invalidateQueries({ queryKey: USERS_KEY });
  };

  return {
    ...list,
    people: list.users
      .filter(({ role, is_staff }) => role || is_staff)
      .sort((a, b) => a.id - b.id),
    register: (data: RegisterAdminData) =>
      andReload(adminService.register(data)),
    remove: (id: number) => andReload(adminService.delete(id)),
  };
}

export function useRoleList() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ROLES_KEY,
    queryFn: loadRoles,
    staleTime: 60_000,
    retry: (count, error) => count < 2 && httpStatus(error) !== 403,
  });
  const andReload = async (change: Promise<unknown>) => {
    await change;
    await queryClient.invalidateQueries({ queryKey: ROLES_KEY });
  };

  return {
    roles: query.data?.roles ?? [],
    permissions: query.data?.permissions ?? [],
    loading: query.isPending,
    failed: query.isError && !query.data,
    forbidden: httpStatus(query.error) === 403,
    refresh: () => void query.refetch(),
    refreshing: query.isFetching,
    create: (payload: CreateRoleDTO) => andReload(rolesService.create(payload)),
    update: (id: number, payload: CreateRoleDTO) =>
      andReload(rolesService.update(id, payload)),
    remove: (id: number) => andReload(rolesService.delete(id)),
  };
}

export type Team = ReturnType<typeof useTeam>;
export type RoleList = ReturnType<typeof useRoleList>;
