import type { Metadata } from "next";
import "./globals.css";
import { DefaultLayout } from "@/layouts/DefaultLayout";

export const metadata: Metadata = {
  title: "Formulario de login - Degusta",
  description: "Login page for Degusta application",
  icons: {
    icon: "/Degusta.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FF8901",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="antialiased">
        <DefaultLayout>{children}</DefaultLayout>
      </body>
    </html>
  );
}
