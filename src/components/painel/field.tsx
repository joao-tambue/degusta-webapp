"use client";

import { useId, useState, type ComponentProps } from "react";
import { EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

export type FieldProps = ComponentProps<"input"> & {
  label: string;
  icon?: IconName;
  iconClassName?: string;
  error?: string;
};

export function Field({
  id: fixedId,
  label,
  icon,
  iconClassName = "text-texto-secundario",
  error,
  type = "text",
  className,
  ...props
}: FieldProps) {
  const generatedId = useId();
  const id = fixedId ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="estilo-legenda self-start text-texto-secundario"
      >
        {label}
      </label>
      <div
        className={cn(
          "flex h-14 items-center gap-3 rounded-20 bg-fundo-superficie px-[21px] inset-ring has-[input:focus]:inset-ring-2 has-[input:focus]:inset-ring-linha-foco",
          error ? "inset-ring-2 inset-ring-linha-foco" : "inset-ring-linha-normal",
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
      </div>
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
