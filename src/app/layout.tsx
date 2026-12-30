import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import { DefaultLayout } from "@/layouts/DefaultLayout";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: "Painel da Degusta",
  description: "Gestão de pedidos, pratos e clientes da Degusta.",
  icons: {
    icon: "/Degusta.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F6F8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={instrumentSans.variable}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <DefaultLayout>{children}</DefaultLayout>
      </body>
    </html>
  );
}
