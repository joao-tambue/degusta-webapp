import { cn } from "@/lib/utils";
import { PanelButton } from "./panel-button";

const paths = [
  "M12 17.9004C12.8836 17.9004 13.5996 18.6164 13.5996 19.5C13.5996 20.3836 12.8836 21.0995 12 21.0996C11.1164 21.0996 10.4004 20.3836 10.4004 19.5C10.4004 18.6163 11.1164 17.9004 12 17.9004Z",
  "M3.2227 3.22263C3.65227 2.79306 4.34781 2.79306 4.77738 3.22263L20.7774 19.2226C21.2069 19.6522 21.2069 20.3478 20.7774 20.7773C20.3478 21.2069 19.6523 21.2068 19.2227 20.7773L13.5 15.0547C13.3101 15.4724 12.8705 15.7431 12.3887 15.6943C11.8207 15.6368 11.2469 15.705 10.708 15.8935C10.1691 16.0822 9.67786 16.3869 9.26957 16.7861C8.83539 17.2108 8.13873 17.2034 7.71391 16.7695C7.28923 16.3353 7.29652 15.6387 7.73051 15.2138C8.36908 14.5893 9.13747 14.1125 9.98051 13.8174C10.6055 13.5986 11.2609 13.4828 11.92 13.4746L9.39066 10.9453C9.26703 11.1162 9.09277 11.2536 8.87992 11.332C7.71677 11.7605 6.65616 12.4277 5.76566 13.29C5.32937 13.7125 4.63267 13.7017 4.21 13.2656C3.78745 12.8293 3.79827 12.1326 4.23441 11.7099C5.26967 10.7074 6.48947 9.91548 7.82523 9.37986L3.2227 4.77732C2.79312 4.34774 2.79312 3.65221 3.2227 3.22263Z",
  "M12.9239 9.5742C13.0488 8.97966 13.6321 8.59873 14.2266 8.72361C16.3273 9.16497 18.2553 10.2061 19.7764 11.7207C20.2066 12.1493 20.2079 12.8459 19.7793 13.2763C19.3507 13.7066 18.6541 13.7078 18.2237 13.2793C17.004 12.065 15.4578 11.2308 13.7735 10.8769C13.1792 10.7519 12.7992 10.1685 12.9239 9.5742Z",
];

type Props = {
  since: string;
  online?: boolean;
  onRetry: () => void;
  busy?: boolean;
  className?: string;
};

export function ConnectionNotice({
  since,
  online = false,
  onRetry,
  busy = false,
  className,
}: Props) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-28 bg-erro-fundo p-4 text-texto-principal lg:flex-row lg:items-center lg:gap-4 lg:px-5",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 gap-3 lg:items-center lg:gap-4">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-6 shrink-0 text-erro-texto"
        >
          {paths.map((path) => (
            <path key={path} d={path} />
          ))}
        </svg>
        <div className="min-w-0">
          <p className="estilo-corpo-forte">
            Sem ligação{" "}
            <span className="hidden lg:inline">
              {online ? "ao servidor" : "à internet"}{" "}
            </span>
            desde as {since}
          </p>
          <p className="estilo-corpo">
            Os pedidos novos só aparecem quando a ligação voltar.{" "}
            <span className="hidden lg:inline">
              O painel volta a tentar sozinho.
            </span>
          </p>
        </div>
      </div>
      <PanelButton variant="dark" onClick={onRetry} disabled={busy}>
        Tentar agora
      </PanelButton>
    </div>
  );
}
