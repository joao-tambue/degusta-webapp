"use client";

import { useId } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@/lib/utils";
import { fieldBox, FieldFrame } from "./field-frame";
import { Icon } from "./icon";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; detail?: string }[];
  placeholder?: string;
  empty?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
};

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Escolher",
  empty = "Ainda não há opções",
  error,
  disabled,
  className,
}: Props) {
  const id = useId();
  const detailed = options.some(({ detail }) => detail !== undefined);

  return (
    <FieldFrame id={id} label={label} error={error} className={className}>
      <SelectPrimitive.Root
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            fieldBox(
              error,
              "focus-visible:inset-ring-2 focus-visible:inset-ring-linha-foco data-[state=open]:inset-ring-2 data-[state=open]:inset-ring-linha-foco",
            ),
            "estilo-corpo flex h-14 w-full min-w-0 cursor-pointer items-center justify-between gap-3 px-[21px] text-left text-texto-principal outline-none disabled:cursor-not-allowed disabled:opacity-40 data-[placeholder]:text-texto-secundario",
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <Icon name="seta-baixo" size={22} className="text-texto-secundario" />
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={8}
            className={cn(
              "z-[60] max-h-[min(320px,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) overflow-hidden bg-fundo-superficie p-2 shadow-flutuante",
              detailed ? "rounded-20" : "rounded-28",
            )}
          >
            <SelectPrimitive.Viewport>
              {options.length === 0 && (
                <p className="estilo-corpo px-4 py-2 text-texto-secundario">
                  {empty}
                </p>
              )}
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "estilo-corpo-forte flex cursor-pointer items-center justify-between px-4 text-texto-principal outline-none select-none data-[highlighted]:bg-fundo-suave data-[state=checked]:bg-fundo-suave",
                    option.detail === undefined
                      ? "h-11 gap-6 rounded-full"
                      : "mb-1 h-[54px] gap-3 rounded-12 last:mb-0",
                  )}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">
                      <SelectPrimitive.ItemText>
                        {option.label}
                      </SelectPrimitive.ItemText>
                    </span>
                    {option.detail !== undefined && (
                      <span className="estilo-legenda text-texto-secundario">
                        {option.detail}
                      </span>
                    )}
                  </span>
                  <SelectPrimitive.ItemIndicator>
                    <Icon
                      name="confirmar"
                      size={option.detail === undefined ? 16 : 20}
                    />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </FieldFrame>
  );
}
