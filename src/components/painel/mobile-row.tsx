import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { Tag, type TagTone } from "./tag";

type Props = {
  title: string;
  detail?: string;
  leading?: ReactNode;
  value?: string;
  tag?: { text: string; tone: TagTone };
  onOpen?: () => void;
  className?: string;
};

export function MobileRow({
  title,
  detail,
  leading,
  value,
  tag,
  onOpen,
  className,
}: Props) {
  const rowClassName = cn(
    "flex w-full min-w-0 items-center gap-3 border-b border-linha-normal bg-fundo-superficie px-4 py-3 text-left",
    className,
  );
  const content = (
    <>
      {leading}
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className="estilo-corpo-forte max-w-full break-words text-texto-principal">
          {title}
        </span>
        {detail && (
          <span className="estilo-legenda max-w-full break-words text-texto-secundario">
            {detail}
          </span>
        )}
        {tag && (
          <Tag tone={tag.tone} className="mt-1">
            {tag.text}
          </Tag>
        )}
      </span>
      {value && (
        <span className="estilo-corpo-forte shrink-0 whitespace-nowrap text-texto-principal">
          {value}
        </span>
      )}
      {onOpen && (
        <Icon name="seta-direita" size={16} className="text-texto-secundario" />
      )}
    </>
  );

  if (!onOpen) return <div className={rowClassName}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        rowClassName,
        "cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-linha-foco",
      )}
    >
      {content}
    </button>
  );
}
