"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { Toggle } from "./toggle";

type Props = {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export function SettingRow({
  title,
  description,
  className,
  ...toggle
}: Props) {
  const id = useId();

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-6 rounded-28 bg-fundo-superficie p-5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p id={`${id}-title`} className="estilo-titulo-3 text-texto-principal">
          {title}
        </p>
        <p id={`${id}-text`} className="estilo-corpo text-texto-secundario">
          {description}
        </p>
      </div>
      <Toggle
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        {...toggle}
      />
    </div>
  );
}
