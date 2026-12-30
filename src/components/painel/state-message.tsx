import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";
import { Flame } from "./stat-card";
import type { Tone } from "./tones";

type Props = {
  icon: IconName;
  title: string;
  text: string;
  tone?: Tone;
  children?: ReactNode;
  className?: string;
};

export function StateMessage({
  icon,
  title,
  text,
  tone,
  children,
  className,
}: Props) {
  return (
    <div className={cn("flex flex-col items-center gap-6", className)}>
      <div className="flex w-full max-w-[313px] flex-col items-center gap-3 text-center">
        <div
          data-tom={tone}
          className="relative flex size-60 items-center justify-center overflow-hidden rounded-full bg-tom-fundo text-texto-principal"
        >
          <Flame className="top-[-10px] left-[-20px] h-[263px] w-[260px]" />
          <Icon name={icon} size={88} className="relative" />
        </div>
        <h2 className="estilo-titulo-1 max-w-full break-words text-texto-principal">
          {title}
        </h2>
        <p className="estilo-corpo text-texto-secundario">{text}</p>
      </div>
      {children}
    </div>
  );
}
