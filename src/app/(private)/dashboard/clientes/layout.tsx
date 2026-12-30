import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Clientes - Degusta",
  description: "Quem pede na Degusta",
};

export default function CustomersRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
