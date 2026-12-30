"use client";

import type { ComponentProps } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

type Props = Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  icon: IconName;
  label: string;
  danger?: boolean;
};

export function RowAction({
  icon,
  label,
  danger = false,
  className,
  type = "button",
  ...props
}: Props) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type={type}
          aria-label={label}
          className={cn(
            "foco-visivel flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-fundo-suave transition-colors enabled:hover:bg-linha-normal disabled:cursor-not-allowed disabled:opacity-40",
            danger ? "text-erro-texto" : "text-texto-principal",
            className,
          )}
          {...props}
        >
          <Icon name={icon} size={18} />
        </button>
      </TooltipTrigger>
      <TooltipContent
        sideOffset={4}
        className="rounded-full bg-fundo-inverso px-3 font-instrument text-[13px] leading-[18px] font-medium text-texto-inverso [&_svg]:bg-fundo-inverso [&_svg]:fill-fundo-inverso"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
