"use client";

import { ConfirmWindow } from "@/components/painel";
import { useLast } from "@/hooks/useLast";
import type { OrderDesk } from "@/hooks/useOrderWindows";
import { customerName } from "@/utils/orders";

export function RejectWindow({ desk }: { desk: OrderDesk }) {
  const open = desk.task === "reject" && Boolean(desk.taskOrder);
  const order = useLast(open ? desk.taskOrder : undefined);
  if (!order) return null;

  const more = <span className="hidden lg:inline"> pedido</span>;

  return (
    <ConfirmWindow
      open={open}
      onClose={desk.endTask}
      onConfirm={async () => {
        if (await desk.reject(order)) desk.endTask();
      }}
      icon="fechar"
      title={`Rejeitar o pedido ${order.id}?`}
      text={`${customerName(order)} recebe um aviso e o pedido vai para os rejeitados. Não dá para voltar atrás.`}
      cancel={<span>Manter{more}</span>}
      confirm={<span>Rejeitar{more}</span>}
      busy={desk.isBusy(order)}
    />
  );
}
