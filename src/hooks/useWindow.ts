"use client";

import { useState } from "react";

export function useWindow<T = undefined>(initial?: T) {
  const [state, setState] = useState<{ open: boolean; key: number; item?: T }>({
    open: initial !== undefined,
    key: 0,
    item: initial,
  });

  return {
    ...state,
    show: (item?: T) =>
      setState(({ key }) => ({ open: true, key: key + 1, item })),
    close: () => setState((current) => ({ ...current, open: false })),
  };
}

export type WindowState<T> = ReturnType<typeof useWindow<T>>;
