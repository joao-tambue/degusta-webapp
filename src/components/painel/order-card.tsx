import { OrderStatus } from "@/components/order/types/recent-order";
import { cn } from "@/lib/utils";
import { formatPrice } from "./format";
import { Icon } from "./icon";
import { nextSteps } from "./order-status";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { DishPhoto } from "./tone-circle";

type Props = {
  number: number | string;
  status: string;
  time: string;
  customer: string;
  photos?: (string | null)[];
  items: string;
  address: string;
  courier?: string;
  total: number | string;
  onAdvance: () => void;
  onReject: () => void;
  onOpen?: () => void;
  busy?: boolean;
  className?: string;
};

export function OrderCard({
  number,
  status,
  time,
  customer,
  photos = [],
  items,
  address,
  courier,
  total,
  onAdvance,
  onReject,
  onOpen,
  busy = false,
  className,
}: Props) {
  const pending = status === OrderStatus.Pending;
  const nextStep = nextSteps[status];

  return (
    <article
      className={cn(
        "relative flex min-w-0 flex-col gap-3 rounded-20 bg-fundo-superficie p-4 text-texto-principal",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="estilo-titulo-3 truncate">
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className="cursor-pointer outline-none after:absolute after:inset-0 after:rounded-20 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-linha-foco"
            >
              Pedido {number}
            </button>
          ) : (
            <>Pedido {number}</>
          )}
        </h3>
        <span className="estilo-legenda shrink-0 text-texto-secundario">
          {time}
        </span>
      </div>
      <p className="estilo-corpo">{customer}</p>
      {photos.length > 0 && (
        <div className="flex items-center gap-2">
          {photos.slice(0, 2).map((photo, index) => (
            <DishPhoto key={index} src={photo} size={44} />
          ))}
        </div>
      )}
      <p className="estilo-legenda line-clamp-2 text-texto-secundario">
        {items}
      </p>
      <p className="flex items-center gap-2">
        <Icon
          name={courier ? "estafeta" : "morada"}
          size={16}
          className="text-texto-secundario"
        />
        <span className="estilo-legenda min-w-0 flex-1 truncate">
          {courier ?? address}
        </span>
      </p>
      <div
        className={cn(
          "mt-auto flex",
          pending
            ? "flex-col gap-3"
            : "min-h-11 flex-wrap items-center justify-between gap-2",
        )}
      >
        <p className="estilo-preco grow-[999] whitespace-nowrap">{formatPrice(total)}</p>
        {pending ? (
          <div className="relative flex items-center gap-2">
            <RowAction
              icon="fechar"
              label="Rejeitar"
              danger
              onClick={onReject}
              disabled={busy}
            />
            <PanelButton
              className="flex-1"
              onClick={onAdvance}
              disabled={busy}
            >
              Aceitar
            </PanelButton>
          </div>
        ) : (
          nextStep && (
            <PanelButton
              className="relative grow"
              variant={nextStep.variant}
              onClick={onAdvance}
              disabled={busy}
            >
              {nextStep.label}
            </PanelButton>
          )
        )}
      </div>
    </article>
  );
}
