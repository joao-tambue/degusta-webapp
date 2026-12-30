"use client";

import type { ReactNode } from "react";
import { useTask } from "@/hooks/useTask";
import { ConfirmWindow } from "./panel-window";

type Props = {
  open: boolean;
  onClose: () => void;
  onRemove: () => Promise<unknown>;
  onRemoved?: () => void;
  name: string;
  noun: string;
  verb?: string;
  text: ReactNode;
  done: string;
};

export function RemoveWindow({
  open,
  onClose,
  onRemove,
  onRemoved,
  name,
  noun,
  verb = "Remover",
  text,
  done,
}: Props) {
  const { busy, run } = useTask();

  async function remove() {
    const removed = await run(onRemove, {
      done,
      failed: `Não deu para ${verb.toLowerCase()} ${name}`,
    });
    if (!removed) return;
    onClose();
    onRemoved?.();
  }

  const label = (action: string) => (
    <>
      {action} <span className="max-lg:hidden">{noun}</span>
    </>
  );

  return (
    <ConfirmWindow
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      onConfirm={() => void remove()}
      icon="apagar"
      title={`${verb} ${name}?`}
      text={text}
      cancel={<span>{label("Manter")}</span>}
      confirm={
        busy ? `A ${verb.toLowerCase()}…` : <span>{label(verb)}</span>
      }
      busy={busy}
    />
  );
}
