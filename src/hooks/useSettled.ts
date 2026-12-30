"use client";

import { useEffect, useState } from "react";

export function useSettled<T>(value: T, wait = 300): T {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), wait);
    return () => clearTimeout(timer);
  }, [value, wait]);

  return settled;
}
