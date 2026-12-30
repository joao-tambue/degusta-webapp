"use client";

import { useState } from "react";

export function useWindow<T = undefined>() {
  const [state, setState] = useState<{ open: boolean; key: number; item?: T }>({
    open: false,
    key: 0,
  });

  return {
    ...state,
    show: (item?: T) =>
      setState(({ key }) => ({ open: true, key: key + 1, item })),
    close: () => setState((current) => ({ ...current, open: false })),
  };
}

export type WindowState<T> = ReturnType<typeof useWindow<T>>;
