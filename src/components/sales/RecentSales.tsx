"use client";

import type { Order } from "@/components/order/types/recent-order";
import {
  BarChart,
  ChartCard,
  ChartEmpty,
  DishPhoto,
  formatCount,
  PanelButton,
  PersonAvatar,
  Placeholder,
  RankCard,
  ShareBars,
  toneById,
  ToneCircle,
} from "@/components/painel";
import { useDishes } from "@/hooks/useDishes";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useSalesLists, type OptionalList } from "@/hooks/useSalesLists";
import type { ActiveUser } from "@/services/users.service";
import { cn } from "@/lib/utils";
import {
  hourBars,
  sourceRows,
  weekBars,
  type Period,
  type Slice,
} from "@/utils/sales";

const LIST_SIZE = 4;

type Props = { period: Period; slice: Slice; orders: Order[] };

const describe = (value: number) => formatCount(value, "pedido");

function Waiting({ title, onRetry }: { title: string; onRetry?: () => void }) {
  return (
    <ChartCard title={title}>
      {onRetry ? (
        <>
          <ChartEmpty>Não deu para carregar.</ChartEmpty>
          <PanelButton
            variant="outline"
            className="self-start"
            onClick={onRetry}
          >
            Tentar agora
          </PanelButton>
        </>
      ) : (
        <div aria-busy className="flex flex-col gap-4">
          {Array.from({ length: LIST_SIZE }, (_, index) => (
            <Placeholder key={index} className="h-10 w-full" />
          ))}
        </div>
      )}
    </ChartCard>
  );
}

function CustomersCard({
  title,
  list,
}: {
  title: string;
  list: OptionalList<ActiveUser>;
}) {
  if (list.hidden) return null;
  if (!list.items) {
    return (
      <Waiting title={title} onRetry={list.failed ? list.refresh : undefined} />
    );
  }
  return (
    <RankCard
      title={title}
      empty="Ainda não há clientes com pedidos."
      rows={list.items.slice(0, LIST_SIZE).map((user) => ({
        id: user.id,
        name: user.name || "Cliente",
        value: formatCount(user.total_orders, "pedido"),
        leading: (
          <PersonAvatar
            name={user.name || "Cliente"}
            photo={user.profile_picture}
            size={40}
            tone={toneById(user.id)}
          />
        ),
      }))}
    />
  );
}

export function RecentSales({ period, slice, orders }: Props) {
  const desktop = useIsDesktop();
  const { sources, dishes, active, quiet } = useSalesLists();
  const menu = useDishes().dishes;
  const daily = period === "day";
  const answers = sourceRows(sources.items ?? []);

  return (
    <>
      <div
        className={cn(
          "grid gap-4",
          !sources.hidden && "lg:grid-cols-[minmax(0,728fr)_minmax(0,368fr)]",
        )}
      >
        <ChartCard
          title={daily ? "Pedidos por hora" : "Pedidos por dia"}
          subtitle={`${describe(orders.length)} ${daily ? "hoje" : "nos últimos 7 dias"}`}
          className="lg:min-h-[401px]"
        >
          <BarChart
            label={daily ? "Pedidos por hora" : "Pedidos por dia"}
            describe={describe}
            maxHeight={192}
            className="h-[260px]"
            barClassName={daily ? "w-3/5 max-w-8" : "w-8"}
            bars={
              daily
                ? hourBars(orders, !desktop)
                : weekBars(orders, slice, !desktop)
            }
          />
        </ChartCard>
        {!sources.hidden && !sources.items && (
          <Waiting
            title="Como nos conhecem"
            onRetry={sources.failed ? sources.refresh : undefined}
          />
        )}
        {sources.items && (
          <ChartCard
            title="Como nos conhecem"
            subtitle="Resposta dada ao abrir a app"
          >
            {answers.length > 0 ? (
              <ShareBars label="Como nos conhecem" rows={answers} />
            ) : (
              <ChartEmpty>Ainda ninguém respondeu.</ChartEmpty>
            )}
          </ChartCard>
        )}
      </div>
      <div className="grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
        {!dishes.hidden && !dishes.items && (
          <Waiting
            title="Pratos mais pedidos"
            onRetry={dishes.failed ? dishes.refresh : undefined}
          />
        )}
        {dishes.items && (
          <RankCard
            title="Pratos mais pedidos"
            empty="Ainda não há pratos pedidos."
            rows={dishes.items
              .slice(0, LIST_SIZE)
              .map(({ product_id, name, total }) => ({
                id: product_id,
                name,
                value: formatCount(total, "unidade"),
                leading: (
                  <ToneCircle size={40} tone={toneById(product_id)}>
                    <DishPhoto
                      size={36}
                      src={menu.find(({ id }) => id === product_id)?.image}
                    />
                  </ToneCircle>
                ),
              }))}
          />
        )}
        <CustomersCard title="Clientes mais ativos" list={active} />
        <CustomersCard title="Clientes menos ativos" list={quiet} />
      </div>
    </>
  );
}
