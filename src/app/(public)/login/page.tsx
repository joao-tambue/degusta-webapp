import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Entrar | Painel da Degusta",
  description: "Entra no painel de gestão da Degusta.",
};

export default function LoginPage() {
  return <LoginForm />;
}
