import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { usePanelNav } from "@/hooks/usePanelNav";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let pathname = "";

jest.mock("next/navigation", () => ({ usePathname: () => pathname }));
jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn().mockResolvedValue({ data: [] }) },
}));

function navAt(path: string, role: string) {
  pathname = path;
  useAuthStore.setState({ user: { id: 1, name: "Marta", role } as never });
  const client = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePanelNav(), { wrapper }).result.current;
}

describe("usePanelNav", () => {
  it("marca a área aberta, também nas páginas de dentro", () => {
    expect(navAt("/dashboard", "SUPERADMIN").activeHref).toBe("/dashboard");
    expect(navAt("/dashboard/produtos/7", "SUPERADMIN").activeHref).toBe(
      "/dashboard/produtos",
    );
  });

  it("não marca o Início numa área sem acesso", () => {
    const { items, activeHref, mobileActiveHref } = navAt(
      "/dashboard/motoboys",
      "MARKETING",
    );
    expect(items.some(({ href }) => href === activeHref)).toBe(false);
    expect(mobileActiveHref).toBe("/dashboard/mais");
  });
});
