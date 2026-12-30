"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Icon,
  type IconName,
  OrderStatusTag,
  OrderStep,
  PanelButton,
  PanelDrawer,
  type StepState,
  ValueRow,
} from "@/components/painel";
import { CUSTOMERS_HREF } from "@/data/side-bar-data";
import { useCouriers } from "@/hooks/useCouriers";
import { useLast } from "@/hooks/useLast";
import { useNow } from "@/hooks/useNow";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import {
  clock,
  customerName,
  customerPhone,
  elapsed,
  orderDate,
  orderLines,
  paymentDetail,
} from "@/utils/orders";
import { can } from "@/utils/permissions/rbac";
import { formatPhone, parsePhone } from "@/utils/phone";
import { OrderStatus, type Order } from "./types/recent-order";

type StepTime =
  "created_at" | "accepted_at" | "sent_at" | "delivered_at" | "rejected_at";

const stages: { status: OrderStatus; label: string; time: StepTime }[] = [
  {
    status: OrderStatus.Pending,
    label: "Pedido recebido",
    time: "created_at",
  },
  { status: OrderStatus.Accepted, label: "Na cozinha", time: "accepted_at" },
  { status: OrderStatus.OnTheWay, label: "A caminho", time: "sent_at" },
  { status: OrderStatus.Delivered, label: "Entregue", time: "delivered_at" },
];

function Card({
  tight = false,
  children,
}: {
  tight?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "shrink-0 rounded-28 bg-fundo-superficie",
        tight ? "p-4" : "p-5",
      )}
    >
      {children}
    </section>
  );
}

function Steps({ order, tight }: { order: Order; tight: boolean }) {
  const timeOf = (field: StepTime) => {
    const value = order[field];
    return value ? clock(value) : undefined;
  };
  const current = stages.findIndex(({ status }) => status === order.status);

  const stateOf = (index: number): StepState => {
    if (order.status === OrderStatus.Delivered || index < current) {
      return "done";
    }
    return index === current ? "current" : "todo";
  };

  return (
    <Card tight={tight}>
      <ol aria-label="Etapas" className="flex flex-col gap-1">
        {current === -1 ? (
          <>
            <OrderStep
              label="Pedido recebido"
              state="done"
              time={timeOf("created_at")}
            />
            <OrderStep
              label={
                order.status === OrderStatus.Rejected
                  ? "Rejeitado"
                  : "Cancelado pelo cliente"
              }
              state="current"
              time={timeOf("rejected_at")}
              icon="fechar"
              last
            />
          </>
        ) : (
          stages.map(({ status, label, time }, index) => (
            <OrderStep
              key={status}
              label={label}
              state={stateOf(index)}
              time={timeOf(time)}
              last={index === stages.length - 1}
            />
          ))
        )}
      </ol>
    </Card>
  );
}

function Line({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className="flex gap-3">
      <Icon name={icon} size={20} className="mt-px text-texto-secundario" />
      <span className="estilo-corpo min-w-0 flex-1 break-words">
        {children}
      </span>
    </p>
  );
}

function Customer({ order }: { order: Order }) {
  const { couriers } = useCouriers(Boolean(order.assigned_courier));
  const courierPhone = couriers.find(
    ({ id }) => String(id) === String(order.assigned_courier),
  )?.phone_number;
  const phone = customerPhone(order);

  return (
    <Card>
      <div className="flex flex-col gap-3 text-texto-principal">
        <div className="flex min-h-11 items-center gap-2">
          <h3 className="estilo-titulo-3 min-w-0 flex-1 break-words">
            {customerName(order)}
          </h3>
          {phone && (
            <PanelButton asChild variant="subtle" icon="telefone">
              <a
                href={`tel:+244${parsePhone(phone)}`}
                aria-label={`Ligar para ${phone}`}
              >
                {phone}
              </a>
            </PanelButton>
          )}
        </div>
        <Line icon="morada">{order.delivery_address}</Line>
        <Line icon="cartao">{paymentDetail(order.payment_method)}</Line>
        {order.assigned_courier_name && (
          <Line icon="estafeta">
            {order.assigned_courier_name}
            {courierPhone && `, ${formatPhone(parsePhone(courierPhone))}`}
          </Line>
        )}
      </div>
    </Card>
  );
}

function Items({ order, tight }: { order: Order; tight: boolean }) {
  return (
    <Card tight={tight}>
      <dl className={cn("flex flex-col", tight ? "gap-2" : "gap-3")}>
        {orderLines(order).map((line, index) => (
          <ValueRow key={index} {...line} />
        ))}
        <ValueRow label="Total" value={order.total ?? 0} total />
      </dl>
    </Card>
  );
}

function Actions({ order, desk }: { order: Order; desk: OrderDesk }) {
  const busy = desk.isBusy(order);
  const seesCustomers = useAuthStore((state) =>
    can(state.user?.role, "CUSTOMERS"),
  );

  if (order.status === OrderStatus.Pending) {
    return (
      <>
        <PanelButton
          variant="outline"
          onClick={() => desk.start("reject", order)}
          disabled={busy}
        >
          Rejeitar
        </PanelButton>
        <PanelButton onClick={() => desk.next(order)} disabled={busy}>
          Aceitar pedido
        </PanelButton>
      </>
    );
  }

  return (
    <>
      <PanelButton
        variant="outline"
        icon="imprimir"
        onClick={() => desk.start("receipt", order)}
      >
        Imprimir talão
      </PanelButton>
      {order.status === OrderStatus.Accepted && (
        <PanelButton
          icon="estafeta"
          onClick={() => desk.next(order)}
          disabled={busy}
        >
          Enviar pedido
        </PanelButton>
      )}
      {order.status === OrderStatus.OnTheWay && (
        <PanelButton onClick={() => desk.next(order)} disabled={busy}>
          <span className="lg:hidden">Entregue</span>
          <span className="hidden lg:inline">Marcar como entregue</span>
        </PanelButton>
      )}
      {order.status === OrderStatus.Delivered &&
        seesCustomers &&
        order.customer?.id && (
          <PanelButton asChild variant="dark" icon="perfil">
            <Link href={`${CUSTOMERS_HREF}?cliente=${order.customer.id}`}>
              Ver cliente
            </Link>
          </PanelButton>
        )}
    </>
  );
}

export function OrderDetail({ desk }: { desk: OrderDesk }) {
  const order = useLast(desk.detail);
  const now = useNow();
  if (!order) return null;

  const pending = order.status === OrderStatus.Pending;
  const tight = order.status === OrderStatus.OnTheWay;
  const delivered = order.status === OrderStatus.Delivered;
  const ago = pending && elapsed(order.created_at, now, true);

  return (
    <PanelDrawer
      open={Boolean(desk.detail)}
      onClose={desk.close}
      title={`Pedido ${order.id}`}
      subtitle={[orderDate(order.created_at, now), ago]
        .filter(Boolean)
        .join(", ")}
      actions={<Actions order={order} desk={desk} />}
    >
      <OrderStatusTag
        status={order.status ?? ""}
        className={cn("self-start", tight && "-mt-2", delivered && "-mt-1")}
      />
      <div
        className={cn(
          "flex flex-col",
          tight && "-mt-2 gap-3",
          delivered && "-mt-1 gap-4",
          !tight && !delivered && "gap-5",
        )}
      >
        {pending ? (
          <>
            <Items order={order} tight={false} />
            <Customer order={order} />
            <Steps order={order} tight={false} />
          </>
        ) : (
          <>
            <Steps order={order} tight={tight} />
            <Customer order={order} />
            <Items order={order} tight={tight} />
          </>
        )}
      </div>
    </PanelDrawer>
  );
}
