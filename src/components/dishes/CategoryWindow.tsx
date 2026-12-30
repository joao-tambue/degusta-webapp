"use client";

import { useId, useState, type FormEvent } from "react";
import { Field, FormActions, PanelWindow } from "@/components/painel";
import { useDishCategories } from "@/hooks/useDishes";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useTask } from "@/hooks/useTask";
import type { Category } from "@/services/categories.service";
import { httpStatus } from "@/utils/http";
import { plain } from "@/utils/text";

type Props = {
  open: boolean;
  category?: Category;
  onClose: () => void;
  onRemove: (category: Category) => void;
};

export function CategoryWindow({ open, category, onClose, onRemove }: Props) {
  const id = useId();
  const desktop = useIsDesktop();
  const { categories, create, update } = useDishCategories();
  const { busy, run } = useTask();
  const [name, setName] = useState(category?.name ?? "");
  const [error, setError] = useState<string>();

  const repeated = "Já tens uma categoria com esse nome.";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const value = name.trim();
    if (!value) return setError("Escreve o nome da categoria.");
    if (
      categories.some(
        (item) => item.id !== category?.id && plain(item.name) === plain(value),
      )
    ) {
      return setError(repeated);
    }
    const saved = await run(
      () => (category ? update(category.id, value) : create(value)),
      {
        done: category ? "Categoria guardada" : `Categoria ${value} criada`,
        failed: "Não deu para guardar a categoria",
        handle: (problem) => {
          if (httpStatus(problem) !== 400) return false;
          setError(repeated);
          return true;
        },
      },
    );
    if (saved) onClose();
  }

  return (
    <PanelWindow
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={category ? "Editar categoria" : "Nova categoria"}
      subtitle="Fica visível no início da app."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          onRemove={category && (() => onRemove(category))}
          submit={
            busy
              ? "A guardar…"
              : category
                ? "Guardar"
                : desktop
                  ? "Criar categoria"
                  : "Criar"
          }
        />
      }
    >
      <form id={id} noValidate onSubmit={submit}>
        <Field
          label="Nome"
          data-foco
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(undefined);
          }}
          error={error}
          maxLength={100}
          disabled={busy}
        />
      </form>
    </PanelWindow>
  );
}
