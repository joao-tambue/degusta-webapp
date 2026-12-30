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
  text,
  done,
}: Props) {
  const { busy, run } = useTask();

  async function remove() {
    const removed = await run(onRemove, {
      done,
      failed: `Não deu para remover ${name}`,
    });
    if (!removed) return;
    onClose();
    onRemoved?.();
  }

  const label = (verb: string) => (
    <>
      {verb} <span className="max-lg:hidden">{noun}</span>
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
      title={`Remover ${name}?`}
      text={text}
      cancel={<span>{label("Manter")}</span>}
      confirm={busy ? "A remover…" : <span>{label("Remover")}</span>}
      busy={busy}
    />
  );
}
