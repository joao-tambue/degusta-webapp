"use client";

import { useEffect, useRef } from "react";
import { Order } from "@/components/order/types/recent-order";
import { useAuthStore } from "@/store/useAuthStore";
import { BASE_URL } from "@/constants/api";

type Props = {
  onCreate: (order: Order) => void;
  onUpdate: (order: Order) => void;
};

export function useOrderSSE({ onCreate, onUpdate }: Props) {
  const sourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    const url = `${BASE_URL}/sse/notifications/?token=${token}`;
    const source = new EventSource(url);
    sourceRef.current = source;

    source.addEventListener("order_created", (event) => {
      try {
        const data = JSON.parse(event.data);
        onCreate(data.order);
      } catch {
        console.warn("SSE: erro ao parsear order_created");
      }
    });

    source.addEventListener("order_updated", (event) => {
      try {
        const data = JSON.parse(event.data);
        onUpdate(data.order);
      } catch {
        console.warn("SSE: erro ao parsear order_updated");
      }
    });

    source.onerror = () => {};

    return () => {
      source.close();
      sourceRef.current = null;
    };
  }, [onCreate, onUpdate]);
}
