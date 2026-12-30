"use client";

import { useSyncExternalStore } from "react";

const query = "(min-width: 1024px)";

const media = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query)
    : null;

export const isDesktop = (): boolean => media()?.matches ?? true;

function subscribe(onChange: () => void) {
  const list = media();
  list?.addEventListener("change", onChange);
  return () => list?.removeEventListener("change", onChange);
}

export const useIsDesktop = (): boolean =>
  useSyncExternalStore(subscribe, isDesktop, () => true);
