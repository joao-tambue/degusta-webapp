import { Toaster } from "react-hot-toast";
import NextTopLoader from "nextjs-toploader";
import { QueryProvider } from "@/providers/react-query-provider";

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
      {children}
    </QueryProvider>
  );
}
