"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { initials } from "./format";
import { Icon } from "./icon";
import { categoryImage, type Tone } from "./tones";

type CircleProps = {
  size: number;
  tone?: Tone;
  children: ReactNode;
  className?: string;
};

export function ToneCircle({ size, tone, children, className }: CircleProps) {
  return (
    <span
      data-tom={tone}
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-tom-fundo text-texto-principal",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  );
}

type AvatarProps = {
  name: string;
  photo?: string | null;
  size?: number;
  tone?: Tone;
};

export function PersonAvatar({ name, photo, size = 44, tone }: AvatarProps) {
  const [failedPhoto, setFailedPhoto] = useState<string>();

  if (photo && /^https?:/.test(photo) && photo !== failedPhoto) {
    return (
      <ToneCircle size={size} tone={tone}>
        <Image
          src={photo}
          alt=""
          width={size}
          height={size}
          unoptimized
          onError={() => setFailedPhoto(photo)}
          className="size-full object-cover"
        />
      </ToneCircle>
    );
  }

  return (
    <ToneCircle size={size} tone={tone}>
      <span
        aria-hidden
        className={cn(
          size < 44 && "estilo-legenda",
          size >= 44 && size < 56 && "estilo-corpo-forte",
          size >= 56 && size < 72 && "estilo-titulo-3",
          size >= 72 && "estilo-titulo-2",
        )}
      >
        {initials(name)}
      </span>
    </ToneCircle>
  );
}

type PhotoProps = {
  src?: string | null;
  size: number;
  alt?: string;
  className?: string;
};

export function DishPhoto({ src, size, alt = "", className }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || src === failedSrc) {
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-tom-fundo text-texto-principal",
          className,
        )}
        style={{ width: size, height: size }}
      >
        <Icon name="produtos" size={Math.round(size / 2)} />
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized={/^https?:/.test(src)}
      onError={() => setFailedSrc(src)}
      className={cn(
        "shrink-0 rounded-full object-cover shadow-prato",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}

export function CategoryPicture({
  name,
  size,
}: {
  name: string;
  size: number;
}) {
  const src = categoryImage(name);
  if (!src) return <Icon name="produtos" size={Math.round(size / 2)} />;

  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
    />
  );
}
