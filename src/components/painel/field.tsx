"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldBox, FieldFrame } from "./field-frame";
import { Icon, type IconName } from "./icon";

export type FieldProps = ComponentProps<"input"> & {
  label: string;
  icon?: IconName;
  iconClassName?: string;
  error?: string;
  trailing?: ReactNode;
};

export function Field({
  id: fixedId,
  label,
  icon,
  iconClassName = "text-texto-secundario",
  error,
  type = "text",
  trailing,
  className,
  ...props
}: FieldProps) {
  const generatedId = useId();
  const id = fixedId ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <FieldFrame id={id} label={label} error={error} className={className}>
      <div
        className={cn(
          fieldBox(
            error,
            "has-[input:focus]:inset-ring-2 has-[input:focus]:inset-ring-linha-foco",
          ),
          "flex h-14 items-center gap-3 px-[21px]",
        )}
      >
        {icon && <Icon name={icon} size={22} className={iconClassName} />}
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="estilo-corpo h-10 min-w-0 flex-1 bg-transparent text-texto-principal outline-none placeholder:text-texto-secundario autofill:shadow-[inset_0_0_0_40px_var(--color-fundo-superficie)] pointer-coarse:text-[16px]"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setShowPassword(!showPassword)}
            className="foco-visivel -m-[11px] flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-texto-secundario transition-colors hover:text-texto-principal"
          >
            {showPassword ? (
              <EyeOff aria-hidden size={22} />
            ) : (
              <Icon name="ver" size={22} />
            )}
          </button>
        )}
        {trailing}
      </div>
    </FieldFrame>
  );
}
