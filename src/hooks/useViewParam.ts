"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export function useViews(names: Record<string, string>, fallback: string) {
  const param = useSearchParams().get("vista");
  const linked =
    Object.keys(names).find((key) => names[key] === param) ?? fallback;
  const [view, setView] = useState(linked);
  const [seen, setSeen] = useState(param);
  if (param !== seen) {
    setSeen(param);
    setView(linked);
  }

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
