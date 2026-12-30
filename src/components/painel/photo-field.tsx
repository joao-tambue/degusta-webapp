"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";
import { ImageInput } from "./image-field";
import { PanelButton } from "./panel-button";
import { DishPhoto } from "./tone-circle";

type Props = {
  title: string;
  hint: string;
  src?: string | null;
  onPick: (file: File) => void;
  error?: { title: string; hint: string };
  disabled?: boolean;
};

export function PhotoField({
  title,
  hint,
  src,
  onPick,
  error,
  disabled = false,
}: Props) {
  const id = useId();
  const verb = src ? "Trocar" : "Escolher";

  return (
    <div className="flex min-w-0 items-center gap-4">
      {src ? (
        <DishPhoto src={src} size={72} />
      ) : (
        <span className="relative flex size-[72px] shrink-0 items-center justify-center rounded-full bg-fundo-superficie text-texto-principal">
          <svg
            aria-hidden
            viewBox="0 0 72 72"
            className={cn(
              "absolute inset-0 size-full",
              error ? "text-acao-pressionado" : "text-texto-apagado",
            )}
          >
            <circle
              cx="36"
              cy="36"
              r="35.25"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </svg>
          <Icon name="imagem" size={28} />
        </span>
      )}
      <div
        id={id}
        role={error ? "alert" : undefined}
        className={cn("min-w-0 flex-1", error && "text-erro-texto")}
      >
        <p className="estilo-corpo-forte">{error?.title ?? title}</p>
        <p
          className={cn("estilo-legenda", !error && "text-texto-secundario")}
        >
          {error?.hint ?? hint}
        </p>
      </div>
      <PanelButton
        asChild
        variant="outline"
        className={cn(
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-linha-foco",
          disabled ? "cursor-not-allowed opacity-40" : "hover:bg-fundo-suave",
        )}
      >
        <label>
          <ImageInput
            label={`${verb} fotografia`}
            onPick={onPick}
            describedBy={id}
            invalid={Boolean(error)}
            disabled={disabled}
          />
          {verb}
        </label>
      </PanelButton>
    </div>
  );
}
