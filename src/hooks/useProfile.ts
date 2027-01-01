"use client";

import { useQueryClient } from "@tanstack/react-query";
import { authService, type ProfileChange } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import { roleLabel } from "@/utils/permissions/roles";
import { lowerFirst } from "@/utils/text";
import { useCan } from "./useCan";
import { USERS_KEY, useUsers } from "./useUsers";

export type { ProfileChange };

export function useProfile(active: boolean) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const seesTeam = useCan("SETTINGS");
  const { users } = useUsers(
    active && !user?.cargo && seesTeam,
  );

  const job = user?.cargo || users.find(({ id }) => id === user?.id)?.cargo;
  const role = user?.role ? roleLabel(user.role) : "Equipa Degusta";

  return {
    user,
    description: job ? `${job}, ${lowerFirst(role)}` : role,
    save: async (change: ProfileChange) => {
      if (!user) throw new Error("Sessão em falta");
      updateUser(await authService.updateMe(user.id, change));
      void queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  };
}
