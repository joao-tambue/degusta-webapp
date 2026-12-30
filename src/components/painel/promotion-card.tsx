import { cn } from "@/lib/utils";
import { formatPercent } from "./format";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { Flame } from "./stat-card";
import { Tag } from "./tag";
import { DishPhoto } from "./tone-circle";
import type { Tone } from "./tones";

type Props = {
  title: string;
  dates: string;
  discountPercent: number | string;
  active: boolean;
  image?: string | null;
  tone?: Tone;
  onPickDishes: () => void;
  onEdit: () => void;
  onDeactivate: () => void;
  onDelete: () => void;
  className?: string;
};

export function PromotionCard({
  title,
  dates,
  discountPercent,
  active,
  image,
  tone,
  onPickDishes,
  onEdit,
  onDeactivate,
  onDelete,
  className,
}: Props) {
  return (
    <article
      className={cn(
        "min-w-0 rounded-28 bg-fundo-superficie p-2 text-texto-principal",
        className,
      )}
    >
      <div
        data-tom={tone}
        className={cn(
          "relative h-44 overflow-hidden rounded-20 bg-tom-fundo",
          !active && "opacity-60",
        )}
      >
        <Flame className="top-[-60px] left-[-30px] h-[303.75px] w-[300px]" />
        {image && (
          <DishPhoto
            src={image}
            size={190}
            className="absolute top-5 right-[-2px]"
          />
        )}
        <span
          className={cn(
            "estilo-titulo-3 absolute top-3 left-3 flex h-9 items-center rounded-full px-3 text-texto-inverso",
            active ? "bg-fundo-inverso" : "bg-texto-secundario",
          )}
        >
          −{formatPercent(discountPercent)}
        </span>
      </div>
      <div className="flex flex-col gap-4 px-3 pt-4 pb-3">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="estilo-titulo-3 truncate">{title}</h3>
            <p className="estilo-legenda text-texto-secundario">{dates}</p>
          </div>
          <Tag tone={active ? "success" : "neutral"}>
            {active ? "Ativa" : "Terminada"}
          </Tag>
        </div>
        <div className="flex items-center gap-2">
          <PanelButton
            variant="subtle"
            className="min-w-0 flex-1"
            onClick={onPickDishes}
          >
            Escolher pratos
          </PanelButton>
          <RowAction icon="editar" label="Editar" onClick={onEdit} />
          {active && (
            <RowAction
              icon="desativar"
              label="Desativar"
              onClick={onDeactivate}
            />
          )}
          <RowAction icon="apagar" label="Remover" danger onClick={onDelete} />
        </div>
      </div>
    </article>
  );
}
