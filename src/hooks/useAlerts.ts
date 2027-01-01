"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Order } from "@/components/order/types/recent-order";
import { KITCHEN_HREF, ORDERS_HREF } from "@/data/side-bar-data";
import {
  canNotify,
  connectPush,
  disconnectPush,
  noticesAllowed,
  showOrderNotice,
} from "@/lib/browser-notices";
import { playOrderSound } from "@/lib/order-sound";
import { panelToast } from "@/lib/panel-toast";
import { useAlertStore } from "@/store/useAlertStore";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice } from "@/components/painel/format";
import { useCan } from "./useCan";
import { useKitchenSlips } from "./useKitchen";
import { useOrders } from "./useOrders";

function watchFocus(onChange: () => void) {
  window.addEventListener("focus", onChange);
  return () => window.removeEventListener("focus", onChange);
}

export function useAlertSettings() {
  const { sound, notices, asked, set } = useAlertStore();
  const [busy, setBusy] = useState(false);
  const supported = useSyncExternalStore(watchFocus, canNotify, () => false);
  const allowed = useSyncExternalStore(watchFocus, noticesAllowed, () => false);

  async function turnNotices(on: boolean) {
    if (busy) return;
    if (!on) {
      set({ notices: false });
      await disconnectPush().catch(() => undefined);
      return;
    }
    setBusy(true);
    try {
      const answer = await Notification.requestPermission();
      if (answer === "granted") {
        set({ notices: true, asked: true });
      } else if (answer === "denied") {
        set({ asked: true });
        panelToast.error(
          "O browser está a bloquear os avisos",
          "Permite as notificações nas definições deste site e tenta outra vez.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return {
    supported,
    sound,
    notices: notices && allowed,
    asked,
    busy,
    turnSound: (on: boolean) => {
      set({ sound: on });
      if (on) void playOrderSound();
    },
    turnNotices,
    later: () => set({ asked: true }),
  };
}

export function useOrderArea(): string | null {
  const seesOrders = useCan("ORDERS");
  const { forbidden } = useOrders();
  const kitchen = useKitchenSlips();
  if (seesOrders && !forbidden) return ORDERS_HREF;
  return kitchen.forbidden ? null : KITCHEN_HREF;
}

export function usePushConnection() {
  const router = useRouter();
  const userId = useAuthStore((state) => state.user?.id);
  const notices = useAlertStore((state) => state.notices);

  useEffect(() => {
    if (!notices || userId === undefined || !noticesAllowed()) return;
    connectPush().catch(() => undefined);
  }, [notices, userId]);

  useEffect(
    () =>
      useAuthStore.subscribe((now, before) => {
        if (before.user && !now.user) {
          disconnectPush().catch(() => undefined);
        }
      }),
    [],
  );

  useEffect(() => {
    if (!canNotify()) return;
    const open = ({ data }: MessageEvent) => {
      if (data?.type === "degusta:abrir") router.push(data.url);
    };
    navigator.serviceWorker.addEventListener("message", open);
    return () => navigator.serviceWorker.removeEventListener("message", open);
  }, [router]);
}

export async function alertNewOrder(order: Order | null, url: string) {
  const { sound, notices } = useAlertStore.getState();
  const played = sound && (await playOrderSound());
  if (!order || !notices || !document.hidden) return;
  await showOrderNotice({
    id: order.id,
    text: `Pedido ${order.id}, ${formatPrice(order.total ?? 0)}`,
    url,
    silent: played || !sound,
  });
}
