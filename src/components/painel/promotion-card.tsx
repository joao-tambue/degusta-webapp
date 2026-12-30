import { cn } from "@/lib/utils";
import { formatPercent } from "./format";
import { PanelButton } from "./panel-button";
import { RowAction } from "./row-action";
import { Flame } from "./stat-card";
import { Tag, type TagTone } from "./tag";
import { DishPhoto } from "./tone-circle";
import type { Tone } from "./tones";

export type PromotionStatus = "active" | "scheduled" | "off" | "ended";

const statusTags: Record<PromotionStatus, { text: string; tone: TagTone }> = {
  active: { text: "Ativa", tone: "success" },
  scheduled: { text: "Agendada", tone: "info" },
  off: { text: "Desativada", tone: "neutral" },
  ended: { text: "Terminada", tone: "neutral" },
};

type Props = {
  title: string;
  dates: string;
  discountPercent: number | string;
  status: PromotionStatus;
  image?: string | null;
  tone?: Tone;
  onPickDishes: () => void;
  onEdit: () => void;
  onToggle?: () => void;
  onDelete: () => void;
  busy?: boolean;
  className?: string;
};

export function PromotionCard({
  title,
  dates,
  discountPercent,
  status,
  image,
  tone,
  onPickDishes,
  onEdit,
  onToggle,
  onDelete,
  busy = false,
  className,
}: Props) {
  const live = status === "active" || status === "scheduled";
  const tag = statusTags[status];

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
          !live && "opacity-60",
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
            live ? "bg-fundo-inverso" : "bg-texto-secundario",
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
          <Tag tone={tag.tone}>{tag.text}</Tag>
        </div>
        <div className="flex items-center gap-2">
          <PanelButton
            variant="subtle"
            className="min-w-0 flex-1"
            onClick={onPickDishes}
          >
            Escolher pratos
          </PanelButton>
          <RowAction
            icon="editar"
            label={`Editar ${title}`}
            onClick={onEdit}
            disabled={busy}
          />
          {onToggle && (
            <RowAction
              icon="desativar"
              label={`${live ? "Desativar" : "Ativar"} ${title}`}
              onClick={onToggle}
              disabled={busy}
            />
          )}
          <RowAction
            icon="apagar"
            label={`Remover ${title}`}
            danger
            onClick={onDelete}
            disabled={busy}
          />
        </div>
      </div>
    </article>
  );
}
