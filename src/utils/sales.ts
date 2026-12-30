import type { Order } from "@/components/order/types/recent-order";
import type { Bar } from "@/components/painel/bar-chart";
import {
  formatCount,
  formatNumber,
  formatPrice,
} from "@/components/painel/format";
import type { SourceStats } from "@/components/sales-analistics/types/admin-stats";
import { isSale, sumTotals } from "@/utils/customers";
import { dayRange, longDay, monthName, toDay } from "@/utils/days";
import { inStage } from "@/utils/orders";

export type Period = "day" | "week" | "month" | "year";

const weekdays = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

const capital = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

const shortName = (text: string): string => capital(text.slice(0, 3));

type Range = { start: number; end: number };

type Texts = {
  subtitle: string;
  sales: string;
  orders: string;
  before: string;
};

export type Slice = Texts & { current: Range; previous: Range };

export function periodSlice(period: Period, now: number): Slice {
  const today = new Date(now);
  const year = today.getFullYear();
  const month = today.getMonth();
  const date = today.getDate();
  const at = (y: number, m = 0, d = 1) => new Date(y, m, d).getTime();
  const end = at(year, month, date + 1);

  if (period === "day") {
    return {
      current: { start: at(year, month, date), end },
      previous: {
        start: at(year, month, date - 1),
        end: at(year, month, date),
      },
      subtitle: `Hoje, ${longDay(toDay(now), now)}`,
      sales: "Vendas de hoje",
      orders: "Pedidos de hoje",
      before: "ontem",
    };
  }
  if (period === "week") {
    const start = at(year, month, date - 6);
    return {
      current: { start, end },
      previous: { start: at(year, month, date - 13), end: start },
      subtitle: dayRange(toDay(start), toDay(now), now),
      sales: "Total de vendas",
      orders: "Total de pedidos",
      before: "na semana passada",
    };
  }
  if (period === "month") {
    const start = at(year, month);
    return {
      current: { start, end },
      previous: { start: at(year, month - 1), end: start },
      subtitle: dayRange(toDay(start), toDay(now), now),
      sales: `Vendas de ${monthName(month)}`,
      orders: `Pedidos de ${monthName(month)}`,
      before: `em ${monthName((month + 11) % 12)}`,
    };
  }
  return {
    current: { start: at(year), end },
    previous: { start: at(year - 1), end: at(year) },
    subtitle: `${year}, até hoje`,
    sales: `Vendas de ${year}`,
    orders: `Pedidos de ${year}`,
    before: `em ${year - 1}`,
  };
}

const within = (
  value: string | number | Date | undefined,
  { start, end }: Range,
): boolean => {
  const time = value ? new Date(value).getTime() : NaN;
  return time >= start && time < end;
};

export const ordersIn = (orders: Order[], range: Range): Order[] =>
  orders.filter(({ created_at }) => within(created_at, range));

const signed = (value: number, unit = ""): string =>
  `${value > 0 ? "+" : "−"}${formatNumber(Math.abs(value))}${unit}`;

function difference(change: number, before: string, unit?: string): string {
  return change === 0
    ? `O mesmo que ${before}`
    : `${signed(change, unit)} do que ${before}`;
}

export type Figure = { value: string; note: string };

export function salesFigures(orders: Order[], slice: Slice) {
  const current = ordersIn(orders, slice.current);
  const previous = ordersIn(orders, slice.previous);
  const sold = sumTotals(current.filter(isSale));
  const soldBefore = sumTotals(previous.filter(isSale));
  const lost = current.filter((order) => inStage(order, "rejected")).length;
  const done = current.filter(isSale).length;
  const closed = done + lost;

  return {
    current,
    sales: {
      value: formatPrice(sold),
      note:
        soldBefore === 0
          ? `Sem vendas ${slice.before}`
          : difference(
              Math.round(((sold - soldBefore) / soldBefore) * 100),
              slice.before,
              "%",
            ),
    },
    orders: {
      value: formatNumber(current.length),
      note:
        previous.length === 0
          ? `Sem pedidos ${slice.before}`
          : difference(current.length - previous.length, slice.before),
    },
    completed: {
      value: closed > 0 ? `${Math.round((done / closed) * 100)}%` : "–",
      note:
        closed === 0
          ? "Ainda sem pedidos fechados"
          : lost === 0
            ? "Nenhum rejeitado ou cancelado"
            : lost === 1
              ? "1 rejeitado ou cancelado"
              : `${lost} rejeitados ou cancelados`,
    },
  } satisfies { current: Order[] } & Record<string, Figure | Order[]>;
}

export function newCustomers(joined: string[], slice: Slice): Figure {
  const count = (range: Range) =>
    joined.filter((date) => within(date, range)).length;
  const current = count(slice.current);
  const previous = count(slice.previous);
  return {
    value: formatNumber(current),
    note:
      previous === 0
        ? `Nenhum ${slice.before}`
        : difference(current - previous, slice.before),
  };
}

function tally(orders: Order[], size: number, slot: (date: Date) => number) {
  const counts = Array.from({ length: size }, () => 0);
  for (const { created_at } of orders) {
    if (created_at) counts[slot(new Date(created_at))] += 1;
  }
  return counts;
}

const OPENING_HOUR = 10;

export function hourBars(orders: Order[], compact: boolean): Bar[] {
  const counts = tally(orders, 24, (date) => date.getHours());
  const first = Math.min(
    OPENING_HOUR,
    ...counts.flatMap((count, hour) => (count > 0 ? hour : [])),
  );
  return counts.slice(first).map((value, index) => {
    const hour = first + index;
    return {
      id: String(hour),
      name: `${hour}h`,
      value,
      label: !compact || index % 3 === 0 ? `${hour}h` : undefined,
      featured: value > 0,
    };
  });
}

export function weekBars(
  orders: Order[],
  { current }: Slice,
  compact: boolean,
): Bar[] {
  const start = new Date(current.start);
  return Array.from({ length: 7 }, (_, index) => {
    const from = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + index,
    );
    const day = toDay(from);
    const today = index === 6;
    const short = shortName(weekdays[from.getDay()]);
    return {
      id: day,
      name: today ? "Hoje" : `${weekdays[from.getDay()]}, ${from.getDate()}`,
      value: orders.filter(
        ({ created_at }) => created_at && toDay(created_at) === day,
      ).length,
      label: today ? "Hoje" : compact ? short : `${short} ${from.getDate()}`,
      featured: true,
    };
  });
}

export function monthDays(orders: Order[], now: number): number[] {
  return tally(orders, new Date(now).getDate(), (date) => date.getDate() - 1);
}

const bestIndex = (counts: number[]): number =>
  counts.lastIndexOf(Math.max(...counts));

export function dayBars(counts: number[], compact: boolean): Bar[] {
  const last = counts.length;
  const best = bestIndex(counts);
  return counts.map((value, index) => {
    const day = index + 1;
    const marked =
      day === last || ((day === 1 || day % 5 === 0) && last - day > 2);
    return {
      id: String(day),
      name: `Dia ${day}`,
      value,
      label: marked ? String(day) : undefined,
      featured: value > 0 && (index === best || (!compact && day === last)),
    };
  });
}

export function bestDayText(
  counts: number[],
  now: number,
  compact: boolean,
): string {
  const best = bestIndex(counts);
  const count = counts[best];
  const today = new Date(now);
  if (!count) return `Ainda sem pedidos em ${monthName(today.getMonth())}`;
  const weekday =
    weekdays[
      new Date(today.getFullYear(), today.getMonth(), best + 1).getDay()
    ];
  return compact
    ? `Melhor dia: ${weekday.replace("-feira", "")}, ${best + 1}, com ${count}`
    : `O melhor dia foi ${weekday}, ${best + 1}, com ${formatCount(count, "pedido")}`;
}

export type ShareRow = {
  id: string;
  name: string;
  amount: number;
  value: string;
};

const row = (name: string, amount: number): ShareRow => ({
  id: name,
  name,
  amount,
  value: formatNumber(amount),
});

const sum = (counts: number[]): number =>
  counts.reduce((total, count) => total + count, 0);

export function weekRows(counts: number[]): ShareRow[] {
  const rows: ShareRow[] = [];
  for (let start = 0; start < counts.length; start += 7) {
    const end = Math.min(start + 7, counts.length);
    rows.push(
      row(
        end - start === 1 ? `${end}, hoje` : `${start + 1} a ${end}`,
        sum(counts.slice(start, end)),
      ),
    );
  }
  return rows;
}

export function yearMonths(orders: Order[], now: number): number[] {
  const { start, end } = periodSlice("year", now).current;
  return tally(ordersIn(orders, { start, end }), 12, (date) => date.getMonth());
}

export function monthBars(
  counts: number[],
  now: number,
  compact: boolean,
): Bar[] {
  const current = new Date(now).getMonth();
  const first = counts.findIndex((count) => count > 0);
  return counts.map((value, index) => ({
    id: String(index),
    name: capital(monthName(index)),
    value,
    label: compact
      ? capital(monthName(index)).charAt(0)
      : shortName(monthName(index)),
    featured: value > 0 && (!compact || index === first || index === current),
  }));
}

export function quarterRows(counts: number[], now: number): ShareRow[] {
  const quarters = Math.floor(new Date(now).getMonth() / 3) + 1;
  return Array.from({ length: quarters }, (_, index) =>
    row(
      capital(`${monthName(index * 3)} a ${monthName(index * 3 + 2)}`),
      sum(counts.slice(index * 3, index * 3 + 3)),
    ),
  );
}

const sourceNames: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  friends_family: "Amigos ou família",
  facebook: "Facebook",
  twitter: "X (Twitter)",
};

export function sourceRows(sources: SourceStats[]): ShareRow[] {
  const known = new Map<string, number>();
  let others = 0;
  for (const { source, total } of sources) {
    const name = sourceNames[source];
    if (name) known.set(name, (known.get(name) ?? 0) + total);
    else others += total;
  }
  const answers = others + sum([...known.values()]);
  if (answers === 0) return [];

  return [
    ...[...known].sort(([, a], [, b]) => b - a),
    ...(others > 0 ? [["Outro", others] as [string, number]] : []),
  ].map(([name, amount]) => ({
    ...row(name, amount),
    value: `${Math.round((amount / answers) * 100)}%`,
  }));
}
