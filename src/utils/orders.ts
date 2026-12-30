import { formatPrice } from "@/components/painel/format";
import type { ReceiptData } from "@/components/painel/receipt";
import {
  OrderStatus,
  type Order,
  type OrderItem,
} from "@/components/order/types/recent-order";
import { formatPhone, parsePhone } from "@/utils/phone";
import { lowerFirst, plain } from "@/utils/text";

const months = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const pad = (value: number) => String(value).padStart(2, "0");

export const clock = (value: string | number | Date): string => {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const startOfDay = (value: string | number | Date): number =>
  new Date(value).setHours(0, 0, 0, 0);

export const isToday = (value: Order["created_at"], now: number): boolean =>
  value !== undefined && startOfDay(value) === startOfDay(now);

export function dayName(
  value: string | number | Date,
  now: number,
): "Hoje" | "Ontem" | undefined {
  const days = Math.round((startOfDay(now) - startOfDay(value)) / 86_400_000);
  return days === 0 ? "Hoje" : days === 1 ? "Ontem" : undefined;
}

export function shortDate(value: string | number | Date, now: number): string {
  const date = new Date(value);
  const day = `${date.getDate()} ${months[date.getMonth()]}`;
  return date.getFullYear() === new Date(now).getFullYear()
    ? day
    : `${day} ${date.getFullYear()}`;
}

export function orderDate(value: Order["created_at"], now: number): string {
  if (!value) return "";
  const date = new Date(value);
  const near = dayName(date, now);
  if (near) return `${near}, ${clock(date)}`;
  const day = shortDate(date, now);
  return date.getFullYear() === new Date(now).getFullYear()
    ? `${day}, ${clock(date)}`
    : day;
}

export function receiptDate(value: Order["created_at"]): string {
  if (!value) return "";
  const date = new Date(value);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ${clock(date)}`;
}

export function elapsed(
  value: Order["created_at"],
  now: number,
  long = false,
): string {
  if (!value) return "";
  const minutes = Math.floor((now - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return "agora mesmo";
  if (minutes < 60) {
    if (!long) return `há ${minutes} min`;
    return `há ${minutes} minuto${minutes === 1 ? "" : "s"}`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24)
    return long ? `há ${hours} hora${hours === 1 ? "" : "s"}` : `há ${hours} h`;
  return long ? "" : orderDate(value, now);
}

export function cardTime(order: Order, now: number): string {
  if (!order.created_at) return "";
  return order.status === OrderStatus.Delivered
    ? clock(order.created_at)
    : elapsed(order.created_at, now);
}

export function itemsSummary(items: OrderItem[] = []): string {
  return items
    .map(({ qty, product_name, extras = [] }) => {
      const base = `${qty} × ${product_name}`;
      const names = extras.map(({ name }) => lowerFirst(name)).join(" e ");
      return names ? `${base}, com ${names}` : base;
    })
    .join(", ");
}

export type ValueLine = { label: string; value: number };

export function orderLines(order: Order): ValueLine[] {
  const lines = (order.items ?? []).flatMap(
    ({ qty, product_name, price, extras = [] }): ValueLine[] => [
      { label: `${qty} × ${product_name}`, value: Number(price) * qty },
      ...extras.map((extra) => {
        const count = extra.qty * qty;
        return {
          label: count > 1 ? `+ ${count} × ${extra.name}` : `+ ${extra.name}`,
          value: Number(extra.price) * count,
        };
      }),
    ],
  );
  const sum = lines.reduce((total, { value }) => total + value, 0);
  const discount = sum - Number(order.total ?? 0);
  if (lines.length > 0 && discount >= 0.01) {
    lines.push({ label: "Desconto", value: -discount });
  }
  return lines;
}

export const receiptItems = (items: OrderItem[] = []) =>
  items.map(({ qty, product_name, extras = [] }) => ({
    name: `${qty} × ${product_name}`,
    extras: extras.map((extra) => `+ ${extra.qty * qty} × ${extra.name}`),
  }));

export const payments: Record<string, { label: string; onDelivery?: boolean }> =
  {
    multicaixa_express: { label: "Multicaixa Express" },
    referencia: { label: "Referência" },
    cartao_tpa: { label: "Cartão TPA", onDelivery: true },
    em_mao: { label: "Em mão", onDelivery: true },
  };

export const paymentLabel = (method?: string): string =>
  (method && (payments[method]?.label ?? method)) || "Por indicar";

export const paymentDetail = (method?: string): string =>
  method && payments[method]?.onDelivery
    ? `${payments[method].label}, na entrega`
    : paymentLabel(method);

export const customerName = (order: Order): string =>
  order.customer?.name || "Cliente";

export const customerPhone = (order: Order): string =>
  formatPhone(parsePhone(order.customer?.phone ?? ""));

export const orderReceipt = (order: Order): ReceiptData => ({
  title: order.ticket ? `Talão ${order.ticket.id}` : `Pedido ${order.id}`,
  date: receiptDate(order.created_at),
  customer: customerName(order),
  phone: customerPhone(order),
  address: order.delivery_address,
  items: receiptItems(order.items),
  payment: paymentLabel(order.payment_method),
});

export const toastText = (order: Order): string =>
  `${customerName(order)}, ${formatPrice(order.total ?? 0)}`;

export type StageKey =
  "pending" | "accepted" | "on_the_way" | "delivered" | "rejected";

export const inStage = (order: Order, stage: StageKey): boolean =>
  stage === "rejected"
    ? order.status === OrderStatus.Rejected ||
      String(order.status) === "canceled"
    : order.status === stage;

export function ongoingSummary(orders: Order[]): string {
  const count = (stage: StageKey) =>
    orders.filter((order) => inStage(order, stage)).length;
  const parts = [
    [count("pending"), "por aceitar"],
    [count("accepted"), "na cozinha"],
    [count("on_the_way"), "a caminho"],
  ]
    .filter(([total]) => Number(total) > 0)
    .map(([total, text]) => `${total} ${text}`);
  return parts.join(", ") || "Nenhum pedido em curso";
}

export function matchesOrder(order: Order, search: string): boolean {
  const query = plain(search).replace(/^#/, "");
  if (!query) return true;
  const digits = query.replace(/\s/g, "");
  return (
    String(order.id).includes(digits) ||
    plain(order.customer?.name ?? "").includes(query) ||
    (/^\d{3,}$/.test(digits) &&
      parsePhone(order.customer?.phone ?? "").includes(digits))
  );
}
