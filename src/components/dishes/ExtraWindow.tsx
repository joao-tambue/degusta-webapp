"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Field,
  FormActions,
  PanelWindow,
  PhotoField,
  Toggle,
} from "@/components/painel";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { useTask } from "@/hooks/useTask";
import type { DishExtra, DishExtraPayload } from "@/services/extras.service";
import { focusFirstError } from "@/utils/forms";
import { httpStatus } from "@/utils/http";
import { imageProblem } from "@/utils/images";
import { moneyInput, moneyText, parseMoney } from "@/utils/money";
import { plain } from "@/utils/text";

type Props = {
  open: boolean;
  dishName: string;
  extra?: DishExtra;
  extras: DishExtra[];
  onClose: () => void;
  onSave: (payload: DishExtraPayload) => Promise<unknown>;
};

export function ExtraWindow({
  open,
  dishName,
  extra,
  extras,
  onClose,
  onSave,
}: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [name, setName] = useState(extra?.name ?? "");
  const [price, setPrice] = useState(extra ? moneyText(extra.price) : "");
  const [available, setAvailable] = useState(extra?.is_active ?? true);
  const [photo, setPhoto] = useState<File | null>(null);
  const photoError = imageProblem(photo);
  const preview = useObjectUrl(photoError ? null : photo);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const value = name.trim();
    const amount = parseMoney(price);
    const taken = extras.some(
      (item) => item.id !== extra?.id && plain(item.name) === plain(value),
    );
    const problems = {
      name: !value
        ? "Escreve o nome do extra."
        : taken
          ? "Este prato já tem um extra com esse nome."
          : undefined,
      price: amount >= 0 ? undefined : "Escreve o preço.",
    };
    setErrors(problems);
    if (problems.name || problems.price || photoError) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(
      () =>
        onSave({
          name: value,
          price: amount,
          is_active: available,
          ...(photo && { image: photo }),
        }),
      {
        done: extra ? "Extra guardado" : `${value} já está no prato`,
        failed: "Não deu para guardar o extra",
        handle: (error) => {
          if (httpStatus(error) !== 500) return false;
          setErrors({
            name: "Não deu para guardar. Vê se já há um extra desligado com este nome.",
          });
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
      title={extra ? "Editar extra" : "Novo extra"}
      subtitle={`Para ${dishName}`}
      actions={
        <FormActions
          form={id}
          busy={busy || !name.trim() || !price}
          cancelDisabled={busy}
          onCancel={onClose}
          submit={busy ? "A guardar…" : extra ? "Guardar" : "Juntar extra"}
        />
      }
    >
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <PhotoField
          title="Fotografia"
          hint="PNG, JPG ou GIF até 5 MB"
          src={photoError ? null : (preview ?? extra?.image)}
          onPick={setPhoto}
          error={photoError}
          disabled={busy}
        />
        <Field
          label="Nome"
          placeholder="Por exemplo, Mexilhão extra"
          data-foco
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
          maxLength={100}
          disabled={busy}
        />
        <Field
          label="Preço em Kz"
          placeholder="0"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(moneyInput(event.target.value))}
          error={errors.price}
          disabled={busy}
        />
        <label className="flex cursor-pointer items-center gap-3">
          <span className="min-w-0 flex-1">
            <span className="estilo-corpo-forte block">Disponível na app</span>
            <span className="estilo-legenda block text-texto-secundario">
              Desliga quando acabar, sem o apagares.
            </span>
          </span>
          <Toggle
            aria-label="Disponível na app"
            checked={available}
            onCheckedChange={setAvailable}
            disabled={busy}
          />
        </label>
      </form>
    </PanelWindow>
  );
}
