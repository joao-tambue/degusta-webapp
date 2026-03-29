"use client";

import { useEffect, useRef } from "react";
import { Order } from "@/modules/general/order/types/recent-order";

type Props = {
  onCreate: (order: Order) => void;
  onUpdate: (order: Order) => void;
};

export function useOrderSocket({ onCreate, onUpdate }: Props) {
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("wss://degusta.onrender.com/ws/notifications/");

    socketRef.current = ws;

    ws.onopen = () => {
      console.log("WS conectado");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.event === "order_created") {
        onCreate(data.order);
      }

      if (data.event === "order_updated") {
        onUpdate(data.order);
      }
    };

    ws.onerror = (err) => {
      console.error("WS erro:", err);
    };

    ws.onclose = () => {
      console.log("WS fechado");
    };

    return () => {
      ws.close();
    };
  }, [onCreate, onUpdate]);
}