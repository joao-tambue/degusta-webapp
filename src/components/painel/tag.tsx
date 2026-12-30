import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tagTones = {
  success: "bg-sucesso-fundo text-sucesso-texto",
  waiting: "bg-espera-fundo text-espera-texto",
  info: "bg-info-fundo text-info-texto",
  error: "bg-erro-fundo text-erro-texto",
  neutral: "bg-fundo-suave text-texto-secundario",
  category: "bg-tom-fundo text-texto-principal",
};

export type TagTone = keyof typeof tagTones;

type Props = { tone: TagTone; children: ReactNode; className?: string };

export function Tag({ tone, children, className }: Props) {
  return (
    <span
      className={cn(
        "estilo-legenda inline-flex h-7 shrink-0 items-center rounded-full px-3 whitespace-nowrap",
        tagTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
