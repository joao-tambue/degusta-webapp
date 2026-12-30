"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Field,
  FormActions,
  PanelDrawer,
  PhoneField,
  SelectField,
} from "@/components/painel";
import { useTask } from "@/hooks/useTask";
import type { RoleList, Team } from "@/hooks/useTeam";
import { focusFirstError } from "@/utils/forms";
import { rejectedFields } from "@/utils/http";
import { roleLabel } from "@/utils/permissions/roles";

type Errors = {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  password?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  roleList: RoleList;
  onSave: Team["register"];
};

export function PersonDrawer({ open, onClose, roleList, onSave }: Props) {
  const id = useId();
  const { busy, run } = useTask();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [job, setJob] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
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
      role: role ? undefined : "Escolhe uma função.",
      password:
        password.length >= 6 ? undefined : "Usa pelo menos 6 caracteres.",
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
          email: email.trim(),
          phone,
          password,
          role: Number(role),
          ...(job.trim() && { cargo: job.trim() }),
        }),
      {
        done: `${name.trim()} já pode entrar no painel`,
        failed: "Não deu para dar acesso",
        handle: (error) => {
          const fields = rejectedFields(error);
          const refused: Errors = {
            email: fields.includes("email")
              ? "Já há uma conta com este email."
              : undefined,
            phone: fields.includes("phone")
              ? "Já há uma conta com este número."
              : undefined,
            password: fields.includes("password")
              ? "Escolhe uma senha mais forte."
              : undefined,
          };
          if (!Object.values(refused).some(Boolean)) return false;
          setErrors(refused);
          focusFirstError(form);
          return true;
        },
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
      title="Nova pessoa"
      subtitle="Entra no painel com o telefone e a senha."
      actions={
        <FormActions
          form={id}
          busy={busy}
          onCancel={onClose}
          submit={busy ? "A guardar…" : "Dar acesso"}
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
          label="Nome completo"
          icon="perfil"
          data-foco
          autoComplete="off"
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
          autoComplete="off"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearError("email");
          }}
          error={errors.email}
          disabled={busy}
        />
        <PhoneField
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
          label="Cargo (opcional)"
          autoComplete="off"
          value={job}
          onChange={(event) => setJob(event.target.value)}
          maxLength={30}
          disabled={busy}
        />
        <SelectField
          label="Função"
          value={role}
          onChange={(value) => {
            setRole(value);
            clearError("role");
          }}
          options={roleList.roles.map((item) => ({
            value: String(item.id),
            label: roleLabel(item.name),
          }))}
          empty={
            roleList.loading ? "A carregar…" : "Não há funções para escolher"
          }
          error={errors.role}
          disabled={busy}
        />
        <Field
          label="Senha"
          icon="cadeado"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
          error={errors.password}
          disabled={busy}
        />
      </form>
    </PanelDrawer>
  );
}
