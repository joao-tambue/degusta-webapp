"use client";

import { useId, useState, type FormEvent } from "react";
import type { Motoboy } from "@/components/motoboy/types/motoboy";
import {
  Field,
  FormActions,
  PanelWindow,
  PhoneField,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import type { CourierPayload } from "@/services/motoboys.service";
import { focusFirstError } from "@/utils/forms";
import { rejectedFields } from "@/utils/http";
import { parsePhone } from "@/utils/phone";

type Errors = { name?: string; phone?: string; plate?: string };

type Props = {
  open: boolean;
  courier?: Motoboy;
  onClose: () => void;
  onSave: (payload: CourierPayload) => Promise<unknown>;
  onRemove: (courier: Motoboy) => void;
};

export function CourierFormWindow({
  open,
  courier,
  onClose,
  onSave,
  onRemove,
}: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [name, setName] = useState(courier?.name ?? "");
  const [phone, setPhone] = useState(parsePhone(courier?.phone_number ?? ""));
  const [plate, setPlate] = useState(courier?.license_plate ?? "");
  const [errors, setErrors] = useState<Errors>({});

  const clearError = (field: keyof Errors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const problems: Errors = {
      name: name.trim() ? undefined : "Escreve o nome.",
      phone: phone.length === 9 ? undefined : "O número tem 9 algarismos.",
      plate: plate.trim() ? undefined : "Escreve a matrícula.",
    };
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) {
      focusFirstError(form);
      return;
    }
    const saved = await run(
      () =>
        onSave({
          name: name.trim(),
          phone_number: phone,
          license_plate: plate.trim(),
        }),
      {
        done: courier ? "Estafeta guardado" : "Estafeta criado",
        failed: "Não deu para guardar o estafeta",
        handle: (error) => {
          const fields = rejectedFields(error);
          const taken: Errors = {
            phone: fields.includes("phone_number")
              ? "Já há um estafeta com este número."
              : undefined,
            plate: fields.includes("license_plate")
              ? "Já há um estafeta com esta matrícula."
              : undefined,
          };
          if (!taken.phone && !taken.plate) return false;
          setErrors(taken);
          focusFirstError(form);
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
      title={courier ? "Editar estafeta" : "Novo estafeta"}
      subtitle={
        courier
          ? "O nome e o número aparecem a quem envia os pedidos."
          : "Pode receber pedidos assim que guardares."
      }
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          onRemove={courier && (() => onRemove(courier))}
          submit={
            busy ? (
              "A guardar…"
            ) : (
              <span>
                Guardar <span className="max-lg:hidden">estafeta</span>
              </span>
            )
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
        <Field
          label="Nome"
          icon="perfil"
          data-foco
          autoComplete="off"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
          error={errors.name}
          maxLength={200}
          disabled={busy}
        />
        <PhoneField
          label="Telefone"
          autoComplete="off"
          value={phone}
          onChange={(digits) => {
            setPhone(digits);
            clearError("phone");
          }}
          error={errors.phone}
          disabled={busy}
        />
        <Field
          label="Matrícula"
          icon="estafeta"
          placeholder="LD-12-34-AB"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={plate}
          onChange={(event) => {
            setPlate(event.target.value.toUpperCase());
            clearError("plate");
          }}
          error={errors.plate}
          maxLength={20}
          disabled={busy}
        />
      </form>
    </PanelWindow>
  );
}
