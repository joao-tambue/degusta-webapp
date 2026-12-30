"use client";

import { useState } from "react";
import {
  formatCount,
  OptionRow,
  PanelButton,
  PanelWindow,
  Placeholder,
} from "@/components/painel";
import { useCouriers } from "@/hooks/useCouriers";
import { useLast } from "@/hooks/useLast";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import { inStage } from "@/utils/orders";
import type { Order } from "./types/recent-order";

type Props = { desk: OrderDesk; orders: Order[] };

export function CourierWindow({ desk, orders }: Props) {
  const open = desk.task === "courier" && Boolean(desk.taskOrder);
  const order = useLast(open ? desk.taskOrder : undefined);
  const { couriers, loading, failed, forbidden, refresh } = useCouriers(open);
  const [chosen, setChosen] = useState<{ order: string; id: string }>();
  if (!order) return null;

  const options = couriers
    .map((courier) => ({
      courier,
      load: orders.filter(
        (item) =>
          inStage(item, "on_the_way") &&
          String(item.assigned_courier) === String(courier.id),
      ).length,
    }))
    .sort((a, b) => a.load - b.load);
  const picked = chosen?.order === String(order.id) ? chosen.id : undefined;
  const selected =
    options.find(({ courier }) => String(courier.id) === picked) ?? options[0];
  const busy = desk.isBusy(order);

  async function send() {
    if (!order) return;
    const sent = selected
      ? await desk.send(order, selected.courier)
      : await desk.advance(order);
    if (sent) desk.endTask();
  }

  const withoutList = !loading && options.length === 0;
  const retry = withoutList && failed && !forbidden;

  return (
    <PanelWindow
      open={open}
      onClose={desk.endTask}
      title={`Quem leva o pedido ${order.id}?`}
      subtitle={order.delivery_address}
      actions={
        <>
          <PanelButton variant="outline" onClick={desk.endTask}>
            Cancelar
          </PanelButton>
          <PanelButton
            onClick={retry ? refresh : () => void send()}
            disabled={busy || loading}
          >
            {retry && "Tentar de novo"}
            {withoutList && !retry && "Marcar a caminho"}
            {!withoutList && (
              <>
                Enviar
                {selected && (
                  <span className="min-w-0 truncate max-lg:hidden -ml-1">
                    com {selected.courier.name.split(" ")[0]}
                  </span>
                )}
              </>
            )}
          </PanelButton>
        </>
      }
    >
      {loading && (
        <div aria-busy className="flex flex-col gap-3">
          <Placeholder className="h-[74px] rounded-28" />
          <Placeholder className="h-[74px] rounded-28" />
        </div>
      )}
      {withoutList && (
        <p className="estilo-corpo text-texto-secundario">
          {retry && "Não conseguimos carregar os estafetas."}
          {!retry &&
            (forbidden
              ? "A tua função não deixa ver os estafetas. Podes marcar o pedido como a caminho na mesma."
              : "Ainda não há estafetas registados. Podes marcar o pedido como a caminho na mesma.")}
        </p>
      )}
      {options.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Estafetas"
          className="flex flex-col gap-3"
        >
          {options.map(({ courier, load }) => (
            <OptionRow
              key={courier.id}
              name="estafeta"
              icon="estafeta"
              title={courier.name}
              detail={
                load ? `${formatCount(load, "pedido")} na rua` : "Livre agora"
              }
              checked={courier === selected?.courier}
              onSelect={() =>
                setChosen({ order: String(order.id), id: String(courier.id) })
              }
              disabled={busy}
            />
          ))}
        </div>
      )}
    </PanelWindow>
  );
}
