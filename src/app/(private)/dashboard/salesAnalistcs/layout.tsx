import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendas - Degusta",
  description: "Vendas e pedidos por período",
};

export default function SalesRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
