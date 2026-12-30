import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";
import { PanelButton } from "./panel-button";

type ToastType = "order" | "success" | "error";

const types: Record<ToastType, { icon: IconName; className: string }> = {
  order: { icon: "avisos", className: "bg-acao-principal text-texto-inverso" },
  success: { icon: "confirmar", className: "bg-sucesso-fundo text-sucesso-texto" },
  error: { icon: "fechar", className: "bg-erro-fundo text-erro-texto" },
};

type Props = {
  type: ToastType;
  title: string;
  text?: string;
  onView?: () => void;
  className?: string;
};

export function PanelToast({ type, title, text, onView, className }: Props) {
  const { icon, className: colors } = types[type];

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "flex h-[68px] w-[360px] max-w-full items-center gap-3 rounded-full bg-fundo-inverso px-3 text-texto-inverso",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          colors,
        )}
      >
        <Icon name={icon} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="estilo-corpo-forte truncate">{title}</p>
        {text && <p className="estilo-legenda truncate">{text}</p>}
      </div>
      {type === "order" && onView && (
        <PanelButton variant="subtle" onClick={onView}>
          Ver
        </PanelButton>
      )}
    </div>
  );
}
