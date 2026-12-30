import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Promoções - Degusta",
  description: "Promoções, cupões e mensagens aos clientes",
};

export default function MarketingRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
