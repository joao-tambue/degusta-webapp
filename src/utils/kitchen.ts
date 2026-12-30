import type { ReceiptData } from "@/components/painel/receipt";
import {
  OrderStatus,
  type Order,
  type OrderItem,
} from "@/components/order/types/recent-order";
import type { Ticket } from "@/services/tickets.service";
import {
  customerName,
  orderReceipt,
  receiptDate,
  receiptItems,
} from "@/utils/orders";
import { lowerFirst } from "@/utils/text";

export type KitchenSlip = {
  id: number;
  order: Order["id"];
  createdAt: Order["created_at"];
  items: { name: string; quantity: number }[];
  extras: string[];
  customer?: string;
  printed: boolean;
  receipt: ReceiptData;
};

type SlipItem = Pick<OrderItem, "product_name" | "qty"> & {
  extras?: { name: string; qty: number }[];
};

function onDish(dish: string): string {
  const word = dish.trim().split(/\s+/)[0].toLowerCase();
  const plural = word.endsWith("s") && !word.endsWith("ês");
  const singular = plural ? word.slice(0, -1) : word;
  const feminine = /(a|ã|ção|gem|carne)$/.test(singular);
  return `n${feminine ? "a" : "o"}${plural ? "s" : ""} ${lowerFirst(dish)}`;
}

const slipItems = (items: SlipItem[]) =>
  items.map(({ product_name, qty }) => ({ name: product_name, quantity: qty }));

const slipExtras = (items: SlipItem[]) =>
  items.flatMap(({ product_name, qty, extras = [] }) =>
    extras.map((extra) => {
      const count = extra.qty * qty;
      const name = count > 1 ? `${count} × ${extra.name}` : extra.name;
      return items.length > 1
        ? `+ ${name} ${onDish(product_name)}`
        : `+ ${name}`;
    }),
  );

function belongsToKitchen(order: Order): boolean {
  if (!order.ticket) return false;
  const status = String(order.status);
  if (status === OrderStatus.Rejected || status === "canceled") return false;
  return order.ticket.printed || status === OrderStatus.Accepted;
}

const unprintedFirst = (slips: KitchenSlip[]) => [
  ...slips.filter(({ printed }) => !printed),
  ...slips.filter(({ printed }) => printed),
];

export const slipsFromOrders = (orders: Order[]): KitchenSlip[] =>
  unprintedFirst(
    orders.filter(belongsToKitchen).map((order) => ({
      id: order.ticket?.id ?? 0,
      order: order.id,
      createdAt: order.created_at,
      items: slipItems(order.items ?? []),
      extras: slipExtras(order.items ?? []),
      customer: customerName(order),
      printed: Boolean(order.ticket?.printed),
      receipt: orderReceipt(order),
    })),
  );

function readSummary(summary = ""): SlipItem[] {
  const items: SlipItem[] = [];
  for (const line of summary.split("\n")) {
    const extra = /^\s+\+\s*(\d+)x\s+(.+)$/.exec(line);
    if (extra) {
      const item = items[items.length - 1];
      item?.extras?.push({ name: extra[2].trim(), qty: Number(extra[1]) });
      continue;
    }
    const dish = /^(\d+)x\s+(.+?)(?:\s+-\s+Kz\s+[\d.,]+)?$/.exec(line.trim());
    if (dish) {
      items.push({ product_name: dish[2], qty: Number(dish[1]), extras: [] });
    }
  }
  return items;
}

export const slipsFromTickets = (tickets: Ticket[]): KitchenSlip[] =>
  unprintedFirst(
    [...tickets].reverse().map((ticket) => {
      const items = readSummary(ticket.items_summary);
      return {
        id: ticket.id,
        order: ticket.order,
        createdAt: ticket.created_at,
        items: slipItems(items),
        extras: slipExtras(items),
        printed: ticket.printed,
        receipt: {
          title: `Talão ${ticket.id}`,
          date: receiptDate(ticket.created_at),
          items: receiptItems(items as OrderItem[]),
        },
      };
    }),
  );

export const slipsSummary = (count: number): string =>
  count === 0
    ? "Nenhum talão por imprimir"
    : `${count} ${count === 1 ? "talão" : "talões"} por imprimir`;
