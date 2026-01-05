'use client'

import {useState} from 'react'
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import Image from 'next/image';
import logo from '../../public/Degusta.png'

export function RegisterForm({className,...props }: React.ComponentProps<"div">) {
  const { register, loading, error } = useAuthStore();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register(formData);

    if (useAuthStore.getState().user) {
      router.push("/dashboard");
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit} className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Crie uma conta</h1>
                <p className="text-muted-foreground text-balance">
                 Crie a sua conta e gerencie os ceus clientes
                </p>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="email">Nome completo</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Insira o nome"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="cargo">Nº telefone</Label>
                <Input
                  id="phone"
                  type="text"
                  placeholder="Insira o telefone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-3">
                <div className="flex items-center">
                  <Label htmlFor="password">Senha</Label>
                  {/* <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Esqueceu o seu password?
                  </a> */}
                </div>
                <Input 
                  id="password"
                  type="password"
                  placeholder="********"
                  value={formData.password}
                  onChange={handleChange}
                  required
                 />
              </div>
              <Button
                type="submit"
                className="w-full bg-[#FF8901] hover:bg-[#e87701]"
                disabled={loading}
              >
                {loading ? "..." : "Registrar"}
              </Button>

              {/* {error && <p className="text-red-500 text-center">{error}</p>}
              <div className="text-center text-sm">
                Já tem uma conta ?{" "}
                <Link href="/" className="underline underline-offset-4">
                  Login
                </Link>
              </div> */}
            </div>
          </form>
          <div className="bg-muted relative hidden md:block">
            <Image
              src={logo}
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
      {/* <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        Ao clicar em continuar, você concorda com nossos <a href="#">Termos de Serviço</a>{" "}
        e <a href="#">Política de Privacidade</a>.
      </div> */}
    </div>
  )
}
