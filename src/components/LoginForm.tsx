"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm } from "react-hook-form";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Field, PanelButton, PhoneField } from "@/components/painel";
import { useAuth } from "@/hooks/useAuth";
import { type LoginFormData, loginSchema } from "@/schemas/login.schema";

export function LoginForm() {
  const { login, loading } = useAuth("/dashboard");
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "", password: "" },
  });
  const { field: phoneField } = useController({ control, name: "phone" });

  return (
    <AuthLayout
      title="Painel da Degusta"
      subtitle="Entra com o número que a administração registou."
      image="/painel/pratos/cacusso.webp"
      tone="brasa"
    >
      <form
        noValidate
        onSubmit={handleSubmit((data) => login(data))}
        className="contents"
      >
        <PhoneField
          id="phone"
          error={errors.phone?.message}
          {...phoneField}
        />
        <Field
          id="password"
          label="Senha"
          icon="cadeado"
          type="password"
          autoComplete="current-password"
          placeholder="A tua senha"
          error={errors.password?.message}
          {...register("password")}
        />
        <PanelButton type="submit" size="large" disabled={loading}>
          {loading ? "A entrar…" : "Entrar"}
        </PanelButton>
        <PanelButton asChild variant="ghost">
          <Link href="/resetpassword">Esqueci a senha</Link>
        </PanelButton>
      </form>
    </AuthLayout>
  );
}
