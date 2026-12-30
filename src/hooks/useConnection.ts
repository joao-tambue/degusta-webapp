"use client";

import { useState, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function useConnection(unreachable: boolean) {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  const lost = !online || unreachable;
  const [since, setSince] = useState<number | null>(null);

  if (lost && since === null) setSince(Date.now());
  if (!lost && since !== null) setSince(null);

  return { online, since };
}
