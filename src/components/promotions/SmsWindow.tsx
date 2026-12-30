"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Field,
  FilterPill,
  FilterPills,
  FormActions,
  formatCount,
  PanelButton,
  PanelWindow,
  SelectField,
  TextAreaField,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useSmsGroups } from "@/hooks/useSmsGroups";
import { useTask } from "@/hooks/useTask";
import { panelToast } from "@/lib/panel-toast";
import {
  messagingService,
  SMS_LIMIT,
  type BulkMessagePayload,
} from "@/services/messaging.service";
import { smsGroupsService } from "@/services/sms-groups.service";
import { focusFirstError } from "@/utils/forms";
import { httpStatus } from "@/utils/http";

type Target = BulkMessagePayload["target"] | "group";

const targets: { value: Target; label: string; days?: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "active", label: "Mais ativos", days: "Pediram nos últimos dias" },
  { value: "inactive", label: "Menos ativos", days: "Dias sem pedir" },
  { value: "group", label: "Grupo" },
];

type Props = {
  open: boolean;
  onClose: () => void;
  initialTarget?: Target;
};

type Errors = { days?: string; group?: string; message?: string };

export function SmsWindow({
  open,
  onClose,
  initialTarget = "inactive",
}: Props) {
  const id = useId();
  const desktop = useIsDesktop();
  const { busy, run } = useTask();
  const [target, setTarget] = useState<Target>(initialTarget);
  const [days, setDays] = useState("30");
  const [message, setMessage] = useState("");
  const [groupId, setGroupId] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const toGroup = target === "group";
  const groupList = useSmsGroups(open && toGroup);
  const group = toGroup
    ? groupList.groups.find((item) => item.id === groupId)
    : undefined;
  const receivers = group?.count;
  const daysLabel = targets.find(({ value }) => value === target)?.days;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (toGroup && !group)) return;
    const problems = {
      days:
        daysLabel && !(Number(days) > 0) ? "Escreve quantos dias." : undefined,
      group: !toGroup
        ? undefined
        : receivers === 0
          ? "Este grupo ainda não tem clientes."
          : undefined,
      message: message.trim() ? undefined : "Escreve a mensagem.",
    };
    setErrors(problems);
    if (problems.days || problems.group || problems.message) {
      focusFirstError(event.currentTarget);
      return;
    }
    const sent = await run(
      async () => {
        if (target === "group") {
          await smsGroupsService.send(groupId, message.trim());
          panelToast.success(
            receivers === undefined
              ? "SMS enviado"
              : `SMS enviado a ${formatCount(receivers, "cliente")}`,
          );
          return;
        }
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
          busy={busy || (toGroup && !group)}
          cancelDisabled={busy}
          onCancel={onClose}
          icon={busy ? undefined : "conversa"}
          submit={
            busy
              ? "A enviar…"
              : receivers
                ? `Enviar a ${desktop ? formatCount(receivers, "cliente") : receivers}`
                : "Enviar SMS"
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
        {toGroup && (
          <div className="flex flex-col gap-2">
            <SelectField
              label="Grupo"
              value={groupId}
              onChange={setGroupId}
              placeholder={
                groupList.loading ? "A carregar os grupos…" : "Escolhe um grupo"
              }
              empty="Ainda não há grupos. Cria um em Clientes."
              options={groupList.groups.map(({ id: value, name, count }) => ({
                value,
                label: name,
                detail:
                  count === undefined ? "" : formatCount(count, "cliente"),
              }))}
              error={errors.group}
              disabled={busy || groupList.loading || groupList.failed}
            />
            {groupList.failed && (
              <div className="flex items-center justify-between gap-3">
                <p className="estilo-legenda text-texto-secundario">
                  Não conseguimos carregar os grupos.
                </p>
                <PanelButton
                  variant="subtle"
                  onClick={groupList.refresh}
                  disabled={groupList.refreshing}
                >
                  Tentar agora
                </PanelButton>
              </div>
            )}
          </div>
        )}
        <TextAreaField
          label="Mensagem"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          error={errors.message}
          maxLength={SMS_LIMIT}
          boxClassName="h-28"
          disabled={busy}
        />
        <p className="estilo-legenda text-texto-secundario">
          {message.length} de {SMS_LIMIT} caracteres
        </p>
      </form>
    </PanelWindow>
  );
}
