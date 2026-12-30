"use client";

import type { ComponentProps } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Props = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children">;

export function CheckBox({ className, ...props }: Props) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "foco-visivel flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-fundo-superficie text-texto-inverso inset-ring-[1.5px] inset-ring-texto-apagado disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:bg-fundo-inverso data-[state=checked]:inset-ring-0",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex">
        <Icon name="confirmar" size={14} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
