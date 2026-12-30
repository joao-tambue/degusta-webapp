"use client";

import { useId, type FormEvent } from "react";
import { FormActions, ImageField, PanelDrawer } from "@/components/painel";
import { useDishForm } from "@/hooks/useDishForm";
import { useDishes } from "@/hooks/useDishes";
import { useTask } from "@/hooks/useTask";
import type { Category } from "@/services/categories.service";
import { focusFirstError, missingText } from "@/utils/forms";
import { DishFields } from "./DishFields";

type Props = { open: boolean; onClose: () => void; categories: Category[] };

export function NewDishDrawer({ open, onClose, categories }: Props) {
  const id = useId();
  const { dishes, create } = useDishes();
  const form = useDishForm({ dishes });
  const { busy, run } = useTask();
  const { errorCount } = form;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!form.check() || !form.photo) {
      focusFirstError(event.currentTarget);
      return;
    }
    const image = form.photo;
    const saved = await run(() => create({ ...form.fields(), image }), {
      done: "Prato guardado",
      failed: "Não deu para guardar o prato",
    });
    if (saved) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Novo prato"
      subtitle={
        errorCount > 0
          ? missingText(errorCount, "o")
          : "Aparece na app assim que guardares."
      }
      dense={errorCount > 0}
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          submit={busy ? "A guardar…" : "Guardar prato"}
        />
      }
    >
      <form id={id} noValidate onSubmit={submit} className="contents">
        <ImageField
          title="Carregar fotografia"
          hint="PNG, JPG ou GIF até 5 MB"
          preview={form.preview}
          error={form.errors.photo}
          onPick={form.setPhoto}
        />
        <DishFields
          form={form}
          categories={categories}
          shortDescription={errorCount > 0}
          disabled={busy}
        />
      </form>
    </PanelDrawer>
  );
}
