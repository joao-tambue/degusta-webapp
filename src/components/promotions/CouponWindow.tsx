"use client";

import { useId, useState, type FormEvent } from "react";
import {
  DateField,
  Field,
  FieldPair,
  FormActions,
  PanelButton,
  PanelWindow,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import type { Coupon, CreateCouponDTO } from "@/services/coupons.service";
import { endOfDay, toDay } from "@/utils/days";
import { focusFirstError } from "@/utils/forms";
import { httpStatus } from "@/utils/http";
import { clock } from "@/utils/orders";
import { percentInput, percentText, parsePercent } from "@/utils/percent";

type Props = {
  open: boolean;
  coupon?: Coupon;
  coupons: Coupon[];
  onClose: () => void;
  onSave: (payload: CreateCouponDTO) => Promise<unknown>;
  onRemove: (coupon: Coupon) => void;
  onCopy: (code: string) => void;
};

export function CouponWindow({
  open,
  coupon,
  coupons,
  onClose,
  onSave,
  onRemove,
  onCopy,
}: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const savedDay = coupon?.expires_at ? toDay(coupon.expires_at) : "";
  const [code, setCode] = useState(coupon?.code ?? "");
  const [discount, setDiscount] = useState(
    coupon ? percentText(coupon.discount_percent) : "",
  );
  const [maxUses, setMaxUses] = useState(
    coupon?.max_uses ? String(coupon.max_uses) : "",
  );
  const [day, setDay] = useState(savedDay);
  const [errors, setErrors] = useState<{ code?: string; discount?: string }>(
    {},
  );

  const repeated = "Já tens um cupão com esse código.";
  const kept = day === savedDay ? coupon?.expires_at : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const percent = parsePercent(discount);
    const taken = coupons.some(
      (item) => item.id !== coupon?.id && item.code.toUpperCase() === code,
    );
    const problems = {
      code: !code ? "Escreve o código." : taken ? repeated : undefined,
      discount:
        percent > 0 && percent <= 100 ? undefined : "Escreve de 1 a 100.",
    };
    setErrors(problems);
    if (problems.code || problems.discount) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(
      () =>
        onSave({
          code,
          discount_percent: percent,
          max_uses: Number(maxUses) || 0,
          expires_at: day ? (kept ?? endOfDay(day)) : null,
        }),
      {
        done: coupon ? "Cupão guardado" : `Cupão ${code} criado`,
        failed: "Não deu para guardar o cupão",
        handle: (error) => {
          const data = (error as { response?: { data?: { code?: unknown } } })
            .response?.data;
          if (httpStatus(error) !== 400 || !data?.code) return false;
          setErrors({ code: repeated });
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
      title={coupon ? "Editar cupão" : "Novo cupão"}
      subtitle="O cliente escreve o código no carrinho."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          onRemove={coupon && (() => onRemove(coupon))}
          submit={busy ? "A guardar…" : coupon ? "Guardar" : "Criar cupão"}
        />
      }
    >
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <Field
          label="Código"
          data-foco
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={code}
          onChange={(event) =>
            setCode(event.target.value.replace(/\s/g, "").toUpperCase())
          }
          error={errors.code}
          maxLength={50}
          disabled={busy}
        />
        <FieldPair>
          <Field
            label="Desconto em %"
            inputMode="decimal"
            value={discount}
            onChange={(event) => setDiscount(percentInput(event.target.value))}
            error={errors.discount}
            disabled={busy}
          />
          <Field
            label="Usos máximos"
            inputMode="numeric"
            placeholder="Sem limite"
            value={maxUses}
            onChange={(event) =>
              setMaxUses(event.target.value.replace(/\D/g, "").slice(0, 7))
            }
            disabled={busy}
          />
        </FieldPair>
        <DateField
          label="Expira em"
          placeholder="Sem prazo"
          value={day}
          onChange={setDay}
          time={kept ? clock(kept) : "23:59"}
        />
        {coupon && (
          <PanelButton
            variant="subtle"
            icon="copiar"
            className="lg:hidden"
            onClick={() => onCopy(coupon.code)}
          >
            Copiar código
          </PanelButton>
        )}
      </form>
    </PanelWindow>
  );
}
