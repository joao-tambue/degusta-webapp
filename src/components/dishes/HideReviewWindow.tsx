"use client";

import { useId, useState, type FormEvent } from "react";
import { FormActions, PanelWindow, TextAreaField } from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useTask } from "@/hooks/useTask";

const REASON_LIMIT = 500;

type Props = {
  open: boolean;
  onClose: () => void;
  onHide: (reason: string) => Promise<void>;
};

export function HideReviewWindow({ open, onClose, onHide }: Props) {
  const id = useId();
  const desktop = useIsDesktop();
  const { busy, run } = useTask();
  const [reason, setReason] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const hidden = await run(() => onHide(reason.trim()), {
      done: "Avaliação oculta",
      failed: "Não deu para ocultar a avaliação",
    });
    if (hidden) onClose();
  }

  return (
    <PanelWindow
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Ocultar avaliação?"
      subtitle="Deixa de aparecer na app e de contar para a média do prato. Podes voltar a mostrá-la."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          submit={
            busy ? "A ocultar…" : desktop ? "Ocultar avaliação" : "Ocultar"
          }
        />
      }
    >
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <TextAreaField
          label="Motivo (opcional, só a equipa vê)"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={REASON_LIMIT}
          boxClassName="h-28"
          disabled={busy}
        />
        <p className="estilo-legenda text-texto-secundario">
          {reason.length} de {REASON_LIMIT} caracteres
        </p>
      </form>
    </PanelWindow>
  );
}
