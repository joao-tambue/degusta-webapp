import { cn } from "@/lib/utils";
import { formatNumber } from "./format";

export type Bar = {
  id: string;
  name: string;
  value: number;
  label?: string;
  featured?: boolean;
};

type Props = {
  label: string;
  bars: Bar[];
  describe: (value: number) => string;
  maxHeight: number;
  className?: string;
  barClassName?: string;
};

export function BarChart({
  label,
  bars,
  describe,
  maxHeight,
  className,
  barClassName,
}: Props) {
  const highest = Math.max(1, ...bars.map(({ value }) => value));
  const selective = bars.some(({ featured }) => !featured);

  return (
    <ul
      aria-label={label}
      className={cn("group/grafico flex items-end", className)}
    >
      {bars.map(({ id, name, value, label: axis, featured = false }) => (
        <li
          key={id}
          className="group/barra flex h-full min-w-0 flex-1 basis-0 flex-col justify-end"
        >
          <span className="sr-only">
            {name}: {describe(value)}
          </span>
          <span
            aria-hidden
            className="flex flex-col items-center text-texto-principal"
          >
            <span
              className={cn(
                "relative rounded-t-[4px] bg-fundo-inverso",
                barClassName,
              )}
              style={{
                height: value
                  ? Math.max(4, Math.round((value / highest) * maxHeight))
                  : 0,
              }}
            >
              <span
                className={cn(
                  "estilo-corpo-forte absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap",
                  selective &&
                    "transition-opacity group-hover/barra:opacity-100",
                  selective && featured && "group-has-hover/grafico:opacity-0",
                  !featured && "opacity-0",
                )}
              >
                {formatNumber(value)}
              </span>
            </span>
            <span className="mt-1 h-px w-full bg-linha-normal" />
            <span className="estilo-legenda mt-1 flex h-[18px] w-full justify-center whitespace-nowrap text-texto-secundario">
              {axis}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
