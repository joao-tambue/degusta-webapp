"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  CodeField,
  Field,
  PanelButton,
  PhoneField,
} from "@/components/painel";
import { usePasswordReset } from "@/hooks/usePasswordReset";
import {
  type NewPasswordData,
  newPasswordSchema,
  type ResetPhoneData,
  resetPhoneSchema,
} from "@/schemas/reset-password.schema";
import { AuthLayout } from "./AuthLayout";

type StepProps = { reset: ReturnType<typeof usePasswordReset> };

function PhoneStep({ reset }: StepProps) {
  const { control, handleSubmit, setError } = useForm<ResetPhoneData>({
    resolver: zodResolver(resetPhoneSchema),
    defaultValues: { phone: reset.phone },
  });

  const onSubmit = async ({ phone }: ResetPhoneData) => {
    const message = await reset.sendCode(phone);
    if (message) setError("phone", { message });
  };

  return (
    <AuthLayout
      title="Esqueceste a senha?"
      subtitle="Escreve o teu número. Enviamos um código por SMS."
      image="/painel/pratos/frango.webp"
      tone="manga"
      onBack={reset.back}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="contents"
      >
        <Controller
          control={control}
          name="phone"
          render={({ field, fieldState }) => (
            <PhoneField
              id="phone"
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />
        <PanelButton type="submit" size="large" disabled={reset.loading}>
          {reset.loading ? "A enviar…" : "Enviar código"}
        </PanelButton>
        <PanelButton asChild variant="ghost">
          <Link href="/login">Voltar a entrar</Link>
        </PanelButton>
      </form>
    </AuthLayout>
  );
}

function CodeStep({ reset }: StepProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();

  const changeCode = (value: string) => {
    setCode(value);
    setError(undefined);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(
      code.length < 6
        ? "Faltam dígitos. O código tem 6."
        : await reset.verifyCode(code),
    );
  };

  const resend = () => {
    changeCode("");
    reset.resendCode();
  };

  return (
    <AuthLayout
      title="Vê o teu SMS"
      subtitle={`Escreve o código de 6 dígitos que enviámos para o número terminado em ${reset.phone.slice(-4)}.`}
      image="/painel/pratos/marisco.webp"
      tone="lagoa"
      onBack={reset.back}
    >
      <form noValidate onSubmit={onSubmit} className="contents">
        <CodeField value={code} onChange={changeCode} error={error} autoFocus />
        <PanelButton type="submit" size="large" disabled={reset.loading}>
          Confirmar código
        </PanelButton>
        <PanelButton
          variant="ghost"
          disabled={reset.loading}
          onClick={resend}
        >
          Reenviar código
        </PanelButton>
      </form>
    </AuthLayout>
  );
}

function PasswordStep({ reset }: StepProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<NewPasswordData>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirmation: "" },
  });

  const onSubmit = async ({ password }: NewPasswordData) => {
    const message = await reset.savePassword(password);
    if (message) setError("password", { message });
  };

  return (
    <AuthLayout
      title="Escolhe uma nova senha"
      subtitle="Vais usá-la da próxima vez que entrares no painel."
      image="/painel/pratos/salada.webp"
      tone="folha"
      onBack={reset.back}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="contents"
      >
        <Field
          id="new-password"
          label="Nova senha"
          icon="cadeado"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo de 8 caracteres"
          autoFocus
          error={errors.password?.message}
          {...register("password", { deps: "confirmation" })}
        />
        <Field
          id="confirm-password"
          label="Repete a nova senha"
          icon="cadeado"
          type="password"
          autoComplete="new-password"
          placeholder="A mesma senha outra vez"
          error={errors.confirmation?.message}
          {...register("confirmation")}
        />
        <PanelButton type="submit" size="large" disabled={reset.loading}>
          {reset.loading ? "A guardar…" : "Guardar nova senha"}
        </PanelButton>
      </form>
    </AuthLayout>
  );
}

const steps = { phone: PhoneStep, code: CodeStep, password: PasswordStep };

export function ResetPasswordForm() {
  const reset = usePasswordReset();
  const Step = steps[reset.step];

  return <Step reset={reset} />;
}
