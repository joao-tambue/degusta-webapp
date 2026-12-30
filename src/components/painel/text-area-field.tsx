"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { fieldBox, FieldFrame } from "./field-frame";

type Props = ComponentProps<"textarea"> & {
  label: string;
  error?: string;
  boxClassName?: string;
};

export function TextAreaField({
  id: fixedId,
  label,
  error,
  className,
  boxClassName = "h-24",
  ...props
}: Props) {
  const generatedId = useId();
  const id = fixedId ?? generatedId;

  return (
    <FieldFrame id={id} label={label} error={error} className={className}>
      <textarea
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          fieldBox(error, "focus:inset-ring-2 focus:inset-ring-linha-foco"),
          "estilo-corpo block w-full resize-none p-[17px] text-texto-principal outline-none placeholder:text-texto-secundario pointer-coarse:text-[16px]",
          boxClassName,
        )}
        {...props}
      />
    </FieldFrame>
  );
}
