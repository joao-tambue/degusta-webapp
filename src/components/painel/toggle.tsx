"use client";

import type { ComponentProps } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof SwitchPrimitive.Root>, "children">;

export function Toggle({ className, ...props }: Props) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "foco-visivel inline-flex h-8 w-13 shrink-0 cursor-pointer items-center rounded-full bg-texto-apagado p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:bg-fundo-inverso",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-6 rounded-full bg-fundo-superficie transition-transform data-[state=checked]:translate-x-5 motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  );
}
