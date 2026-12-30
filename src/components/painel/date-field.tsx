"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { shortDay } from "@/utils/days";
import { fieldBox, FieldFrame } from "./field-frame";
import { Icon } from "./icon";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  time?: string;
  placeholder?: string;
  min?: string;
  error?: string;
  className?: string;
};

export function DateField({
  label,
  value,
  onChange,
  time,
  placeholder = "Escolher dia",
  min,
  error,
  className,
}: Props) {
  const id = useId();
  const [typing, setTyping] = useState(false);
  const text = value && [shortDay(value), time].filter(Boolean).join(", ");

  return (
    <FieldFrame id={id} label={label} error={error} className={className}>
      <div
        className={cn(
          fieldBox(
            error,
            "has-[input:focus]:inset-ring-2 has-[input:focus]:inset-ring-linha-foco",
          ),
          "relative flex h-14 items-center gap-3 px-[21px]",
        )}
      >
        <Icon name="calendario" size={22} className="text-texto-secundario" />
        <span
          aria-hidden
          className={cn(
            "estilo-corpo min-w-0 flex-1 truncate",
            value ? "text-texto-principal" : "text-texto-secundario",
            typing && "invisible",
          )}
        >
          {text || placeholder}
        </span>
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onClick={(event) => {
            try {
              event.currentTarget.showPicker?.();
            } catch {
              setTyping(true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab" && event.key !== "Escape") setTyping(true);
          }}
          onBlur={() => setTyping(false)}
          className={cn(
            "estilo-corpo absolute inset-0 size-full cursor-pointer bg-transparent pr-4 pl-[55px] text-texto-principal outline-none",
            !typing && "opacity-0",
          )}
        />
      </div>
    </FieldFrame>
  );
}
