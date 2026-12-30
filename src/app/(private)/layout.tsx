import type { Metadata } from "next";
import { DashboardLayout } from "@/layouts/DashboardLayout";

export const metadata: Metadata = {
  title: "Painel da Degusta",
  description: "Gestão de pedidos, pratos e clientes da Degusta.",
};

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
