import { Icon } from "./icon";

type Props = { count: number; onOpen: () => void };

export function NoticeButton({ count, onOpen }: Props) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={count > 0 ? `Avisos, ${count} por ler` : "Avisos"}
      onClick={onOpen}
      className="foco-visivel relative flex cursor-pointer size-12 shrink-0 items-center justify-center rounded-full bg-fundo-superficie text-texto-principal inset-ring inset-ring-linha-normal transition-colors hover:bg-fundo-suave"
    >
      <Icon name="avisos" size={22} />
      {count > 0 && (
        <span className="estilo-micro absolute -top-1 left-[31px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-acao-principal px-[5px] text-texto-inverso">
          {count}
        </span>
      )}
    </button>
  );
}
