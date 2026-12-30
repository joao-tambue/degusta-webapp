"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Field,
  FilterPill,
  FilterPills,
  FormActions,
  formatCount,
  PanelWindow,
  TextAreaField,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import { panelToast } from "@/lib/panel-toast";
import {
  messagingService,
  type BulkMessagePayload,
} from "@/services/messaging.service";
import { focusFirstError } from "@/utils/forms";
import { httpStatus } from "@/utils/http";

const LIMIT = 160;

type Target = BulkMessagePayload["target"];

const targets: { value: Target; label: string; days?: string }[] = [
  { value: "todos", label: "Todos os clientes" },
  { value: "active", label: "Mais ativos", days: "Pediram nos últimos dias" },
  { value: "inactive", label: "Menos ativos", days: "Dias sem pedir" },
];

type Props = { open: boolean; onClose: () => void };

export function SmsWindow({ open, onClose }: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [target, setTarget] = useState<Target>("inactive");
  const [days, setDays] = useState("30");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ days?: string; message?: string }>({});

  const daysLabel = targets.find(({ value }) => value === target)?.days;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const problems = {
      days:
        daysLabel && !(Number(days) > 0) ? "Escreve quantos dias." : undefined,
      message: message.trim() ? undefined : "Escreve a mensagem.",
    };
    setErrors(problems);
    if (problems.days || problems.message) {
      focusFirstError(event.currentTarget);
      return;
    }
    const sent = await run(
      async () => {
        const result = await messagingService.sendBulk({
          message: message.trim(),
          target,
          days: Number(days) || 30,
        });
        panelToast.success(
          typeof result?.sent === "number"
            ? `SMS enviado a ${formatCount(result.sent, "cliente")}`
            : "SMS enviado",
        );
      },
      {
        failed: "Não deu para enviar o SMS",
        handle: (error) => {
          if (httpStatus(error) !== undefined) return false;
          panelToast.error(
            "Não sabemos se o SMS seguiu todo",
            "Confirma com um cliente antes de enviares outra vez.",
          );
          return true;
        },
      },
    );
    if (sent) onClose();
  }

  return (
    <PanelWindow
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Enviar SMS"
      subtitle="Chega ao telemóvel dos clientes escolhidos."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          icon={busy ? undefined : "conversa"}
          submit={busy ? "A enviar…" : "Enviar SMS"}
        />
      }
    >
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <FilterPills
          aria-label="Quem recebe"
          className="max-lg:mx-0 max-lg:my-0 max-lg:flex-wrap max-lg:overflow-visible max-lg:p-0"
        >
          {targets.map(({ value, label }) => (
            <FilterPill
              key={value}
              active={value === target}
              disabled={busy}
              onClick={() => setTarget(value)}
            >
              {label}
            </FilterPill>
          ))}
        </FilterPills>
        {daysLabel && (
          <Field
            label={daysLabel}
            inputMode="numeric"
            value={days}
            onChange={(event) =>
              setDays(event.target.value.replace(/\D/g, "").slice(0, 4))
            }
            error={errors.days}
            disabled={busy}
          />
        )}
        <TextAreaField
          label="Mensagem"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          error={errors.message}
          maxLength={LIMIT}
          boxClassName="h-28"
          disabled={busy}
        />
        <p className="estilo-legenda text-texto-secundario">
          {message.length} de {LIMIT} caracteres
        </p>
      </form>
    </PanelWindow>
  );
}
