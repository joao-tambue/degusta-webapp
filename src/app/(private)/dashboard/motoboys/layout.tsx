import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Estafetas - Degusta",
  description: "Quem leva os pedidos",
};

export default function CouriersRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
