import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Recuperar senha | Painel da Degusta",
  description: "Recebe um código por SMS e escolhe uma nova senha.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
