import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const fieldBox = (error?: string, active?: string) =>
  cn(
    "rounded-20 bg-fundo-superficie inset-ring",
    active,
    error ? "inset-ring-2 inset-ring-linha-foco" : "inset-ring-linha-normal",
  );

type Props = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function FieldFrame({ id, label, error, className, children }: Props) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="estilo-legenda self-start text-texto-secundario"
      >
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="estilo-legenda text-erro-texto"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldPair({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 items-start gap-3">{children}</div>;
}
