"use client";

import { useId, useState, type FormEvent } from "react";
import {
  DateField,
  Field,
  FieldPair,
  FormActions,
  ImageField,
  PanelDrawer,
} from "@/components/painel";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { useTask } from "@/hooks/useTask";
import type {
  Promotion,
  PromotionPayload,
} from "@/services/promotions.service";
import { focusFirstError, missingText } from "@/utils/forms";
import { imageProblem } from "@/utils/images";
import { percentInput, percentText, parsePercent } from "@/utils/percent";

type Props = {
  open: boolean;
  promotion?: Promotion;
  onClose: () => void;
  onSave: (payload: PromotionPayload) => Promise<unknown>;
};

const formats = "PNG, JPG ou WEBP";

export function PromotionDrawer({ open, promotion, onClose, onSave }: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [title, setTitle] = useState(promotion?.title ?? "");
  const [discount, setDiscount] = useState(
    promotion ? percentText(promotion.discountPercent) : "",
  );
  const [startDay, setStartDay] = useState(promotion?.startDay ?? "");
  const [endDay, setEndDay] = useState(promotion?.endDay ?? "");
  const [cover, setCover] = useState<File | null>(null);
  const [checked, setChecked] = useState(false);

  const coverError = imageProblem(cover, formats);
  const preview = useObjectUrl(coverError ? null : cover);
  const percent = parsePercent(discount);

  const problems = {
    cover:
      coverError ??
      (!promotion && !cover
        ? { title: "Falta a capa", hint: formats }
        : undefined),
    title: title.trim() ? undefined : "Escreve o título.",
    discount: percent > 0 && percent <= 100 ? undefined : "Escreve de 1 a 100.",
    startDay: startDay ? undefined : "Escolhe o dia.",
    endDay: !endDay
      ? "Escolhe o dia."
      : startDay && endDay < startDay
        ? "Tem de ser depois do início."
        : undefined,
  };
  const problemCount = Object.values(problems).filter(Boolean).length;
  const errors: Partial<typeof problems> = checked
    ? problems
    : { cover: coverError };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setChecked(true);
    if (problemCount > 0) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(
      () =>
        onSave({
          title: title.trim(),
          discountPercent: percent,
          startDay,
          endDay,
          cover: cover ?? undefined,
        }),
      {
        done: promotion ? "Promoção guardada" : "Promoção criada",
        failed: "Não deu para guardar a promoção",
      },
    );
    if (saved) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={promotion ? "Editar promoção" : "Nova promoção"}
      subtitle={
        checked && problemCount > 0
          ? missingText(problemCount, "a")
          : "Os clientes veem-na no início da app."
      }
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          submit={
            busy ? "A guardar…" : promotion ? "Guardar" : "Criar promoção"
          }
        />
      }
    >
      <form id={id} noValidate onSubmit={submit} className="contents">
        <ImageField
          title="Carregar capa"
          hint={formats}
          preview={preview ?? promotion?.cover}
          error={errors.cover}
          onPick={setCover}
        />
        <Field
          label="Título"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={errors.title}
          maxLength={255}
          disabled={busy}
        />
        <Field
          label="Desconto em %"
          inputMode="decimal"
          value={discount}
          onChange={(event) => setDiscount(percentInput(event.target.value))}
          error={errors.discount}
          disabled={busy}
        />
        <FieldPair>
          <DateField
            label="Começa"
            value={startDay}
            onChange={setStartDay}
            error={errors.startDay}
          />
          <DateField
            label="Acaba"
            value={endDay}
            min={startDay || undefined}
            onChange={setEndDay}
            error={errors.endDay}
          />
        </FieldPair>
      </form>
    </PanelDrawer>
  );
}
