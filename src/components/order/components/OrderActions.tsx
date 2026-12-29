"use client";

import { useState } from "react";
import { Check, Send, X } from "lucide-react";
import { Order, OrderStatus } from "@/components/order/types/recent-order";
import { useMotoboys } from "@/hooks/useMotoboys";
import { OrderMotoboyDropdown } from "@/components/order/components/order-motoboy-dropdown";

type Props = {
  order: Order;
  onAdvance: (orderId: string | number) => void;
  onReject: (orderId: string | number) => void;
};

export function OrderActions({ order, onAdvance, onReject }: Props) {
  const [open, setOpen] = useState(false);

  const {
    motoboys,
    sendOrderToMotoboy,
  } = useMotoboys(Number(order.id));

  return (
    <div className="flex justify-end gap-2 relative">

      {/* PENDENTE */}
      {order.status === OrderStatus.Pending && (
        <>
          <button
            title="Aceitar pedido"
            onClick={() => onAdvance(order.id)}
            className="p-2 rounded hover:bg-green-100 text-green-600"
          >
            <Check size={16} />
          </button>

          <button
            title="Negar pedido"
            onClick={() => onReject(order.id)}
            className="p-2 rounded hover:bg-red-100 text-red-600"
          >
            <X size={16} />
          </button>
        </>
      )}

      {/* ACEITE */}
      {order.status === OrderStatus.Accepted && (
        <div className="relative">
          <button
            title="Enviar para"
            onClick={() => setOpen(prev => !prev)}
            className="p-2 rounded hover:bg-blue-100 text-blue-600"
          >
            <Send size={16} />
          </button>

          {open && (
            <OrderMotoboyDropdown
              motoboys={motoboys}
              onSelect={(motoboyId) => {
                sendOrderToMotoboy(motoboyId);
                setOpen(false);
              }}
              onClose={() => setOpen(false)}
            />
          )}
        </div>
      )}

      {/* A CAMINHO */}
      {order.status === OrderStatus.OnTheWay && (
        <button
          title="Marcar como entregue"
          onClick={() => onAdvance(order.id)}
          className="p-2 rounded hover:bg-green-100 text-green-600"
        >
          <Check size={16} />
        </button>
      )}
    </div>
  );
}