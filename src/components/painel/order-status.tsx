import type { ComponentProps } from "react";
import { OrderStatus } from "@/components/order/types/recent-order";
import { cn } from "@/lib/utils";
import type { PanelButton } from "./panel-button";

const statuses: Record<string, { label: string; className: string }> = {
  [OrderStatus.Pending]: {
    label: "Pendente",
    className: "bg-espera-fundo text-espera-texto",
  },
  [OrderStatus.Accepted]: {
    label: "Aceite",
    className: "bg-info-fundo text-info-texto",
  },
  [OrderStatus.OnTheWay]: {
    label: "A caminho",
    className: "bg-fundo-inverso text-texto-inverso",
  },
  [OrderStatus.Delivered]: {
    label: "Entregue",
    className: "bg-sucesso-fundo text-sucesso-texto",
  },
  canceled: {
    label: "Cancelado",
    className: "bg-fundo-suave text-texto-secundario",
  },
  [OrderStatus.Rejected]: {
    label: "Rejeitado",
    className: "bg-erro-fundo text-erro-texto",
  },
};

type NextStep = {
  label: string;
  variant: ComponentProps<typeof PanelButton>["variant"];
};

export const nextSteps: Record<string, NextStep | undefined> = {
  [OrderStatus.Pending]: { label: "Aceitar", variant: "primary" },
  [OrderStatus.Accepted]: { label: "Enviar", variant: "dark" },
  [OrderStatus.OnTheWay]: { label: "Entregue", variant: "outline" },
};

type Props = { status: string; className?: string };

export function OrderStatusTag({ status, className }: Props) {
  const { label, className: colors } = statuses[status] ?? {
    ...statuses.canceled,
    label: status,
  };

  return (
    <span
      className={cn(
        "estilo-legenda inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3 whitespace-nowrap",
        colors,
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
