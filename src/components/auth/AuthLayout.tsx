import type { ReactNode } from "react";
import Image from "next/image";
import { Flame, RowAction, type Tone } from "@/components/painel";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle: string;
  image: string;
  tone: Tone;
  onBack?: () => void;
  children: ReactNode;
};

export function AuthLayout({
  title,
  subtitle,
  image,
  tone,
  onBack,
  children,
}: Props) {
  const isEntry = !onBack;

  return (
    <main className="min-h-svh bg-fundo-ecra lg:grid lg:grid-cols-[4fr_5fr]">
      {isEntry && (
        <div
          data-tom={tone}
          className="relative h-[clamp(160px,calc(100svh-552px),300px)] overflow-hidden rounded-b-36 bg-tom-fundo lg:hidden"
        >
          <Flame className="top-[-70px] right-[-107px] h-[567px] w-[560px]" />
          <div className="absolute top-[30px] right-[-77px] size-[330px] rounded-full bg-fundo-superficie">
            <Image
              src={image}
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1024px) 1px, 330px"
              className="rounded-full object-cover shadow-prato"
            />
          </div>
        </div>
      )}

      <div
        className={cn(
          "mx-auto flex w-full max-w-[440px] flex-col px-5 pb-5 lg:justify-center lg:gap-6 lg:py-6",
          isEntry ? "gap-5 pt-6" : "gap-6 pt-2",
        )}
      >
        {onBack && (
          <RowAction
            icon="voltar"
            label="Voltar"
            onClick={onBack}
            className="lg:hidden"
          />
        )}
        <Image
          src="/painel/logotipo.svg"
          alt="Degusta"
          width={94}
          height={96}
          className={cn(
            "h-[72px] w-auto self-start lg:h-24",
            !isEntry && "hidden lg:block",
          )}
        />
        <div className="flex flex-col gap-1">
          <h1 className="estilo-destaque text-texto-principal">{title}</h1>
          <p className="estilo-corpo text-texto-secundario">{subtitle}</p>
        </div>
        {children}
      </div>

      <div
        data-tom={tone}
        className="sticky top-4 m-4 hidden h-[calc(100svh-32px)] overflow-hidden rounded-36 bg-tom-fundo [container-type:size] lg:block"
      >
        <Flame className="top-[-10.369cqmax] left-[-6.912cqmax] aspect-[1100/1113.75] w-[126.728cqmax]" />
        <div
          className={cn(
            "absolute top-1/2 left-1/2 size-[83.333cqmin] -translate-1/2 rounded-full bg-fundo-superficie",
            isEntry && "mt-[2.083cqmin] ml-[3.385cqmin]",
          )}
        >
          <Image
            key={image}
            src={image}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 1024px) 45vw, 1px"
            className="rounded-full object-cover shadow-prato"
          />
        </div>
      </div>
    </main>
  );
}
