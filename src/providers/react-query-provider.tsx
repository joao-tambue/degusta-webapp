"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRef } from "react";

export function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = useRef(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 min
            gcTime: 10 * 60 * 1000, // 10 min (antes garbageCollectionTime)
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      })
  ).current();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
