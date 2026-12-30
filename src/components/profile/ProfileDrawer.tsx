"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Field,
  FormActions,
  PanelDrawer,
  PersonAvatar,
  PhoneField,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useProfile, type ProfileChange } from "@/hooks/useProfile";
import { useTask } from "@/hooks/useTask";
import { focusFirstError } from "@/utils/forms";
import { httpStatus, rejectedFields } from "@/utils/http";
import { parsePhone } from "@/utils/phone";

type Errors = Partial<Record<keyof ProfileChange, string>>;

type Props = { open: boolean; onClose: () => void };

export function ProfileDrawer({ open, onClose }: Props) {
  const id = useId();
  const desktop = useIsDesktop();
  const { busy, run } = useTask();
  const { user, description, save } = useProfile(open);
  const saved = {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: parsePhone(user?.phone ?? ""),
  };
  const [name, setName] = useState(saved.name);
  const [email, setEmail] = useState(saved.email);
  const [phone, setPhone] = useState(saved.phone);
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const clearError = (field: keyof Errors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const problems: Errors = {
      name:
        name.trim().length >= 3 ? undefined : "Escreve pelo menos 3 letras.",
      email: /^\S+@\S+\.\S+$/.test(email.trim())
        ? undefined
        : "Escreve um email válido.",
      phone: phone.length === 9 ? undefined : "O número tem 9 algarismos.",
      password:
        password.length === 0 || password.length >= 8
          ? undefined
          : "Usa pelo menos 8 caracteres.",
      current_password:
        password && !currentPassword
          ? "Escreve a senha que usas agora."
          : undefined,
    };
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) {
      focusFirstError(form);
      return;
    }

    const change: ProfileChange = {
      ...(name.trim() !== saved.name && { name: name.trim() }),
      ...(email.trim() !== saved.email && { email: email.trim() }),
      ...(phone !== saved.phone && { phone }),
      ...(password && { password, current_password: currentPassword }),
    };
    if (Object.keys(change).length === 0) {
      onClose();
      return;
    }

    const done = await run(() => save(change), {
      done: "Os teus dados foram guardados",
      failed: "Não deu para guardar os teus dados",
      handle: (error) => {
        const fields = rejectedFields(error);
        if (password && httpStatus(error) === 429) {
          setErrors({
            current_password: "Demasiadas tentativas. Tenta mais tarde.",
          });
          focusFirstError(form);
          return true;
        }
        const refused: Errors = {
          name: fields.includes("name") ? "Escreve outro nome." : undefined,
          email: fields.includes("email")
            ? "Já há uma conta com este email."
            : undefined,
          phone: fields.includes("phone")
            ? "Já há uma conta com este número."
            : undefined,
          password: fields.includes("password")
            ? "Escolhe uma senha mais forte."
            : undefined,
          current_password: fields.includes("current_password")
            ? "Esta não é a tua senha atual."
            : undefined,
        };
        if (!Object.values(refused).some(Boolean)) return false;
        setErrors(refused);
        focusFirstError(form);
        return true;
      },
    });
    if (done) onClose();
  }

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Os meus dados"
      subtitle="O telefone e a senha servem para entrares no painel."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          submit={
            busy ? "A guardar…" : desktop ? "Guardar alterações" : "Guardar"
          }
        />
      }
    >
      <div className="flex shrink-0 items-center gap-4">
        <PersonAvatar
          name={saved.name}
          photo={user?.profile_picture}
          size={72}
        />
        <div className="min-w-0 flex-1">
          <p className="estilo-titulo-3 truncate">{saved.name}</p>
          <p className="estilo-corpo break-words text-texto-secundario">
            {description}
          </p>
        </div>
      </div>
      <form
        id={id}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-5"
      >
        <Field
          label="Nome completo"
          icon="perfil"
          autoComplete="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError("name");
          }}
          error={errors.name}
          maxLength={150}
          disabled={busy}
        />
        <Field
          label="Email"
          icon="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError("email");
          }}
          error={errors.email}
          disabled={busy}
        />
        <PhoneField
          value={phone}
          onChange={(digits) => {
            setPhone(digits);
            clearError("phone");
          }}
          error={errors.phone}
          disabled={busy}
        />
        <Field
          label="Nova senha (opcional)"
          icon="cadeado"
          type="password"
          autoComplete="new-password"
          placeholder="Deixa vazio para manter a atual"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          error={errors.password}
          disabled={busy}
        />
        {password && (
          <Field
            label="Senha atual"
            icon="cadeado"
            type="password"
            autoComplete="current-password"
            placeholder="A senha que usas agora"
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
              clearError("current_password");
            }}
            error={errors.current_password}
            disabled={busy}
          />
        )}
      </form>
    </PanelDrawer>
  );
}
