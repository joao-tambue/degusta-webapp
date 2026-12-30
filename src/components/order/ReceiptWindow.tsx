"use client";

import { createPortal } from "react-dom";
import { PanelButton, PanelWindow, Receipt } from "@/components/painel";
import { useLast } from "@/hooks/useLast";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import {
  customerName,
  customerPhone,
  paymentLabel,
  receiptDate,
  receiptItems,
} from "@/utils/orders";

export function ReceiptWindow({ desk }: { desk: OrderDesk }) {
  const open = desk.task === "receipt" && Boolean(desk.taskOrder);
  const order = useLast(open ? desk.taskOrder : undefined);
  if (!order) return null;

  const data = {
    title: order.ticket ? `Talão ${order.ticket.id}` : `Pedido ${order.id}`,
    date: receiptDate(order.created_at),
    customer: customerName(order),
    phone: customerPhone(order),
    address: order.delivery_address,
    items: receiptItems(order.items),
    payment: paymentLabel(order.payment_method),
  };

  return (
    <>
      <PanelWindow
        open={open}
        onClose={desk.endTask}
        title={`Talão do pedido ${order.id}`}
        subtitle="É assim que sai na impressora."
        actions={
          <>
            <PanelButton variant="outline" onClick={desk.endTask}>
              Fechar
            </PanelButton>
            <PanelButton
              variant="dark"
              icon="imprimir"
              onClick={() => window.print()}
            >
              Imprimir
            </PanelButton>
          </>
        }
      >
        <div className="rounded-28 bg-fundo-suave p-5">
          <div className="mx-auto max-w-[320px]">
            <Receipt data={data} className="rounded-t-20" />
            <div
              aria-hidden
              className="h-[15.6px] bg-[url(/painel/picotado.svg)] bg-[length:100%_100%]"
            />
          </div>
        </div>
      </PanelWindow>
      {open &&
        createPortal(
          <div data-impressao aria-hidden>
            <Receipt data={data} />
          </div>,
          document.body,
        )}
    </>
  );
}
