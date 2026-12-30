import { DishPhoto, Flame, Icon, ImageInput } from "@/components/painel";
import type { Tone } from "@/components/painel/tones";
import type { ImageProblem } from "@/utils/images";

type Props = {
  src?: string | null;
  tone?: Tone;
  error?: ImageProblem;
  onPick: (file: File) => void;
  disabled?: boolean;
};

export function DishBanner({ src, tone, error, onPick, disabled }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <div
        data-tom={tone}
        className="relative h-[220px] overflow-hidden rounded-28 bg-tom-fundo"
      >
        <Flame className="top-[-40px] left-[-30px] h-[425.25px] w-[420px]" />
        <DishPhoto
          key={src}
          src={src}
          size={260}
          className="absolute top-[-10px] left-1/2 -translate-x-1/2 lg:translate-x-[calc(-50%+10px)]"
        />
        <label className="estilo-corpo-forte absolute right-3 bottom-3 flex h-11 cursor-pointer items-center gap-2 rounded-full bg-fundo-superficie px-4 text-texto-principal transition-colors hover:bg-fundo-suave has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-linha-foco lg:right-4 lg:bottom-4">
          <ImageInput
            label="Trocar fotografia"
            onPick={onPick}
            invalid={Boolean(error)}
            disabled={disabled}
          />
          <Icon name="imagem" size={18} />
          Trocar fotografia
        </label>
      </div>
      {error && (
        <p role="alert" className="estilo-legenda text-erro-texto">
          {error.title}. {error.hint}
        </p>
      )}
    </div>
  );
}
