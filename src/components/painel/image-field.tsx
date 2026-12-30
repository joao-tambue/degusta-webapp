"use client";

import { useId, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Icon } from "./icon";

type Notice = { title: string; hint: string };

type InputProps = {
  label: string;
  onPick: (file: File) => void;
  id?: string;
  describedBy?: string;
  invalid?: boolean;
  disabled?: boolean;
};

export function ImageInput({
  label,
  onPick,
  id,
  describedBy,
  invalid,
  disabled,
}: InputProps) {
  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPick(file);
  }

  return (
    <input
      id={id}
      type="file"
      accept="image/png,image/jpeg,image/gif,image/webp"
      aria-label={label}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      disabled={disabled}
      onChange={pick}
      className="sr-only"
    />
  );
}

type Props = Notice & {
  onPick: (file: File) => void;
  preview?: string | null;
  error?: Notice;
};

export function ImageField({ title, hint, onPick, preview, error }: Props) {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const notice = error ?? { title, hint };

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) onPick(file);
      }}
      className={cn(
        "relative flex h-[148px] shrink-0 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-28 text-center text-texto-principal transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-linha-foco",
        error ? "bg-erro-fundo" : "bg-fundo-superficie hover:bg-fundo-suave",
        dragging && "bg-fundo-suave",
      )}
    >
      <ImageInput
        label={title}
        onPick={onPick}
        describedBy={`${id}-hint`}
        invalid={Boolean(error)}
      />
      {preview && !error ? (
        <>
          <Image
            src={preview}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
          <span
            id={`${id}-hint`}
            className="estilo-corpo-forte absolute right-4 bottom-4 flex h-11 items-center gap-2 rounded-full bg-fundo-superficie px-4"
          >
            <Icon name="imagem" size={18} />
            Trocar
          </span>
        </>
      ) : (
        <>
          <svg
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 size-full",
              error ? "text-acao-pressionado" : "text-texto-apagado",
            )}
          >
            <rect
              x="0.75"
              y="0.75"
              rx="27.25"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              style={{
                width: "calc(100% - 1.5px)",
                height: "calc(100% - 1.5px)",
              }}
            />
          </svg>
          <Icon
            name="imagem"
            size={32}
            className={cn(error && "text-erro-texto")}
          />
          <span className="estilo-corpo-forte">{notice.title}</span>
          <span
            id={`${id}-hint`}
            role={error ? "alert" : undefined}
            className={cn("estilo-legenda", !error && "text-texto-secundario")}
          >
            {notice.hint}
          </span>
        </>
      )}
    </label>
  );
}
