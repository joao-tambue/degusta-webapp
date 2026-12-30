import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Tone } from "./tones";

type Props = {
  name: ReactNode;
  value: string;
  note: ReactNode;
  tone?: Tone;
  className?: string;
};

const flameMask = "url(/painel/chama.svg) center / 100% 100% no-repeat";

export function Flame({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("absolute bg-tom-chama", className)}
      style={{ mask: flameMask, WebkitMask: flameMask }}
    />
  );
}

export function StatCard({ name, value, note, tone, className }: Props) {
  return (
    <div
      data-tom={tone}
      className={cn(
        "relative flex h-[136px] min-w-0 flex-col justify-between overflow-hidden rounded-28 bg-tom-fundo p-5 text-texto-principal",
        className,
      )}
    >
      <Flame className="top-[-20px] left-[120px] h-[192.375px] w-[190px]" />
      <p className="estilo-corpo-forte relative truncate">{name}</p>
      <div className="relative">
        <p className="estilo-destaque whitespace-nowrap">{value}</p>
        <p className="estilo-legenda truncate">{note}</p>
      </div>
    </div>
  );
}
