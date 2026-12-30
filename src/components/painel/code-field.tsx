"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: string;
  autoFocus?: boolean;
};

export function CodeField({
  value,
  onChange,
  length = 6,
  error,
  autoFocus,
}: Props) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const current = Math.min(value.length, length - 1);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative flex gap-2 lg:gap-3">
        {Array.from({ length }, (_, index) => (
          <span
            key={index}
            aria-hidden
            className={cn(
              "estilo-titulo-2 flex h-16 max-w-[52px] flex-1 items-center justify-center rounded-20 bg-fundo-superficie text-texto-principal inset-ring",
              error || (focused && index === current)
                ? "inset-ring-2 inset-ring-linha-foco"
                : "inset-ring-linha-normal",
            )}
          >
            {value[index]}
          </span>
        ))}
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          aria-label={`Código de ${length} dígitos`}
          aria-invalid={!!error}
          aria-describedby={error ? id : undefined}
          value={value}
          onChange={(event) =>
            onChange(event.target.value.replace(/\D/g, "").slice(0, length))
          }
          onSelect={({ currentTarget: input }) => {
            const end = input.value.length;
            if (
              input.selectionStart === input.selectionEnd &&
              input.selectionEnd !== end
            ) {
              input.setSelectionRange(end, end);
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 size-full cursor-text text-[16px] opacity-0"
        />
      </div>
      {error && (
        <p id={id} role="alert" className="estilo-legenda text-erro-texto">
          {error}
        </p>
      )}
    </div>
  );
}
