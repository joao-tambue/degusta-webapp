import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

export type StepState = "done" | "current" | "todo";

const marks: Record<StepState, string> = {
  done: "bg-fundo-inverso text-texto-inverso",
  current: "bg-acao-principal text-texto-inverso",
  todo: "bg-fundo-suave text-texto-apagado",
};

type Props = {
  label: string;
  state: StepState;
  time?: string;
  icon?: IconName;
  last?: boolean;
};

export function OrderStep({
  label,
  state,
  time,
  icon = "confirmar",
  last = false,
}: Props) {
  return (
    <li
      aria-current={state === "current" ? "step" : undefined}
      className="flex items-start gap-3"
    >
      <span
        aria-hidden
        className={cn("flex flex-col items-center gap-1", !last && "pb-1")}
      >
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-full",
            marks[state],
          )}
        >
          <Icon name={icon} size={16} />
        </span>
        {!last && (
          <span
            className={cn(
              "h-5 w-0.5 rounded-[1px]",
              state === "done" ? "bg-fundo-inverso" : "bg-linha-normal",
            )}
          />
        )}
      </span>
      <span className="flex h-8 min-w-0 flex-1 items-center justify-between gap-2">
        <span
          className={cn(
            "estilo-titulo-3 truncate",
            state === "todo" ? "text-texto-secundario" : "text-texto-principal",
          )}
        >
          {label}
        </span>
        {time && (
          <span className="estilo-legenda shrink-0 text-texto-secundario">
            {time}
          </span>
        )}
      </span>
    </li>
  );
}
