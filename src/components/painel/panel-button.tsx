import type { ComponentProps } from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

const panelButtonVariants = cva(
  "foco-visivel inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap transition-colors disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        primary:
          "bg-acao-principal text-texto-inverso enabled:hover:bg-acao-pressionado",
        dark: "bg-fundo-inverso text-texto-inverso enabled:hover:bg-fundo-inverso/85",
        outline:
          "inset-ring inset-ring-linha-forte text-texto-principal enabled:hover:bg-fundo-suave",
        subtle:
          "bg-fundo-suave text-texto-principal enabled:hover:bg-linha-normal",
        ghost: "text-texto-principal hover:bg-fundo-suave",
      },
      size: {
        default: "estilo-corpo-forte h-11 px-4 disabled:opacity-40",
        large: "estilo-botao h-14 px-6 disabled:opacity-[0.38]",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

type Props = ComponentProps<"button"> &
  VariantProps<typeof panelButtonVariants> & {
    icon?: IconName;
    asChild?: boolean;
  };

export function PanelButton({
  className,
  variant,
  size,
  icon,
  asChild = false,
  type = "button",
  children,
  ...props
}: Props) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(panelButtonVariants({ variant, size }), className)}
      {...props}
    >
      {icon && <Icon name={icon} size={18} />}
      <Slottable>{children}</Slottable>
    </Comp>
  );
}
