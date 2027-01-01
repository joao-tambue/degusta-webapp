"use client";

import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Order } from "@/components/order/types/recent-order";
import {
  MAX_READ_KEYS,
  noticesService,
  type ServerNotice,
} from "@/services/notices.service";
import { useAuthStore } from "@/store/useAuthStore";
import { useNoticeStore } from "@/store/useNoticeStore";
import {
  deliveredKey,
  deliveredNotices,
  needsStock,
  newOrderNotices,
  ORDER_PREFIX,
  orderKey,
  promotionNotices,
  serverNotices,
  STOCK_PREFIX,
  stockKey,
  stockNotices,
  type Notice,
} from "@/utils/notices";
import { inStage } from "@/utils/orders";
import { useCan } from "./useCan";
import { useDishes } from "./useDishes";
import { useOrders } from "./useOrders";
import { usePromotions } from "./usePromotions";

export const NOTICES_KEY = ["notices"] as const;

const LATEST_KEY = [...NOTICES_KEY, "latest"] as const;

const readKeys = (userId?: number) => [...NOTICES_KEY, "read", userId] as const;

const useReadKeys = (userId?: number) =>
  useQuery({
    queryKey: readKeys(userId),
    queryFn: noticesService.getReadKeys,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    enabled: userId !== undefined,
  });

export function useReadSync() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const readBy = useNoticeStore((state) => state.readBy);
  const forget = useNoticeStore((state) => state.forget);
  const { data: saved, dataUpdatedAt } = useReadKeys(userId);

  const waiting =
    saved && userId !== undefined
      ? Object.keys(readBy)
          .filter((key) => readBy[key].includes(userId))
          .sort()
          .slice(0, MAX_READ_KEYS)
          .join(" ")
      : "";

  useEffect(() => {
    if (!waiting || userId === undefined) return;
    const sent = waiting.split(" ");
    const queryKey = readKeys(userId);
    noticesService
      .saveReadKeys(sent)
      .then(async (keys) => {
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData<string[]>(queryKey, (current) => [
          ...new Set([...(current ?? []), ...keys]),
        ]);
        forget(sent, userId);
      })
      .catch(() => undefined);
  }, [waiting, dataUpdatedAt, userId, queryClient, forget]);
}

export function useDeliveryLog() {
  const { orders } = useOrders();
  const log = useNoticeStore((state) => state.log);
  const waiting = useRef(new Set<string>());

  useEffect(() => {
    const isDelivered = (order: Order) => inStage(order, "delivered");
    orders
      .filter((order) => isDelivered(order))
      .map(deliveredKey)
      .filter((key) => waiting.current.has(key))
      .forEach((key) => log(key, Date.now()));
    waiting.current = new Set(
      orders.filter((order) => !isDelivered(order)).map(deliveredKey),
    );
  }, [orders, log]);
}

export function useNotices(now: number) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id ?? 0;
  const seesStock = useCan("PRODUCTS");
  const seesPromotions = useCan("MARKETING");

  const orderList = useOrders();
  const dishList = useDishes();
  const promotionList = usePromotions(seesPromotions);
  const query = useQuery({
    queryKey: LATEST_KEY,
    queryFn: noticesService.getLatest,
    staleTime: 30_000,
  });

  const { noticedAt, readBy, markRead, keepOnly } = useNoticeStore();
  const readQuery = useReadKeys(user?.id);
  const saved = new Set(readQuery.data ?? []);
  const isRead = (key: string) =>
    saved.has(key) || (readBy[key]?.includes(userId) ?? false);
  const { orders } = orderList;
  const { dishes } = dishList;
  const ordersReady = orderList.updatedAt > 0;
  const dishesReady = !dishList.loading && !dishList.failed;

  useEffect(() => {
    if (!ordersReady) return;
    keepOnly(
      ORDER_PREFIX,
      orders.filter((order) => inStage(order, "pending")).map(orderKey),
    );
  }, [orders, ordersReady, keepOnly]);

  useEffect(() => {
    if (!dishesReady) return;
    keepOnly(STOCK_PREFIX, dishes.filter(needsStock).map(stockKey), Date.now());
  }, [dishes, dishesReady, keepOnly]);

  const notices = [
    ...newOrderNotices(orders, isRead, now),
    ...deliveredNotices(orders, noticedAt, now),
    ...(seesStock ? stockNotices(dishes, noticedAt, isRead, now) : []),
    ...promotionNotices(promotionList.promotions, now),
    ...serverNotices(Array.isArray(query.data) ? query.data : [], now).map(
      (notice) => (seesStock ? notice : { ...notice, href: undefined }),
    ),
  ];

  const saveServer = (change: (item: ServerNotice) => ServerNotice) =>
    queryClient.setQueryData<ServerNotice[]>(LATEST_KEY, (items) =>
      items?.map(change),
    );

  const sources = [
    {
      failed: orderList.failed,
      loading: orderList.loading,
      refreshing: orderList.refreshing,
      refresh: orderList.refresh,
    },
    {
      failed: query.isError && !query.data,
      loading: query.isPending,
      refreshing: query.isFetching,
      refresh: () => void query.refetch(),
    },
    ...(seesStock ? [dishList] : []),
    ...(seesPromotions ? [promotionList] : []),
  ];
  const broken = sources.filter(({ failed }) => failed);

  return {
    notices,
    unread: readQuery.isLoading
      ? 0
      : notices.filter((notice) => notice.unread).length,
    loading: readQuery.isLoading || sources.some(({ loading }) => loading),
    failed: broken.length > 0,
    refreshing: broken.some(({ refreshing }) => refreshing),
    refresh: () => broken.forEach(({ refresh }) => refresh()),
    open: ({ key, serverId, unread }: Notice) => {
      if (!unread) return;
      if (serverId === undefined) {
        markRead([key], userId);
        return;
      }
      saveServer((item) =>
        item.id === serverId ? { ...item, is_read: true } : item,
      );
      noticesService
        .markRead(serverId)
        .catch(
          () => void queryClient.invalidateQueries({ queryKey: NOTICES_KEY }),
        );
    },
    readAll: async () => {
      const waiting = notices.filter((notice) => notice.unread);
      if (waiting.some(({ serverId }) => serverId !== undefined)) {
        await noticesService.markAllRead();
        saveServer((item) => ({ ...item, is_read: true }));
      }
      markRead(
        waiting
          .filter(({ serverId }) => serverId === undefined)
          .map(({ key }) => key),
        userId,
      );
    },
  };
}

export type NoticeList = ReturnType<typeof useNotices>;
