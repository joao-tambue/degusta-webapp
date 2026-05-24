import type { Metadata } from "next";
import { MarketingLayout } from "@/layouts/MarketingLayout";

export const metadata: Metadata = {
  title: "Marketing - Degusta",
  description: "Controle de marketing e promoções",
};

export default function MarketingRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MarketingLayout>{children}</MarketingLayout>;
}
