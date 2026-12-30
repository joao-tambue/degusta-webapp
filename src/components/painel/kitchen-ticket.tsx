import { cn } from "@/lib/utils";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { Tag } from "./tag";

type Props = {
  order: number | string;
  ticket: number | string;
  time: string;
  items: { name: string; quantity: number }[];
  extras?: string[];
  customer?: string;
  printed: boolean;
  onPrint: () => void;
  onMarkPrinted: () => void;
  busy?: boolean;
  className?: string;
};

export function KitchenTicket({
  order,
  ticket,
  time,
  items,
  extras = [],
  customer,
  printed,
  onPrint,
  onMarkPrinted,
  busy = false,
  className,
}: Props) {
  return (
    <article className={cn("flex min-w-0 flex-col text-texto-principal", className)}>
      <div className="flex flex-1 flex-col gap-4 rounded-t-20 bg-fundo-superficie px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="estilo-titulo-2 truncate">Pedido {order}</h3>
            <p className="estilo-legenda text-texto-secundario">
              Talão {ticket}
            </p>
          </div>
          <p className="estilo-titulo-3 shrink-0 whitespace-nowrap">{time}</p>
        </div>
        <ul className="estilo-titulo-3">
          {items.map(({ name, quantity }, index) => (
            <li key={index}>
              {quantity} × {name}
            </li>
          ))}
        </ul>
        {extras.length > 0 && (
          <ul className="estilo-corpo rounded-12 bg-espera-fundo p-3 text-espera-texto">
            {extras.map((extra, index) => (
              <li key={index}>{extra}</li>
            ))}
          </ul>
        )}
        {customer && (
          <p className="estilo-corpo break-words text-texto-secundario">
            {customer}
          </p>
        )}
        <div className="mt-auto flex h-11 items-center justify-between gap-2">
          {printed ? (
            <>
              <Tag tone="success">Impresso</Tag>
              <RowAction
                icon="imprimir"
                label="Imprimir de novo"
                onClick={onPrint}
                disabled={busy}
              />
            </>
          ) : (
            <>
              <PanelButton
                variant="dark"
                className="flex-1"
                onClick={onPrint}
                disabled={busy}
              >
                Imprimir
              </PanelButton>
              <RowAction
                icon="confirmar"
                label="Marcar como impresso"
                onClick={onMarkPrinted}
                disabled={busy}
              />
            </>
          )}
        </div>
      </div>
      <div
        aria-hidden
        className="h-[13px] shrink-0 bg-[url(/painel/picotado.svg)] bg-repeat-x"
      />
    </article>
  );
}
