import type { Order } from "@/components/order/types/recent-order";
import type { PanelUser } from "@/services/users.service";
import { longDay, toDay } from "@/utils/days";
import { clock, dayName, inStage } from "@/utils/orders";
import { formatPhone, parsePhone } from "@/utils/phone";
import { compareNames, plain } from "@/utils/text";

const DAY = 86_400_000;

export type Customer = {
  id: number;
  name: string;
  photo?: string | null;
  phone: string;
  email: string;
  since: string;
  orderCount: number;
  orders?: Order[];
  spent?: number;
  average?: number;
};

export type CustomerFilter = "all" | "active" | "quiet" | "away";
export type CustomerSort = "" | "recent" | "spent" | "name";

const time = (order?: Order): number =>
  order?.created_at ? new Date(order.created_at).getTime() : 0;

export const isSale = (order: Order): boolean =>
  inStage(order, "on_the_way") || inStage(order, "delivered");

export const sumTotals = (orders: Order[]): number =>
  orders.reduce((sum, { total }) => sum + (Number(total) || 0), 0);

export const isCustomer = ({ role, cargo, is_staff }: PanelUser): boolean =>
  !role && !cargo && !is_staff;

export function buildCustomers(
  users: PanelUser[],
  orders?: Order[],
  keep: (user: PanelUser) => boolean = isCustomer,
): Customer[] {
  const byCustomer = new Map<string, Order[]>();
  for (const order of orders ?? []) {
    const key = String(order.customer?.id);
    byCustomer.set(key, [...(byCustomer.get(key) ?? []), order]);
  }

  return users.filter(keep).map((user) => {
    const customer = {
      id: user.id,
      name: user.name || "Cliente",
      photo: user.profile_picture,
      phone: formatPhone(parsePhone(user.phone)),
      email: user.email,
      since: user.data_joined,
    };
    if (!orders) return { ...customer, orderCount: user.orders_count };

    const own = (byCustomer.get(String(user.id)) ?? []).sort(
      (a, b) => time(b) - time(a),
    );
    const sales = own.filter(isSale);
    const spent = sumTotals(sales);
    return {
      ...customer,
      orders: own,
      orderCount: own.length,
      spent,
      average: sales.length > 0 ? spent / sales.length : undefined,
    };
  });
}

const lastOrder = ({ orders }: Customer): number => time(orders?.[0]);

const byCount = (a: Customer, b: Customer): number =>
  b.orderCount - a.orderCount ||
  lastOrder(b) - lastOrder(a) ||
  compareNames(a, b);

const sorts: Record<
  Exclude<CustomerSort, "">,
  (a: Customer, b: Customer) => number
> = {
  recent: (a, b) => lastOrder(b) - lastOrder(a) || compareNames(a, b),
  spent: (a, b) => (b.spent ?? 0) - (a.spent ?? 0) || compareNames(a, b),
  name: compareNames,
};

export function listCustomers(
  customers: Customer[],
  {
    filter,
    sort,
    search,
    now,
  }: {
    filter: CustomerFilter;
    sort: CustomerSort;
    search: string;
    now: number;
  },
): Customer[] {
  const query = plain(search);
  const digits = parsePhone(query);
  const recent = (customer: Customer) => now - lastOrder(customer) < 30 * DAY;

  return customers
    .filter(
      (customer) =>
        filter === "all" ||
        filter === "quiet" ||
        recent(customer) === (filter === "active"),
    )
    .filter(
      ({ name, phone, email }) =>
        !query ||
        plain(name).includes(query) ||
        plain(email).includes(query) ||
        (/^[\d\s+]+$/.test(query) && parsePhone(phone).includes(digits)),
    )
    .sort(
      sort
        ? sorts[sort]
        : filter === "quiet"
          ? (a, b) => byCount(b, a)
          : byCount,
    );
}

export const newThisWeek = (customers: Customer[], now: number): number =>
  customers.filter(({ since }) => now - new Date(since).getTime() < 7 * DAY)
    .length;

export function lastOrderText(
  { orders }: Customer,
  now: number,
  inline = false,
): string {
  if (!orders) return "–";
  const date = orders[0]?.created_at;
  if (!date) return inline ? "sem pedidos ainda" : "Ainda não pediu";
  const day = dayName(date, now);
  if (!day) return longDay(toDay(date), now);
  return inline
    ? `${day.toLowerCase()} às ${clock(date)}`
    : `${day}, ${clock(date)}`;
}

export function orderMoment(value: Order["created_at"], now: number): string {
  if (!value) return "";
  return `${dayName(value, now) ?? longDay(toDay(value), now)}, ${clock(value)}`;
}

export const recentAddresses = ({ orders = [] }: Customer): string[] =>
  [...new Set(orders.map(({ delivery_address }) => delivery_address?.trim()))]
    .filter(Boolean)
    .slice(0, 2);
