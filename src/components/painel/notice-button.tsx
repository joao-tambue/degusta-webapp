import Link from "next/link";
import { Icon } from "./icon";

type Props = { href: string; count: number; label: string };

export function NoticeButton({ href, count, label }: Props) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="foco-visivel relative flex size-12 shrink-0 items-center justify-center rounded-full bg-fundo-superficie text-texto-principal inset-ring inset-ring-linha-normal transition-colors hover:bg-fundo-suave"
    >
      <Icon name="avisos" size={22} />
      {count > 0 && (
        <span className="estilo-micro absolute -top-1 left-[31px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-acao-principal px-[5px] text-texto-inverso">
          {count}
        </span>
      )}
    </Link>
  );
}
