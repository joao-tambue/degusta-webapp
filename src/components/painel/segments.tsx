"use client";

import type { ComponentProps } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export function Segments({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex h-12 w-fit max-w-full items-center overflow-x-auto rounded-full bg-fundo-suave p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    />
  );
}

export function Segment({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "estilo-corpo-forte flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full px-5 whitespace-nowrap text-texto-secundario transition-colors outline-none hover:text-texto-principal focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-linha-foco disabled:cursor-not-allowed disabled:opacity-40 data-[state=active]:bg-fundo-superficie data-[state=active]:text-texto-principal",
        className,
      )}
      {...props}
    />
  );
}
