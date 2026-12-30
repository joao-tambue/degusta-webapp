"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export function useViews(names: Record<string, string>, fallback: string) {
  const params = useSearchParams();
  const [view, setView] = useState(
    () =>
      Object.keys(names).find((key) => names[key] === params.get("vista")) ??
      fallback,
  );

  return [
    view,
    (next: string) => {
      setView(next);
      window.history.replaceState(
        null,
        "",
        names[next]
          ? `${window.location.pathname}?vista=${names[next]}`
          : window.location.pathname,
      );
    },
  ] as const;
}

export const useViewParam = (param: string, value: string, fallback: string) =>
  useViews({ [value]: param }, fallback);
