"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";

export function useMeRefresh() {
  const userId = useAuthStore((state) => state.user?.id);
  const updateUser = useAuthStore((state) => state.updateUser);
  const { data: me } = useQuery({
    queryKey: ["me", userId],
    queryFn: () => authService.getMe(),
    enabled: userId !== undefined,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!me || me.id !== userId) return;
    const { name, email, phone, cargo, profile_picture, permissions } = me;
    updateUser({
      name,
      email,
      phone,
      cargo,
      profile_picture,
      permissions,
      ...(me.role && { role: me.role }),
    });
  }, [me, userId, updateUser]);
}
