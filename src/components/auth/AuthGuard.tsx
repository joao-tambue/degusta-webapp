// src/components/auth/AuthGuard.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isAuthInitialized } = useAuthStore();

  useEffect(() => {
    if (isAuthInitialized && !isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthInitialized, isAuthenticated, router]);

  if (!isAuthInitialized) {
    return null; // ou <FullScreenSkeleton />
  }

  return <>{children}</>;
}