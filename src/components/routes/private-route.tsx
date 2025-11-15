"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

interface Props {
  children: ReactNode;
  requireSuperAdmin?: boolean;
}

export const PrivateRoute = ({ children, requireSuperAdmin = false }: Props) => {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    } else if (requireSuperAdmin && user.role !== "SUPER_ADMIN") {
      router.push("/unauthorized");
    }
  }, [user, requireSuperAdmin, router]);

  if (!user || (requireSuperAdmin && user.role !== "SUPER_ADMIN")) return null;

  return <>{children}</>;
};