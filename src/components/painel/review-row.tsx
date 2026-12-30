import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { PanelButton } from "./panel-button";
import { Row } from "./rows";
import { Stars } from "./stars";
import { Tag } from "./tag";
import { DishPhoto, ToneCircle } from "./tone-circle";
import type { Tone } from "./tones";

type Props = {
  dish: string;
  image?: string | null;
  tone?: Tone;
  customer: string;
  rating: number;
  comment: string;
  date: string;
  hidden?: boolean;
  onOpen: () => void;
};

export function ReviewRow({
  dish,
  image,
  tone,
  customer,
  rating,
  comment,
  date,
  hidden = false,
  onOpen,
}: Props) {
  const faded = hidden && "opacity-50";

  return (
    <Row className="h-[76px]">
      <ToneCircle size={52} tone={tone} className={cn(faded)}>
        <DishPhoto src={image} size={46} />
      </ToneCircle>
      <div className={cn("w-[224px] shrink-0", faded)}>
        <p className="estilo-corpo-forte truncate">{dish}</p>
        <p className="estilo-legenda truncate text-texto-secundario">
          {customer}
        </p>
      </div>
      <div className={cn("flex w-[104px] shrink-0", faded)}>
        <Stars rating={rating} />
      </div>
      <p
        className={cn(
          "estilo-corpo line-clamp-2 min-w-0 flex-1 break-words",
          faded,
        )}
      >
        {comment}
      </p>
      <p
        className={cn(
          "estilo-corpo w-[120px] shrink-0 truncate text-texto-secundario",
          faded,
        )}
      >
        {date}
      </p>
      <div className="flex w-[84px] shrink-0">
        {hidden && <Tag tone="neutral">Oculta</Tag>}
      </div>
      <div className="flex w-[57px] shrink-0 justify-end">
        <PanelButton
          variant="subtle"
          aria-label={`Ver a avaliação de ${customer} a ${dish}`}
          onClick={onOpen}
        >
          Ver
        </PanelButton>
      </div>
    </Row>
  );
}

export function MobileReviewRow({
  dish,
  image,
  tone,
  customer,
  rating,
  comment,
  date,
  hidden = false,
  onOpen,
}: Props) {
  const faded = hidden && "opacity-50";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full min-w-0 cursor-pointer items-center gap-3 border-b border-linha-normal bg-fundo-superficie p-4 text-left text-texto-principal outline-none last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-linha-foco"
    >
      <ToneCircle size={44} tone={tone} className={cn(faded)}>
        <DishPhoto src={image} size={40} />
      </ToneCircle>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className={cn("flex max-w-full flex-col", faded)}>
          <span className="estilo-corpo-forte break-words">{dish}</span>
          <span className="estilo-legenda break-words text-texto-secundario">
            {customer}, {date}
          </span>
        </span>
        <Stars rating={rating} className={cn(faded)} />
        {comment && (
          <span
            className={cn(
              "estilo-corpo line-clamp-2 max-w-full break-words",
              faded,
            )}
          >
            {comment}
          </span>
        )}
        {hidden && <Tag tone="neutral">Oculta</Tag>}
      </span>
      <Icon name="seta-direita" size={16} className="text-texto-secundario" />
    </button>
  );
}
