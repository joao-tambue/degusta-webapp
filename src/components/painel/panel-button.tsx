import type { ComponentProps } from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icon";

const panelButtonVariants = cva(
  "estilo-corpo-forte foco-visivel inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40",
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
      },
    },
    defaultVariants: { variant: "primary" },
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
      className={cn(panelButtonVariants({ variant }), className)}
      {...props}
    >
      {icon && <Icon name={icon} size={18} />}
      <Slottable>{children}</Slottable>
    </Comp>
  );
}
