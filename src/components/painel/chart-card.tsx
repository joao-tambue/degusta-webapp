import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ChartCard({ title, subtitle, children, className }: Props) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-28 bg-fundo-superficie px-5 py-6 text-texto-principal lg:px-6",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <h2 className="estilo-titulo-2">{title}</h2>
        {subtitle && (
          <p className="estilo-corpo text-texto-secundario">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}

export const ChartEmpty = ({ children }: { children: ReactNode }) => (
  <p className="estilo-corpo text-texto-secundario">{children}</p>
);

type RankProps = {
  title: string;
  rows: { id: number; name: string; value: string; leading: ReactNode }[];
  empty: string;
};

export function RankCard({ title, rows, empty }: RankProps) {
  return (
    <ChartCard title={title} className="px-6">
      {rows.length === 0 && <ChartEmpty>{empty}</ChartEmpty>}
      {rows.length > 0 && (
        <ol className="flex flex-col gap-4">
          {rows.map(({ id, name, value, leading }) => (
            <li key={id} className="flex h-10 min-w-0 items-center gap-3">
              {leading}
              <span className="estilo-corpo-forte min-w-0 flex-1 truncate">
                {name}
              </span>
              <span className="estilo-corpo shrink-0 text-texto-secundario">
                {value}
              </span>
            </li>
          ))}
        </ol>
      )}
    </ChartCard>
  );
}
