import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = { children: ReactNode; className?: string };

export function PanelPage({ children, className }: Props) {
  return (
    <main
      className={cn(
        "flex min-w-0 flex-col gap-4 px-5 pt-2 lg:gap-6 lg:px-8 lg:py-8",
        className,
      )}
    >
      {children}
    </main>
  );
}
