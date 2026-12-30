"use client";

import dynamic from "next/dynamic";
import { Toaster } from "react-hot-toast";
import { QueryProvider } from "@/providers/react-query-provider";

const NextTopLoader = dynamic(() => import("nextjs-toploader"), {
  ssr: false,
});

interface DefaultLayoutProps {
  children: React.ReactNode;
}

export function DefaultLayout({ children }: DefaultLayoutProps) {
  return (
    <QueryProvider>
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 5000,
          style: { borderRadius: "12px", padding: "16px", fontWeight: 500 },
          success: {
            style: { background: "#22c55e", color: "#fff" },
            iconTheme: { primary: "#fff", secondary: "#22c55e" },
          },
          error: {
            style: { background: "#ef4444", color: "#fff" },
            iconTheme: { primary: "#fff", secondary: "#ef4444" },
          },
          loading: {
            style: { background: "#f59e0b", color: "#fff" },
            iconTheme: { primary: "#fff", secondary: "#f59e0b" },
          },
        }}
      />
      <NextTopLoader color="#e10613" showSpinner={false} />
      {children}
    </QueryProvider>
  );
}
