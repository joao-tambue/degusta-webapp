"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  formatPrice,
  Icon,
  OrderStatusTag,
  PanelButton,
  PanelDrawer,
  PersonAvatar,
  toneById,
  type IconName,
} from "@/components/painel";
import { ORDERS_HREF } from "@/data/side-bar-data";
import { useCan } from "@/hooks/useCan";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { orderMoment, recentAddresses, type Customer } from "@/utils/customers";
import { monthYear, toDay } from "@/utils/days";
import { parsePhone } from "@/utils/phone";
import { MessageBox } from "./MessageBox";

type Props = {
  open: boolean;
  customer?: Customer;
  now: number;
  onClose: () => void;
};

function Amount({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0 flex-1 basis-0">
      <p className="estilo-titulo-2 truncate">{value}</p>
      <p className="estilo-legenda text-texto-secundario">{label}</p>
    </div>
  );
}

function Contact({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <p className="flex items-start gap-3">
      <Icon name={icon} size={20} className="mt-px text-texto-secundario" />
      <span className="estilo-corpo min-w-0 flex-1 break-words">
        {children}
      </span>
    </p>
  );
}

export function CustomerDrawer({ open, customer, now, onClose }: Props) {
  const desktop = useIsDesktop();
  const sendsSms = useCan("SMS");
  if (!customer) return null;

  const { orders = [], orderCount, spent, average } = customer;
  const money = (value: number) =>
    desktop ? formatPrice(value) : formatPrice(value).replace(" Kz", "");

  return (
    <PanelDrawer
      open={open}
      onClose={onClose}
      compact
      title={customer.name}
      subtitle={`Cliente desde ${monthYear(toDay(customer.since))}`}
      leading={
        <PersonAvatar
          name={customer.name}
          photo={customer.photo}
          size={72}
          tone={toneById(customer.id)}
        />
      }
    >
      <div className="flex shrink-0 gap-3 rounded-28 bg-fundo-superficie p-5">
        <Amount
          value={String(orderCount)}
          label={orderCount === 1 ? "pedido" : "pedidos"}
        />
        {spent !== undefined && (
          <Amount
            value={money(spent)}
            label={desktop ? "gasto total" : "Kz gastos"}
          />
        )}
        {average !== undefined && (
          <Amount
            value={money(Math.round(average))}
            label={desktop ? "por pedido" : "Kz por pedido"}
          />
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-3 rounded-28 bg-fundo-superficie p-5">
        <Contact icon="telefone">{customer.phone}</Contact>
        {customer.email && <Contact icon="email">{customer.email}</Contact>}
        {recentAddresses(customer).map((address) => (
          <Contact key={address} icon="morada">
            {address}
          </Contact>
        ))}
      </div>
      {sendsSms && parsePhone(customer.phone) && (
        <MessageBox customer={customer} />
      )}
      {orders.length > 0 && (
        <section className="flex shrink-0 flex-col gap-4 rounded-28 bg-fundo-superficie p-5">
          <div className="flex items-center gap-3">
            <h3 className="estilo-titulo-3 min-w-0 flex-1">Últimos pedidos</h3>
            <PanelButton asChild variant="subtle">
              <Link
                href={`${ORDERS_HREF}?vista=lista&cliente=${customer.id}`}
                aria-label="Ver todos os pedidos"
              >
                Ver todos
              </Link>
            </PanelButton>
          </div>
          {orders.slice(0, desktop ? 2 : 4).map((order) => (
            <div key={order.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="estilo-corpo-forte truncate">Pedido {order.id}</p>
                <p className="estilo-legenda text-texto-secundario">
                  {orderMoment(order.created_at, now)}
                </p>
              </div>
              <OrderStatusTag status={order.status ?? ""} />
              <p className="estilo-corpo-forte shrink-0">
                {formatPrice(order.total ?? 0)}
              </p>
            </div>
          ))}
        </section>
      )}
    </PanelDrawer>
  );
}
