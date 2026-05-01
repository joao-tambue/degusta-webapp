import type { Metadata } from "next";
import "../../../globals.css";
import { QueryProvider } from "@/providers/react-query-provider";

export const metadata: Metadata = {
  title: "Analise de vendas",
  description: "Painel de analise de vendas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className=" bg-gray-50">
      <div className="flex-1">
        {/* lembrar de resover esse problema de react-query */}
        <QueryProvider>
          {children}
        </QueryProvider>
        
        </div>
    </div>
  );
}