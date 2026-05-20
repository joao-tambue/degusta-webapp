import type { Metadata } from "next";
import { AnalyticsLayout } from "@/layouts/AnalyticsLayout";

export const metadata: Metadata = {
  title: "Analise de vendas",
  description: "Painel de analise de vendas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AnalyticsLayout>{children}</AnalyticsLayout>;
}