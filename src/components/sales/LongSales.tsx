"use client";

import type { Order } from "@/components/order/types/recent-order";
import {
  BarChart,
  ChartCard,
  formatCount,
  ShareBars,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { monthName } from "@/utils/days";
import {
  bestDayText,
  dayBars,
  monthBars,
  monthDays,
  quarterRows,
  weekRows,
  yearMonths,
} from "@/utils/sales";

const describe = (value: number) => formatCount(value, "pedido");

type Props = {
  monthly: boolean;
  now: number;
  orders: Order[];
  allOrders: Order[];
};

export function LongSales({ monthly, now, orders, allOrders }: Props) {
  const desktop = useIsDesktop();
  const days = monthly ? monthDays(orders, now) : [];
  const months = yearMonths(allOrders, now);
  const date = new Date(now);

  return (
    <>
      {monthly && (
        <ChartCard
          title="Pedidos por dia"
          subtitle={bestDayText(days, now, !desktop)}
        >
          <BarChart
            label="Pedidos por dia"
            describe={describe}
            maxHeight={186}
            className="h-[250px]"
            barClassName="w-1.5 lg:w-5"
            bars={dayBars(days, !desktop)}
          />
        </ChartCard>
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,728fr)_minmax(0,368fr)]">
        <ChartCard
          title="Pedidos por mês"
          subtitle={`${date.getFullYear()}, até hoje`}
          className="max-lg:order-2"
        >
          <BarChart
            label="Pedidos por mês"
            describe={describe}
            maxHeight={194}
            className="h-[260px]"
            barClassName="w-3.5 lg:w-7"
            bars={monthBars(months, now, !desktop)}
          />
        </ChartCard>
        <ChartCard
          title={monthly ? "Pedidos por semana" : "Pedidos por trimestre"}
          subtitle={
            monthly
              ? `Dias de ${monthName(date.getMonth())}`
              : `Meses de ${date.getFullYear()}`
          }
        >
          <ShareBars
            label={monthly ? "Pedidos por semana" : "Pedidos por trimestre"}
            rows={monthly ? weekRows(days) : quarterRows(months, now)}
          />
        </ChartCard>
      </div>
    </>
  );
}
