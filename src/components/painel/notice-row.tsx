import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";
import { ToneCircle } from "./tone-circle";
import type { Tone } from "./tones";

type Props = {
  icon: IconName;
  title: string;
  text: string;
  time: string;
  unread: boolean;
  tone?: Tone;
  onOpen?: () => void;
  className?: string;
};

export function NoticeRow({
  icon,
  title,
  text,
  time,
  unread,
  tone,
  onOpen,
  className,
}: Props) {
  const Row = onOpen ? "button" : "div";

  return (
    <Row
      {...(onOpen && { type: "button" as const, onClick: onOpen })}
      className={cn(
        "flex w-full min-w-0 items-start gap-3 rounded-20 bg-fundo-superficie px-4 py-3 text-left",
        onOpen && "foco-visivel cursor-pointer",
        className,
      )}
    >
      <ToneCircle size={40} tone={tone}>
        <Icon name={icon} size={20} />
      </ToneCircle>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="estilo-corpo-forte break-words text-texto-principal">
          {title}
        </span>
        <span className="estilo-corpo break-words text-texto-secundario">
          {text}
        </span>
      </span>
      <span className="estilo-legenda flex shrink-0 items-center gap-2 text-texto-secundario">
        {time}
        {unread && (
          <span
            role="img"
            aria-label="Por ler"
            className="size-2 rounded-full bg-acao-principal"
          />
        )}
      </span>
    </Row>
  );
}
