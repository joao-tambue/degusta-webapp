"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export function useViewParam(param: string, value: string, fallback: string) {
  const params = useSearchParams();
  const [view, setView] = useState(() =>
    params.get("vista") === param ? value : fallback,
  );

  return [
    view,
    (next: string) => {
      setView(next);
      window.history.replaceState(
        null,
        "",
        next === value
          ? `${window.location.pathname}?vista=${param}`
          : window.location.pathname,
      );
    },
  ] as const;
}
