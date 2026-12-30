"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ConnectionNotice,
  FilterPill,
  FilterPills,
  Icon,
  NoAccess,
  PanelButton,
  PanelHeader,
  SearchField,
  Segment,
  Segments,
  StateMessage,
} from "@/components/painel";
import { useDishPhotos } from "@/hooks/useDishPhotos";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNow } from "@/hooks/useNow";
import { useOrders } from "@/hooks/useOrders";
import { useOrderWindows } from "@/hooks/useOrderWindows";
import { panelToast } from "@/lib/panel-toast";
import { exportService } from "@/services/export.service";
import {
  clock,
  inStage,
  isToday,
  matchesOrder,
  ongoingSummary,
  type StageKey,
} from "@/utils/orders";
import { formatPhone, parsePhone } from "@/utils/phone";
import { OrdersBoard } from "./OrdersBoard";
import { OrdersTable, OrderTile } from "./OrderPieces";
import { OrdersBodySkeleton } from "./OrdersSkeleton";
import { OrderWindows } from "./OrderWindows";
import { PaymentFilter } from "./PaymentFilter";

const PAGE_SIZE = 50;

const listStages: { stage: StageKey; label: string; empty: string }[] = [
  {
    stage: "pending",
    label: "Por aceitar",
    empty: "Nenhum pedido por aceitar",
  },
  { stage: "accepted", label: "Na cozinha", empty: "Nenhum pedido na cozinha" },
  { stage: "on_the_way", label: "A caminho", empty: "Nenhum pedido a caminho" },
  { stage: "delivered", label: "Entregues", empty: "Nenhum pedido entregue" },
  { stage: "rejected", label: "Rejeitados", empty: "Nenhum pedido rejeitado" },
];

export function OrdersScreen() {
  const params = useSearchParams();
  const [view, setView] = useState(() =>
    params.get("vista") === "lista" ? "lista" : "quadro",
  );
  const [stage, setStage] = useState<StageKey | "all">("all");
  const [mobileStage, setMobileStage] = useState<StageKey>("pending");
  const [customerId] = useState(() => params.get("cliente"));
  const [typed, setSearch] = useState<string | null>(null);
  const [payment, setPayment] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [exporting, setExporting] = useState(false);

  const desktop = useIsDesktop();
  const now = useNow();
  const photos = useDishPhotos();
  const {
    orders,
    loading,
    forbidden,
    failed,
    updatedAt,
    connection,
    refresh,
    refreshing,
  } = useOrders();
  const desk = useOrderWindows(orders);
  const customer = orders.find(
    (order) => customerId && String(order.customer?.id) === customerId,
  )?.customer;
  const search = typed ?? formatPhone(parsePhone(customer?.phone ?? ""));

  const matching = orders.filter(
    (order) =>
      matchesOrder(order, search) &&
      (!payment || order.payment_method === payment),
  );
  const listed =
    stage === "all"
      ? matching
      : matching.filter((order) => inStage(order, stage));
  const lost = connection.since !== null;

  const mobileOrders = (key: StageKey) =>
    orders.filter(
      (order) =>
        inStage(order, key) &&
        ((key !== "delivered" && key !== "rejected") ||
          isToday(order.created_at, now)),
    );
  const onlyCustomer = !desktop && search ? customer : undefined;
  const mobileList = onlyCustomer ? matching : mobileOrders(mobileStage);

  function clearSearch() {
    setSearch("");
    setPayment("");
    setVisible(PAGE_SIZE);
  }

  async function exportOrders() {
    setExporting(true);
    try {
      await exportService.orders();
    } catch {
      panelToast.error("Não deu para exportar os pedidos", "Tenta outra vez.");
    } finally {
      setExporting(false);
    }
  }

  if (forbidden) return <NoAccess title="Pedidos" area="aos pedidos" />;

  const notice = lost && (
    <ConnectionNotice
      since={clock(connection.since ?? now)}
      online={connection.online}
      onRetry={refresh}
      busy={refreshing}
    />
  );

  if (failed && !lost) {
    return (
      <>
        <PanelHeader title="Pedidos" />
        <StateMessage
          icon="pedidos"
          title="Não conseguimos carregar os pedidos"
          text="O painel volta a tentar sozinho daqui a pouco."
          className="py-8 lg:py-[98px]"
        >
          <PanelButton variant="dark" onClick={refresh} disabled={refreshing}>
            Tentar agora
          </PanelButton>
        </StateMessage>
      </>
    );
  }

  const subtitle = loading
    ? undefined
    : lost && updatedAt
      ? `Atualizado às ${clock(updatedAt)}`
      : ongoingSummary(orders);

  const nothingFound = matching.length === 0 && Boolean(search || payment);

  return (
    <Tabs.Root
      value={view}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4 lg:gap-6"
    >
      <PanelHeader title="Pedidos" subtitle={failed ? undefined : subtitle}>
        {desktop && (
          <>
            <SearchField
              label="Pedido ou cliente"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setVisible(PAGE_SIZE);
              }}
            >
              <PaymentFilter value={payment} onChange={setPayment} />
            </SearchField>
            <Segments aria-label="Vista">
              <Segment value="quadro">Quadro</Segment>
              <Segment value="lista">Lista</Segment>
            </Segments>
            <PanelButton
              variant="outline"
              icon="exportar"
              onClick={() => void exportOrders()}
              disabled={exporting}
            >
              Exportar
            </PanelButton>
          </>
        )}
      </PanelHeader>

      {notice}

      {loading && !lost && <OrdersBodySkeleton />}

      {!loading && !failed && !desktop && (
        <div className="flex min-w-0 flex-col gap-4">
          <FilterPills
            aria-label={onlyCustomer ? "Cliente" : "Estado dos pedidos"}
          >
            {onlyCustomer && (
              <FilterPill
                active
                aria-label={`Deixar de ver só ${onlyCustomer.name}`}
                className="gap-2"
                onClick={clearSearch}
              >
                {onlyCustomer.name}
                <Icon name="fechar" size={16} />
              </FilterPill>
            )}
            {!onlyCustomer &&
              listStages.map(({ stage: key, label }) => {
                const count = mobileOrders(key).length;
                const name =
                  key === "delivered" || key === "rejected"
                    ? `${label} hoje`
                    : label;
                return (
                  <FilterPill
                    key={key}
                    active={mobileStage === key}
                    onClick={() => setMobileStage(key)}
                  >
                    {count > 0 ? `${name}, ${count}` : name}
                  </FilterPill>
                );
              })}
          </FilterPills>
          {mobileList.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {mobileList.map((order) => (
                <OrderTile
                  key={order.id}
                  order={order}
                  desk={desk}
                  now={now}
                  photos={photos}
                />
              ))}
            </div>
          ) : (
            <StateMessage
              icon="pedidos"
              title={
                listStages.find((item) => item.stage === mobileStage)?.empty ??
                ""
              }
              text="Os pedidos novos aparecem aqui sozinhos."
              className="pt-6"
            />
          )}
        </div>
      )}

      {!loading && !failed && desktop && (
        <div className="min-w-0">
          {nothingFound ? (
            <StateMessage
              icon="pesquisa"
              tone="mar"
              title={
                search.trim()
                  ? `Nenhum pedido com “${search.trim()}”`
                  : "Nenhum pedido com este pagamento"
              }
              text={
                search.trim()
                  ? "Confirma se está bem escrito ou procura pelo número do pedido."
                  : "Escolhe outro pagamento ou vê todos os pedidos."
              }
              className="py-[74px]"
            >
              <PanelButton variant="outline" onClick={clearSearch}>
                Limpar pesquisa
              </PanelButton>
            </StateMessage>
          ) : (
            <>
              <Tabs.Content
                value="quadro"
                tabIndex={-1}
                className="outline-none"
              >
                <OrdersBoard
                  orders={matching}
                  desk={desk}
                  now={now}
                  photos={photos}
                />
              </Tabs.Content>
              <Tabs.Content
                value="lista"
                tabIndex={-1}
                className="flex flex-col gap-6 outline-none data-[state=inactive]:hidden"
              >
                <FilterPills aria-label="Estado dos pedidos">
                  <FilterPill
                    active={stage === "all"}
                    onClick={() => {
                      setStage("all");
                      setVisible(PAGE_SIZE);
                    }}
                  >
                    Todos
                  </FilterPill>
                  {listStages.map(({ stage: key, label }) => (
                    <FilterPill
                      key={key}
                      active={stage === key}
                      onClick={() => {
                        setStage(key);
                        setVisible(PAGE_SIZE);
                      }}
                    >
                      {label}
                    </FilterPill>
                  ))}
                </FilterPills>
                {listed.length > 0 ? (
                  <OrdersTable
                    orders={listed.slice(0, visible)}
                    desk={desk}
                    now={now}
                  />
                ) : (
                  <StateMessage
                    icon="pedidos"
                    title={
                      listStages.find((item) => item.stage === stage)?.empty ??
                      "Ainda não há pedidos"
                    }
                    text="Os pedidos novos aparecem aqui sozinhos."
                  />
                )}
                {listed.length > visible && (
                  <PanelButton
                    variant="outline"
                    className="self-center"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                  >
                    Mostrar mais
                  </PanelButton>
                )}
              </Tabs.Content>
            </>
          )}
        </div>
      )}

      <OrderWindows desk={desk} orders={orders} />
    </Tabs.Root>
  );
}
