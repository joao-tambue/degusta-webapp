import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Definições - Degusta",
  description: "Equipa, funções e app",
};

export default function SettingsRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
