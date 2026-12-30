"use client";

import * as Tabs from "@radix-ui/react-tabs";
import {
  LoadError,
  NoAccess,
  PanelHeader,
  Segment,
  Segments,
  StatCard,
  type Tone,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNow } from "@/hooks/useNow";
import { useOrders } from "@/hooks/useOrders";
import { useUsers } from "@/hooks/useUsers";
import { useViews } from "@/hooks/useViewParam";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { isCustomer } from "@/utils/customers";
import { can } from "@/utils/permissions/rbac";
import {
  newCustomers,
  periodSlice,
  salesFigures,
  type Figure,
  type Period,
} from "@/utils/sales";
import { LongSales } from "./LongSales";
import { RecentSales } from "./RecentSales";
import { SalesBodySkeleton } from "./SalesSkeleton";

const names = { day: "dia", month: "mes", year: "ano" };

const periods: { value: Period; label: string }[] = [
  { value: "day", label: "Dia" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
  { value: "year", label: "Ano" },
];

export function SalesScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "DASHBOARD"),
  );
  return allowed ? (
    <Sales />
  ) : (
    <NoAccess title="Vendas" area="às vendas" back={MORE_HREF} />
  );
}

function Sales() {
  const desktop = useIsDesktop();
  const now = useNow();
  const [view, setView] = useViews(names, "week");
  const list = useOrders();
  const people = useUsers();
  const period = view as Period;
  const long = period === "month" || period === "year";
  const slice = periodSlice(period, now);
  const figures = salesFigures(list.orders, slice);
  const joined =
    people.failed || people.loading
      ? undefined
      : newCustomers(
          people.users.filter(isCustomer).map((user) => user.data_joined),
          slice,
        );

  if (list.forbidden)
    return <NoAccess title="Vendas" area="às vendas" back={MORE_HREF} />;

  const segments = (
    <Segments aria-label="Período">
      {periods.map(({ value, label }) => (
        <Segment key={value} value={value}>
          {label}
        </Segment>
      ))}
    </Segments>
  );

  function renderBody() {
    if (list.loading) return <SalesBodySkeleton />;
    if (list.failed) {
      return (
        <LoadError
          icon="vendas"
          tone="manga"
          what="as vendas"
          onRetry={list.refresh}
          busy={list.refreshing}
        />
      );
    }
    const stats: (Figure & { name: string; tone: Tone })[] = [
      { name: slice.sales, tone: "manga", ...figures.sales },
      { name: slice.orders, tone: "brasa", ...figures.orders },
      ...(long && joined
        ? [{ name: "Clientes novos", tone: "mar" as const, ...joined }]
        : []),
      { name: "Pedidos concluídos", tone: "folha", ...figures.completed },
    ];

    return (
      <>
        <div
          className={cn(
            "grid gap-4",
            stats.length === 4
              ? "lg:grid-cols-2 xl:grid-cols-4"
              : "lg:grid-cols-3",
          )}
        >
          {stats.map((stat) => (
            <StatCard key={stat.name} {...stat} className="max-lg:h-[120px]" />
          ))}
        </div>
        {long ? (
          <LongSales
            monthly={period === "month"}
            now={now}
            orders={figures.current}
            allOrders={list.orders}
          />
        ) : (
          <RecentSales period={period} slice={slice} orders={figures.current} />
        )}
      </>
    );
  }

  return (
    <Tabs.Root
      value={view}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4"
    >
      <PanelHeader
        title="Vendas"
        subtitle={slice.subtitle}
        subtitleOnMobile
        back={MORE_HREF}
      >
        {desktop && segments}
      </PanelHeader>
      {!desktop && segments}
      <Tabs.Content
        value={view}
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-4 outline-none"
      >
        {renderBody()}
      </Tabs.Content>
    </Tabs.Root>
  );
}
