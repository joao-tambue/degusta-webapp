"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import Image from "next/image";
import logo from "../../public/Degusta.png";

import { loginSchema, LoginFormData } from "@/schemas/login.schema";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const { login, loading, error } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    await login(data);

    const token = localStorage.getItem("accessToken");
    if (token) router.push("/dashboard");
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Bem-Vindo de Volta</h1>
                <p className="text-muted-foreground">
                  Faça login para a sua conta
                </p>
              </div>

              {/* PHONE */}
              <div className="grid gap-2">
                <Label htmlFor="phone">Número</Label>
                <Input
                  id="phone"
                  type="text"
                  placeholder="Ex: 923456748"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="text-sm text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Senha</Label>
                  <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Esqueceu a senha?
                  </a>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="********"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* 
                ERROR DO BACKEND 
                {error && (
                  <p className="text-center text-sm text-red-500">{error}</p>
                )}
              */}
              <Button
                disabled={loading}
                type="submit"
                className="w-full bg-[#FF8901] hover:bg-[#e87701]"
              >
                {loading ? "Entrando..." : "Login"}
              </Button>
            </div>
          </form>

          <div className="bg-muted relative hidden md:block">
            <Image
              src={logo}
              alt="Logo"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
