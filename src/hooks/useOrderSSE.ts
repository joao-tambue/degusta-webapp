"use client";

import { useCallback, useEffect, useRef } from "react";
import { Order } from "@/components/order/types/recent-order";
import { useAuthStore } from "@/store/useAuthStore";
import { BASE_URL } from "@/constants/api";

type Props = {
  onCreate: (order: Order) => void;
  onUpdate: (order: Order) => void;
};

export function useOrderSSE({ onCreate, onUpdate }: Props) {
  const sourceRef = useRef<EventSource | null>(null);

  const stableOnCreate = useCallback(onCreate, [onCreate]);
  const stableOnUpdate = useCallback(onUpdate, [onUpdate]);

  useEffect(() => {
    const token = useAuthStore.getState().accessToken;
    if (!token) return;

    const url = `${BASE_URL}/sse/notifications/?token=${token}`;
    const source = new EventSource(url);
    sourceRef.current = source;

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.event === "order_created") {
          stableOnCreate(data.order);
        }

        if (data.event === "order_updated") {
          stableOnUpdate(data.order);
        }
      } catch {
        console.warn("SSE: erro ao parsear evento de pedido");
      }
    };

    source.onerror = () => {};

    return () => {
      source.close();
      sourceRef.current = null;
    };
  }, [stableOnCreate, stableOnUpdate]);
}
