// src/components/auth/AuthGuard.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/modules/auth/store/auth.store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthInitialized = useAuthStore((s) => s.isAuthInitialized);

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
