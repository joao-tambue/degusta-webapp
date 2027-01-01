"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { HomeAreas } from "./HomeAreas";
import { AlertInvite } from "@/components/notices/AlertInvite";
import { NoticesDrawer } from "@/components/notices/NoticesDrawer";
import { OrdersTable, OrderTile } from "@/components/order/OrderPieces";
import { OrderWindows } from "@/components/order/OrderWindows";
import {
  ConnectionNotice,
  formatCount,
  formatPercent,
  formatPrice,
  NoticeButton,
  OrderCardPlaceholder,
  PanelButton,
  PanelHeader,
  StatCard,
  StatPlaceholder,
  TablePlaceholder,
} from "@/components/painel";
import type { CardStat } from "@/components/sales-analistics/types/admin-stats";
import { ORDERS_HREF, SALES_HREF } from "@/data/side-bar-data";
import { useCan } from "@/hooks/useCan";
import { useDishPhotos } from "@/hooks/useDishPhotos";
import { useHomeStats } from "@/hooks/useHomeStats";
import { useNotices } from "@/hooks/useNotices";
import { useNow } from "@/hooks/useNow";
import { useOrders } from "@/hooks/useOrders";
import { useOrderWindows } from "@/hooks/useOrderWindows";
import { useUsers } from "@/hooks/useUsers";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { buildCustomers, newThisWeek } from "@/utils/customers";
import { clock, inStage, isToday } from "@/utils/orders";

function greeting(now: number, name?: string): string {
  const hour = new Date(now).getHours();
  const hello =
    hour >= 5 && hour < 12
      ? "Bom dia"
      : hour >= 12 && hour < 19
        ? "Boa tarde"
        : "Boa noite";
  const first = name?.trim().split(/\s+/)[0];
  return first ? `${hello}, ${first}` : hello;
}

function longDate(now: number): string {
  const text = new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function salesNote({ value, trend = 0 }: CardStat): string {
  if (value <= 0) return "Ainda sem vendas hoje";
  if (Math.round(trend) === 0) return "Sem diferença para ontem";
  const sign = trend > 0 ? "+" : "−";
  return `${sign}${formatPercent(Math.abs(Math.round(trend)))} do que ontem`;
}

type SectionProps = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

function Section({ title, action, children, className }: SectionProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4", className)}>
      {title && (
        <div className="flex min-h-11 items-center justify-between gap-3 lg:min-h-[34px]">
          <h2 className="estilo-titulo-2 lg:estilo-titulo-1 text-texto-principal">
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="estilo-corpo rounded-28 bg-fundo-superficie p-5 text-texto-secundario">
    {children}
  </p>
);

export function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const now = useNow();
  const photos = useDishPhotos();
  const stats = useHomeStats();
  const notices = useNotices(now);
  const [readingNotices, setReadingNotices] = useState(false);
  const {
    orders,
    loading,
    forbidden,
    failed,
    connection,
    refresh,
    refreshing,
  } = useOrders();
  const desk = useOrderWindows(orders);

  const pending = orders.filter((order) => inStage(order, "pending"));
  const recent = orders
    .filter((order) => !inStage(order, "pending"))
    .slice(0, 5);
  const today = orders.filter(({ created_at }) => isToday(created_at, now));
  const ordersToday = loading || forbidden || failed ? undefined : today.length;
  const completed = stats.weekly?.completion_rate;
  const newCustomers = stats.weekly?.customers.value;
  const seesCustomers = useCan("CUSTOMERS");
  const seesSales = useCan("SALES");
  const people = useUsers(seesCustomers);
  const showsCustomers = seesCustomers && !people.failed && !people.forbidden;
  const customers = useMemo(() => buildCustomers(people.users), [people.users]);
  const newCount = newThisWeek(customers, now);
  const unknown = "Sem dados de momento";
  const seesStats =
    stats.seesDay || stats.seesWeek || showsCustomers || !forbidden;

  return (
    <>
      <PanelHeader
        compact
        title={greeting(now, user?.name)}
        subtitle={longDate(now)}
      >
        {!loading && (
          <>
            {seesSales && !forbidden && (
              <PanelButton asChild variant="outline" className="max-lg:hidden">
                <Link href={SALES_HREF}>Ver vendas</Link>
              </PanelButton>
            )}
            <NoticeButton
              count={notices.unread}
              onOpen={() => setReadingNotices(true)}
            />
          </>
        )}
      </PanelHeader>

      {connection.since !== null && (
        <ConnectionNotice
          since={clock(connection.since)}
          online={connection.online}
          onRetry={refresh}
          busy={refreshing}
        />
      )}

      {!loading && <AlertInvite />}

      <div className="flex min-w-0 flex-col gap-4 lg:gap-8">
        {forbidden && <HomeAreas />}

        {seesStats && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 max-lg:order-2 lg:gap-4 xl:grid-cols-4">
            {stats.loading ? (
              <>
                <StatPlaceholder className="max-lg:col-span-2 max-lg:[&>:last-child]:w-[150px]" />
                <StatPlaceholder />
                <StatPlaceholder />
                <StatPlaceholder className="max-lg:hidden" />
              </>
            ) : (
              <>
                {stats.seesDay && (
                  <StatCard
                    name="Vendas de hoje"
                    tone="manga"
                    value={
                      stats.daily
                        ? formatPrice(stats.daily.total_sales.value)
                        : "–"
                    }
                    note={
                      stats.daily ? salesNote(stats.daily.total_sales) : unknown
                    }
                    className="max-lg:col-span-2"
                  />
                )}
                {(stats.seesDay || !forbidden) && (
                  <StatCard
                    name="Pedidos de hoje"
                    tone="brasa"
                    value={String(
                      ordersToday ?? stats.daily?.today_orders.value ?? "–",
                    )}
                    note={
                      ordersToday === undefined
                        ? stats.daily
                          ? "A caminho ou entregues"
                          : unknown
                        : `${pending.length || "Nenhum"} por aceitar`
                    }
                  />
                )}
                {showsCustomers ? (
                  people.loading ? (
                    <StatPlaceholder className="max-lg:hidden" />
                  ) : (
                    <StatCard
                      name="Clientes"
                      tone="mar"
                      value={String(customers.length)}
                      note={
                        newCount > 0
                          ? `${formatCount(newCount, "novo")} esta semana`
                          : "Nenhum novo esta semana"
                      }
                      className="max-lg:hidden"
                    />
                  )
                ) : (
                  stats.seesWeek && (
                    <StatCard
                      name="Clientes novos"
                      tone="mar"
                      value={String(newCustomers ?? "–")}
                      note={
                        newCustomers === undefined
                          ? unknown
                          : "Nos últimos 30 dias"
                      }
                      className="max-lg:hidden"
                    />
                  )
                )}
                {stats.seesWeek && (
                  <StatCard
                    name={
                      <>
                        <span className="lg:hidden">Concluídos</span>
                        <span className="max-lg:hidden">
                          Pedidos concluídos
                        </span>
                      </>
                    }
                    tone="folha"
                    value={
                      completed
                        ? formatPercent(Math.round(completed.value))
                        : "–"
                    }
                    note={
                      completed ? (
                        <>
                          <span className="lg:hidden">Últimos 30 dias</span>
                          <span className="max-lg:hidden">
                            Nos últimos 30 dias
                          </span>
                        </>
                      ) : (
                        unknown
                      )
                    }
                  />
                )}
              </>
            )}
          </div>
        )}

        {!forbidden && (
          <>
            <Section
              title={loading ? undefined : "Por aceitar"}
              className="max-lg:order-1"
              action={
                pending.length > 1 && (
                  <PanelButton
                    asChild
                    variant="subtle"
                    className={cn(pending.length <= 3 && "lg:hidden")}
                  >
                    <Link href={ORDERS_HREF}>Ver os {pending.length}</Link>
                  </PanelButton>
                )
              }
            >
              {loading ? (
                <div
                  aria-busy
                  className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
                >
                  <OrderCardPlaceholder className="min-h-[230px]" />
                  <OrderCardPlaceholder className="min-h-[230px] max-md:hidden" />
                  <OrderCardPlaceholder className="min-h-[230px] max-xl:hidden" />
                </div>
              ) : failed ? (
                <Empty>
                  Não conseguimos carregar os pedidos. O painel volta a tentar
                  sozinho.
                </Empty>
              ) : pending.length === 0 ? (
                <Empty>
                  Nenhum pedido à espera. Os novos aparecem aqui sozinhos.
                </Empty>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {pending.slice(0, 3).map((order, index) => (
                    <OrderTile
                      key={order.id}
                      order={order}
                      desk={desk}
                      now={now}
                      photos={photos}
                      className={cn(
                        index === 1 && "max-md:hidden",
                        index === 2 && "max-xl:hidden",
                      )}
                    />
                  ))}
                </div>
              )}
            </Section>

            {!failed && (loading || recent.length > 0) && (
              <Section
                title={loading ? undefined : "Últimos pedidos"}
                className="max-lg:hidden"
                action={
                  <PanelButton asChild variant="subtle">
                    <Link href={`${ORDERS_HREF}?vista=lista`}>Ver todos</Link>
                  </PanelButton>
                }
              >
                {loading ? (
                  <TablePlaceholder />
                ) : (
                  <OrdersTable orders={recent} desk={desk} now={now} />
                )}
              </Section>
            )}
          </>
        )}
      </div>

      <NoticesDrawer
        open={readingNotices}
        onClose={() => setReadingNotices(false)}
        list={notices}
        now={now}
      />
      <OrderWindows desk={desk} orders={orders} />
    </>
  );
}
