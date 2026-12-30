"use client";

import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import {
  ConnectionNotice,
  KitchenTicket,
  NoAccess,
  PanelButton,
  PanelHeader,
  Segment,
  Segments,
  StateMessage,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useKitchenSlips, useMarkPrinted } from "@/hooks/useKitchen";
import { useNow } from "@/hooks/useNow";
import { slipsSummary, type KitchenSlip } from "@/utils/kitchen";
import { clock, isToday, orderDate } from "@/utils/orders";
import { KitchenBodySkeleton } from "./KitchenSkeleton";
import { PrintSlip } from "./PrintSlip";

const PAGE_SIZE = 40;

const views = [
  { value: "todos", label: "Todos", empty: "Ainda não há talões" },
  {
    value: "por-imprimir",
    label: "Por imprimir",
    empty: "Nenhum talão por imprimir",
  },
  { value: "impressos", label: "Impressos", empty: "Nenhum talão impresso" },
];

export function KitchenScreen() {
  const desktop = useIsDesktop();
  const now = useNow();
  const [chosen, setChosen] = useState<string>();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [printing, setPrinting] = useState<KitchenSlip | null>(null);
  const { slips, forbidden, loading, failed, connection, refresh, refreshing } =
    useKitchenSlips();
  const { markPrinted, isBusy } = useMarkPrinted();

  if (forbidden) return <NoAccess title="Cozinha" area="à cozinha" />;

  const lost = connection.since !== null;

  if (failed && !lost) {
    return (
      <>
        <PanelHeader title="Cozinha" />
        <StateMessage
          icon="cozinha"
          title="Não conseguimos carregar os talões"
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

  const view = chosen ?? (desktop ? "todos" : "por-imprimir");
  const listed = slips.filter(
    ({ printed }) => view === "todos" || printed === (view === "impressos"),
  );
  const segments = (
    <Segments aria-label="Talões">
      {views.map(({ value, label }) => (
        <Segment key={value} value={value}>
          {label}
        </Segment>
      ))}
    </Segments>
  );

  return (
    <Tabs.Root
      value={view}
      onValueChange={(value) => {
        setChosen(value);
        setVisible(PAGE_SIZE);
      }}
      className="flex min-w-0 flex-col gap-4 lg:gap-6"
    >
      <PanelHeader
        title="Cozinha"
        subtitle={
          loading || failed
            ? undefined
            : slipsSummary(slips.filter(({ printed }) => !printed).length)
        }
        subtitleOnMobile
      >
        {desktop && segments}
      </PanelHeader>
      {!desktop && segments}

      {lost && (
        <ConnectionNotice
          since={clock(connection.since ?? now)}
          online={connection.online}
          onRetry={refresh}
          busy={refreshing}
        />
      )}

      {loading && !lost && <KitchenBodySkeleton />}

      <Tabs.Content
        value={view}
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-6 outline-none"
      >
        {!loading && !failed && listed.length === 0 && (
          <StateMessage
            icon="cozinha"
            title={views.find(({ value }) => value === view)?.empty ?? ""}
            text="Os talões dos pedidos aceites aparecem aqui sozinhos."
            className="pt-6 lg:py-[74px]"
          />
        )}
        {listed.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] items-start gap-4">
            {listed.slice(0, visible).map((slip) => (
              <KitchenTicket
                key={slip.id}
                order={slip.order}
                ticket={slip.id}
                time={
                  isToday(slip.createdAt, now) && slip.createdAt
                    ? clock(slip.createdAt)
                    : orderDate(slip.createdAt, now)
                }
                items={slip.items}
                extras={slip.extras}
                customer={slip.customer}
                printed={slip.printed}
                onPrint={() => setPrinting({ ...slip })}
                onMarkPrinted={() => void markPrinted(slip)}
                busy={isBusy(slip)}
              />
            ))}
          </div>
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

      {printing && (
        <PrintSlip
          slip={printing}
          onPrinted={(slip) => {
            if (!slip.printed) void markPrinted(slip);
          }}
          onDone={() => setPrinting(null)}
        />
      )}
    </Tabs.Root>
  );
}
