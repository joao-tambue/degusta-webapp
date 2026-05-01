import { Toaster } from "react-hot-toast";
import NextTopLoader from "nextjs-toploader";
import type { Metadata } from "next";
import "./globals.css"
import { AuthProvider } from "@/providers/AuthProvider";
import { QueryProvider } from "../providers/react-query-provider";

export const metadata: Metadata = {
  title: "Formulario de login - Degusta",
  description: "Login page for Degusta application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`antialiased`}>
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            success: {
              style: { background: "#22c55e", color: "#fff" },
              iconTheme: { primary: "#fff", secondary: "#22c55e" },
            },
            error: {
              style: { background: "#ef4444", color: "#fff" },
              iconTheme: { primary: "#fff", secondary: "#ef4444" },
            },
          }}
        />
        <NextTopLoader color="#3b82f6" showSpinner={false} />
        {/* <QueryProvider>  */}
        {/* lembrar de resolver esse problema de react-query */}
        <AuthProvider> 
            {children}
          </AuthProvider>
        {/* </QueryProvider> */}
      </body>
    </html>
  );
}
