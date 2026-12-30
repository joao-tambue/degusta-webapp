"use client";

import type { ComponentProps } from "react";
import toast from "react-hot-toast";
import { PanelToast } from "@/components/painel/panel-toast";
import { isDesktop } from "@/hooks/useIsDesktop";
import { cn } from "@/lib/utils";

type Content = Omit<ComponentProps<typeof PanelToast>, "className">;

function show({ onView, ...content }: Content, duration: number) {
  const desktop = isDesktop();
  const covered = document.querySelector("[role=dialog]") !== null;
  const corner = covered ? "bottom-left" : "bottom-right";
  return toast.custom(
    ({ id, visible }) => (
      <PanelToast
        {...content}
        onView={
          onView &&
          (() => {
            toast.dismiss(id);
            onView();
          })
        }
        className={cn(
          "shadow-flutuante duration-200 motion-reduce:animate-none",
          visible
            ? "animate-in fade-in-0"
            : "animate-out fade-out-0 fill-mode-forwards",
          visible &&
            (desktop ? "slide-in-from-bottom-4" : "slide-in-from-top-4"),
          desktop && !covered && "mr-6",
        )}
      />
    ),
    {
      removeDelay: 200,
      duration: !desktop && covered ? 3000 : duration,
      position: desktop ? corner : "top-center",
    },
  );
}

export const panelToast = {
  success: (title: string, text?: string) =>
    show({ type: "success", title, text }, 5000),
  error: (title: string, text?: string) =>
    show({ type: "error", title, text }, 6000),
  order: (title: string, text: string | undefined, onView: () => void) =>
    show({ type: "order", title, text, onView }, 10000),
};
