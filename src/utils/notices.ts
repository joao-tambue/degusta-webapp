import type { IconName } from "@/components/painel/icon";
import type { Tone } from "@/components/painel/tones";
import type { Order } from "@/components/order/types/recent-order";
import type { Product } from "@/components/products/types/product";
import {
  DISHES_HREF,
  ORDERS_HREF,
  PROMOTIONS_HREF,
  REVIEWS_HREF,
} from "@/data/side-bar-data";
import type { ServerNotice } from "@/services/notices.service";
import type { Promotion } from "@/services/promotions.service";
import { stockWarning } from "@/utils/dishes";
import {
  clock,
  dayName,
  inStage,
  isToday,
  orderDate,
  shortDate,
  startOfDay,
  toastText,
} from "@/utils/orders";
import { plain } from "@/utils/text";

export type Notice = {
  key: string;
  icon: IconName;
  tone: Tone;
  title: string;
  text: string;
  at: number;
  time: string;
  unread: boolean;
  href?: string;
  serverId?: number;
};

export const ORDER_PREFIX = "pedido:";
export const DELIVERED_PREFIX = "entregue:";
export const STOCK_PREFIX = "stock:";

const ENDED_DAYS = 14;

export const orderKey = ({ id }: Order): string => `${ORDER_PREFIX}${id}`;

export const deliveredKey = ({ id }: Order): string =>
  `${DELIVERED_PREFIX}${id}`;

export function stockKey({ id, stock, stock_alert_at }: Product): string {
  if (stock_alert_at === undefined) {
    return `${STOCK_PREFIX}${id}:${stock <= 0 ? "zero" : "pouco"}`;
  }
  const since = stock_alert_at ? new Date(stock_alert_at).getTime() : 0;
  return `${STOCK_PREFIX}${id}:${Math.floor(since / 1000)}`;
}

export const needsStock = (dish: Product): boolean =>
  stockWarning(dish.stock) !== undefined;

export function noticeTime(at: number, now: number): string {
  const near = dayName(at, now);
  if (near === "Hoje") return clock(at);
  return near ? orderDate(at, now) : shortDate(at, now);
}

export function newOrderNotices(
  orders: Order[],
  isRead: (key: string) => boolean,
  now: number,
): Notice[] {
  return orders
    .filter((order) => inStage(order, "pending"))
    .map((order) => {
      const at = new Date(order.created_at ?? now).getTime();
      const key = orderKey(order);
      return {
        key,
        icon: "pedidos",
        tone: "brasa",
        title: `Pedido novo, ${order.id}`,
        text: toastText(order),
        at,
        time: noticeTime(at, now),
        unread: !isRead(key),
        href: `${ORDERS_HREF}?pedido=${order.id}`,
      };
    });
}

export function deliveredNotices(
  orders: Order[],
  noticedAt: Record<string, number>,
  now: number,
): Notice[] {
  return orders
    .filter((order) => inStage(order, "delivered"))
    .map((order) => ({
      order,
      seen: order.delivered_at
        ? new Date(order.delivered_at).getTime()
        : noticedAt[deliveredKey(order)],
    }))
    .filter(({ order, seen }) => isToday(seen ?? order.created_at, now))
    .map(({ order, seen }) => ({
      key: deliveredKey(order),
      icon: "confirmar",
      tone: "folha",
      title: `Pedido ${order.id} entregue`,
      text: toastText(order),
      at: seen ?? new Date(order.created_at ?? now).getTime(),
      time: seen ? noticeTime(seen, now) : "",
      unread: false,
      href: `${ORDERS_HREF}?pedido=${order.id}`,
    }));
}

export function stockNotices(
  dishes: Product[],
  noticedAt: Record<string, number>,
  isRead: (key: string) => boolean,
  now: number,
): Notice[] {
  return dishes.filter(needsStock).map((dish) => {
    const key = stockKey(dish);
    const since = dish.stock_alert_at;
    const at =
      since === undefined
        ? (noticedAt[key] ?? now)
        : since
          ? new Date(since).getTime()
          : 0;
    const empty = dish.stock <= 0;
    return {
      key,
      icon: "produtos",
      tone: "lagoa",
      title: empty ? `${dish.name} esgotou` : `${dish.name} quase a acabar`,
      text: empty
        ? "Já não há em stock"
        : `${dish.stock === 1 ? "Resta 1" : `Restam ${dish.stock}`} em stock`,
      at,
      time: at ? noticeTime(at, now) : "",
      unread: !isRead(key),
      href: `${DISHES_HREF}/${dish.id}`,
    };
  });
}

export function promotionNotices(
  promotions: Promotion[],
  now: number,
): Notice[] {
  return promotions.flatMap(({ id, title, endDay }): Notice[] => {
    if (!endDay) return [];
    const [year, month, date] = endDay.split("-").map(Number);
    const ended = new Date(year, month - 1, date + 1).getTime();
    const days = Math.round((startOfDay(now) - ended) / 86_400_000);
    if (days < 0 || days > ENDED_DAYS) return [];
    return [
      {
        key: `promocao:${id}`,
        icon: "promocoes",
        tone: "manga",
        title: `${title} terminou`,
        text: "Já não aparece na app",
        at: ended,
        time: dayName(ended, now) ?? shortDate(ended, now),
        unread: false,
        href: PROMOTIONS_HREF,
      },
    ];
  });
}

export const serverNotices = (items: ServerNotice[], now: number): Notice[] =>
  items.map(({ id, title, content, is_read, created_at }) => {
    const at = new Date(created_at).getTime();
    const review = plain(title).includes("avaliacao");
    return {
      key: `servidor:${id}`,
      icon: review ? "estrela" : "avisos",
      tone: review ? "uva" : "mar",
      title,
      text: content,
      at,
      time: noticeTime(at, now),
      unread: !is_read,
      serverId: id,
      ...(review && { href: REVIEWS_HREF }),
    };
  });

export function groupNotices(notices: Notice[], now: number) {
  const sorted = [...notices].sort((a, b) => b.at - a.at);
  return [
    { title: "Hoje", items: sorted.filter(({ at }) => isToday(at, now)) },
    { title: "Antes", items: sorted.filter(({ at }) => !isToday(at, now)) },
  ].filter(({ items }) => items.length > 0);
}
