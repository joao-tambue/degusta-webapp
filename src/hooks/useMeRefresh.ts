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
  });

  useEffect(() => {
    if (!me || me.id !== userId) return;
    const { name, email, phone, cargo, profile_picture } = me;
    updateUser({ name, email, phone, cargo, profile_picture });
  }, [me, userId, updateUser]);
}
